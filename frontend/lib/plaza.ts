import { mutate, newId, nowISO, readStore, sanitizeText } from "@/lib/store";
import { SEED_THREADS, type PlazaDB, type Thread } from "@/content/plaza-seed";
import type { DomainSlug } from "@/content/types";

export type { Thread, Reply, Author, PlazaDB } from "@/content/plaza-seed";

const FILE = "plaza";
const EMPTY: PlazaDB = { threads: [] };

const DOMAINS: Array<DomainSlug | "cross"> = ["classical", "jazz", "pop", "innovation", "cross"];
export const isDomain = (v: unknown): v is DomainSlug | "cross" =>
  typeof v === "string" && (DOMAINS as string[]).includes(v);

/** 首次读取时灌入示范帖，让广场不是空板 */
async function load(): Promise<PlazaDB> {
  const db = await readStore<PlazaDB>(FILE, EMPTY);
  if (db.threads.length) return db;
  const seeded: PlazaDB = { threads: SEED_THREADS };
  await mutate<PlazaDB, void>(FILE, EMPTY, (cur) => ({
    next: cur.threads.length ? cur : seeded,
    result: undefined,
  }));
  return seeded;
}

export interface ThreadCard {
  id: string;
  title: string;
  excerpt: string;
  domain: DomainSlug | "cross";
  authorName: string;
  createdAt: string;
  likes: number;
  replies: number;
  pinned?: boolean;
}

export async function listThreads(opts: {
  domain?: DomainSlug | "cross" | "all";
  sort?: "new" | "hot";
  limit?: number;
} = {}): Promise<ThreadCard[]> {
  const { threads } = await load();
  const filtered =
    !opts.domain || opts.domain === "all"
      ? threads
      : threads.filter((x) => x.domain === opts.domain);

  const cards = filtered.map((x) => ({
    id: x.id,
    title: x.title,
    excerpt: x.body.replace(/\s+/g, " ").slice(0, 150),
    domain: x.domain,
    authorName: x.author.name,
    createdAt: x.createdAt,
    likes: x.likes.length,
    replies: x.replies.length,
    pinned: x.pinned,
  }));

  const score = (c: ThreadCard) => c.likes * 2 + c.replies * 3;
  cards.sort((a, b) =>
    opts.sort === "hot"
      ? score(b) - score(a) || +new Date(b.createdAt) - +new Date(a.createdAt)
      : +new Date(b.createdAt) - +new Date(a.createdAt),
  );
  // 置顶帖始终在前（仅在「最新」排序下）
  if (opts.sort !== "hot") {
    cards.sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned));
  }
  return cards.slice(0, opts.limit ?? 50);
}

export async function getThread(id: string): Promise<Thread | null> {
  const { threads } = await load();
  return threads.find((x) => x.id === id) ?? null;
}

export interface NewThreadInput {
  title: unknown;
  body: unknown;
  domain: unknown;
  authorName: unknown;
  authorId: string;
}

export async function createThread(input: NewThreadInput): Promise<Thread> {
  const title = sanitizeText(input.title, 80);
  const body = sanitizeText(input.body, 4000);
  const authorName = sanitizeText(input.authorName, 24) || "匿名听众";
  const domain = isDomain(input.domain) ? input.domain : "cross";
  if (title.length < 4) throw new Error("标题至少 4 个字");
  if (body.length < 10) throw new Error("正文至少 10 个字");

  const thread: Thread = {
    id: newId("th"),
    title,
    body,
    domain,
    author: { id: input.authorId, name: authorName },
    createdAt: nowISO(),
    likes: [],
    replies: [],
  };

  return mutate<PlazaDB, Thread>(FILE, EMPTY, (cur) => ({
    next: { threads: [thread, ...cur.threads] },
    result: thread,
  }));
}

export async function addReply(
  threadId: string,
  input: { body: unknown; authorName: unknown; authorId: string },
): Promise<{ ok: true } | { ok: false; error: string }> {
  const body = sanitizeText(input.body, 3000);
  const authorName = sanitizeText(input.authorName, 24) || "匿名听众";
  if (body.length < 2) return { ok: false, error: "回复太短" };

  return mutate<PlazaDB, { ok: true } | { ok: false; error: string }>(FILE, EMPTY, (cur) => {
    const idx = cur.threads.findIndex((x) => x.id === threadId);
    if (idx === -1) return { next: cur, result: { ok: false, error: "帖子不存在" } };
    const threads = cur.threads.slice();
    const target = threads[idx];
    threads[idx] = {
      ...target,
      replies: [
        ...target.replies,
        {
          id: newId("rp"),
          body,
          author: { id: input.authorId, name: authorName },
          createdAt: nowISO(),
          likes: [],
        },
      ],
    };
    return { next: { threads }, result: { ok: true } };
  });
}

export async function toggleLike(
  threadId: string,
  actorId: string,
  replyId?: string,
): Promise<{ likes: number } | null> {
  return mutate<PlazaDB, { likes: number } | null>(FILE, EMPTY, (cur) => {
    const idx = cur.threads.findIndex((x) => x.id === threadId);
    if (idx === -1) return { next: cur, result: null };
    const threads = cur.threads.slice();
    const target = threads[idx];
    const toggle = (arr: string[]) =>
      arr.includes(actorId) ? arr.filter((x) => x !== actorId) : [...arr, actorId];

    if (replyId) {
      const rIdx = target.replies.findIndex((r) => r.id === replyId);
      if (rIdx === -1) return { next: cur, result: null };
      const replies = target.replies.slice();
      const likes = toggle(replies[rIdx].likes);
      replies[rIdx] = { ...replies[rIdx], likes };
      threads[idx] = { ...target, replies };
      return { next: { threads }, result: { likes: likes.length } };
    }

    const likes = toggle(target.likes);
    threads[idx] = { ...target, likes };
    return { next: { threads }, result: { likes: likes.length } };
  });
}

export const plazaStats = async () => {
  const { threads } = await load();
  const replies = threads.reduce((n, t) => n + t.replies.length, 0);
  const authors = new Set(threads.flatMap((t) => [t.author.id, ...t.replies.map((r) => r.author.id)]));
  return { threads: threads.length, replies, authors: authors.size };
};
