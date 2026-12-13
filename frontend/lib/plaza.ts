import { mutate, newId, nowISO, readStore, sanitizeText } from "@/lib/store";
import { SEED_THREADS, type PlazaDB, type Thread } from "@/content/plaza-seed";
import type { DomainSlug } from "@/content/types";

export type { Thread, Reply, Author, PlazaDB, Report } from "@/content/plaza-seed";

const FILE = "plaza";
const EMPTY: PlazaDB = { threads: [] };

/** 列表默认每页条数；「加载更多」按同一页长往后取 */
export const PAGE_SIZE = 12;
/** 作者可编辑自己的帖子多久 */
export const EDIT_WINDOW_MS = 30 * 60 * 1000;
/** 多少个不同访客举报后，帖子自动折叠（本地部署没有人工审核，用阈值代替） */
export const REPORT_THRESHOLD = 3;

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
  authorId: string;
  createdAt: string;
  editedAt?: string;
  likes: number;
  replies: number;
  pinned?: boolean;
}

export interface ThreadPage {
  threads: ThreadCard[];
  /** 当前筛选下的总条数（不含已折叠） */
  total: number;
  offset: number;
  limit: number;
  hasMore: boolean;
}

export async function listThreads(
  opts: {
    domain?: DomainSlug | "cross" | "all";
    sort?: "new" | "hot";
    offset?: number;
    limit?: number;
    /** 仅调试/统计用：把被举报折叠的帖子也算进来 */
    includeHidden?: boolean;
  } = {},
): Promise<ThreadPage> {
  const { threads } = await load();
  const visible = opts.includeHidden ? threads : threads.filter((x) => !x.hidden);

  const filtered =
    !opts.domain || opts.domain === "all"
      ? visible
      : visible.filter((x) => x.domain === opts.domain);

  const cards: ThreadCard[] = filtered.map((x) => ({
    id: x.id,
    title: x.title,
    excerpt: x.body.replace(/\s+/g, " ").slice(0, 150),
    domain: x.domain,
    authorName: x.author.name,
    authorId: x.author.id,
    createdAt: x.createdAt,
    editedAt: x.editedAt,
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

  const limit = Math.min(Math.max(opts.limit ?? PAGE_SIZE, 1), 100);
  const offset = Math.max(opts.offset ?? 0, 0);
  const slice = cards.slice(offset, offset + limit);

  return {
    threads: slice,
    total: cards.length,
    offset,
    limit,
    hasMore: offset + slice.length < cards.length,
  };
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

export type ThreadResult = { ok: true; thread: Thread } | { ok: false; error: string; status: number };

const NOT_FOUND: ThreadResult = { ok: false, error: "帖子不存在", status: 404 };
const FORBIDDEN: ThreadResult = { ok: false, error: "只有作者本人可以修改这条帖子", status: 403 };

/** 作者改自己的帖子：限时窗内、只改标题/正文/门类 */
export async function updateThread(
  id: string,
  actorId: string,
  patch: { title?: unknown; body?: unknown; domain?: unknown },
): Promise<ThreadResult> {
  return mutate<PlazaDB, ThreadResult>(FILE, EMPTY, (cur) => {
    const idx = cur.threads.findIndex((x) => x.id === id);
    if (idx === -1) return { next: cur, result: NOT_FOUND };
    const target = cur.threads[idx];
    if (target.author.id !== actorId) return { next: cur, result: FORBIDDEN };

    const base = target.editedAt ?? target.createdAt;
    if (Date.now() - +new Date(base) > EDIT_WINDOW_MS) {
      return {
        next: cur,
        result: { ok: false, error: "超过 30 分钟的编辑窗口，这条帖子已经定稿", status: 409 },
      };
    }

    const title = patch.title === undefined ? target.title : sanitizeText(patch.title, 80);
    const body = patch.body === undefined ? target.body : sanitizeText(patch.body, 4000);
    const domain = patch.domain === undefined ? target.domain : isDomain(patch.domain) ? patch.domain : target.domain;
    if (title.length < 4) return { next: cur, result: { ok: false, error: "标题至少 4 个字", status: 400 } };
    if (body.length < 10) return { next: cur, result: { ok: false, error: "正文至少 10 个字", status: 400 } };

    const threads = cur.threads.slice();
    threads[idx] = { ...target, title, body, domain, editedAt: nowISO() };
    return { next: { threads }, result: { ok: true, thread: threads[idx] } };
  });
}

/** 作者删自己的帖子；不设时限，但只删自己的 */
export async function deleteThread(id: string, actorId: string): Promise<ThreadResult> {
  return mutate<PlazaDB, ThreadResult>(FILE, EMPTY, (cur) => {
    const target = cur.threads.find((x) => x.id === id);
    if (!target) return { next: cur, result: NOT_FOUND };
    if (target.author.id !== actorId) return { next: cur, result: FORBIDDEN };
    return {
      next: { threads: cur.threads.filter((x) => x.id !== id) },
      result: { ok: true, thread: target },
    };
  });
}

export interface ReportResult {
  ok: boolean;
  error?: string;
  status: number;
  reports: number;
  hidden: boolean;
}

/** 举报：同一访客只记一次；达阈值自动折叠 */
export async function reportThread(
  id: string,
  actorId: string,
  reason: unknown,
  note: unknown,
): Promise<ReportResult> {
  const reasons = ["off_topic", "personal_attack", "spam", "other"];
  const cleanReason = reasons.includes(String(reason)) ? String(reason) : "other";
  const cleanNote = sanitizeText(note, 200);

  return mutate<PlazaDB, ReportResult>(FILE, EMPTY, (cur) => {
    const idx = cur.threads.findIndex((x) => x.id === id);
    if (idx === -1) {
      return { next: cur, result: { ok: false, error: "帖子不存在", status: 404, reports: 0, hidden: false } };
    }
    const target = cur.threads[idx];
    const reports = target.reports ?? [];
    if (reports.some((r) => r.by === actorId)) {
      return {
        next: cur,
        result: {
          ok: false,
          error: "你已经举报过这条帖子",
          status: 409,
          reports: reports.length,
          hidden: !!target.hidden,
        },
      };
    }

    const nextReports = [...reports, { by: actorId, reason: cleanReason, note: cleanNote, at: nowISO() }];
    const hidden = nextReports.length >= REPORT_THRESHOLD;
    const threads = cur.threads.slice();
    threads[idx] = { ...target, reports: nextReports, hidden };
    return {
      next: { threads },
      result: { ok: true, reports: nextReports.length, hidden, status: 200 },
    };
  });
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
  const visible = threads.filter((x) => !x.hidden);
  const replies = visible.reduce((n, t) => n + t.replies.length, 0);
  const authors = new Set(visible.flatMap((t) => [t.author.id, ...t.replies.map((r) => r.author.id)]));
  return {
    threads: visible.length,
    replies,
    authors: authors.size,
    hidden: threads.length - visible.length,
  };
};
