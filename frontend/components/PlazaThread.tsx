"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Reply, Thread } from "@/content/plaza-seed";
import { readName, relTime, writeName } from "@/lib/time";
import { DomainTag } from "@/components/ui";

function paragraphs(text: string) {
  return text.split(/\n{2,}/).filter((p) => p.trim());
}

export function PlazaThread({ initialThread }: { initialThread: Thread }) {
  const [thread, setThread] = useState<Thread>(initialThread);
  const [name, setName] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [posting, setPosting] = useState(false);
  const [likedThread, setLikedThread] = useState(false);
  const [likedReplies, setLikedReplies] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setName(readName());
    try {
      const raw = window.localStorage.getItem(`echo_liked_${initialThread.id}`);
      if (raw) {
        const parsed = JSON.parse(raw) as { thread?: boolean; replies?: Record<string, boolean> };
        setLikedThread(!!parsed.thread);
        setLikedReplies(parsed.replies ?? {});
      }
    } catch {
      /* ignore */
    }
  }, [initialThread.id]);

  const persistLikes = (next: { thread: boolean; replies: Record<string, boolean> }) => {
    try {
      window.localStorage.setItem(`echo_liked_${thread.id}`, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  };

  const reload = async () => {
    const res = await fetch(`/api/plaza/${thread.id}`, { cache: "no-store" });
    if (!res.ok) return;
    const data = (await res.json()) as { thread: Thread };
    setThread(data.thread);
  };

  const like = async (replyId?: string) => {
    const optimisticLikes = replyId
      ? thread.replies.map((r) =>
          r.id === replyId
            ? { ...r, likes: likedReplies[replyId] ? r.likes.slice(1) : [...r.likes, "me"] }
            : r,
        )
      : thread.likes;
    setThread({
      ...thread,
      likes: replyId ? thread.likes : likedThread ? thread.likes.slice(1) : [...thread.likes, "me"],
      replies: optimisticLikes as Reply[],
    });
    if (replyId) {
      setLikedReplies((prev) => {
        const next = { ...prev, [replyId]: !prev[replyId] };
        persistLikes({ thread: likedThread, replies: next });
        return next;
      });
    } else {
      setLikedThread((prev) => {
        persistLikes({ thread: !prev, replies: likedReplies });
        return !prev;
      });
    }

    try {
      const res = await fetch(`/api/plaza/${thread.id}/like`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(replyId ? { replyId } : {}),
      });
      if (res.ok) await reload();
    } catch {
      setError("点赞未保存");
    }
  };

  const submitReply = async () => {
    if (posting) return;
    setError(null);
    if (body.trim().length < 2) return setError("写点内容再发");
    setPosting(true);
    try {
      const res = await fetch(`/api/plaza/${thread.id}/replies`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ body, authorName: name }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "回复失败");
        return;
      }
      writeName(name);
      setBody("");
      await reload();
    } catch {
      setError("网络异常，回复未发出");
    } finally {
      setPosting(false);
    }
  };

  return (
    <article>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <Link href="/plaza" className="eyebrow text-muted transition-colors hover:text-ink">
          ‹ 讨论广场
        </Link>
        <span className="text-line-strong">/</span>
        <DomainTag domain={thread.domain} size="xs" />
        {thread.pinned ? <span className="eyebrow text-muted">置顶</span> : null}
      </div>

      <h1 className="display mt-4 text-[26px] leading-[1.35] text-balance md:text-[36px]">
        {thread.title}
      </h1>

      <div className="numeral mt-4 flex flex-wrap items-center gap-4 text-[11.5px] text-muted">
        <span>{thread.author.name}</span>
        <span>{relTime(thread.createdAt)}</span>
        <span>{thread.replies.length} 回复</span>
        <span>{thread.likes.length} 赞同</span>
      </div>

      <div className="mt-6 border-t border-line pt-6">
        <div className="space-y-4 text-[15px] leading-[1.95] text-ink-soft">
          {paragraphs(thread.body).map((p, i) => (
            <p key={i} className="whitespace-pre-line">
              {p}
            </p>
          ))}
        </div>
      </div>

      <div className="mt-6 flex items-center gap-3">
        <button
          onClick={() => void like()}
          className={`border px-3 py-1.5 text-[12px] transition-colors ${
            likedThread ? "border-ink bg-ink text-paper" : "border-line text-ink-soft hover:border-ink hover:text-ink"
          }`}
        >
          {likedThread ? "已赞同" : "赞同"} {thread.likes.length}
        </button>
        <span className="text-[11.5px] text-muted">赞同表示这个命题值得讨论，不代表同意结论。</span>
      </div>

      {/* 回复 */}
      <section className="mt-12">
        <div className="flex items-end justify-between border-b border-ink pb-2">
          <h2 className="display text-[19px]">回应</h2>
          <span className="numeral text-[11px] text-muted">{thread.replies.length}</span>
        </div>

        <ol className="divide-y divide-line">
          {thread.replies.map((r, i) => (
            <li key={r.id} className="py-5">
              <div className="flex items-baseline justify-between gap-3">
                <div className="numeral flex items-center gap-3 text-[11px] text-muted">
                  <span className="text-ink-soft">#{i + 1}</span>
                  <span>{r.author.name}</span>
                  <span>{relTime(r.createdAt)}</span>
                </div>
                <button
                  onClick={() => void like(r.id)}
                  className={`numeral text-[11px] transition-colors ${
                    likedReplies[r.id] ? "text-ink" : "text-muted hover:text-ink"
                  }`}
                >
                  {likedReplies[r.id] ? "·" : "＋"} {r.likes.length}
                </button>
              </div>
              <div className="mt-2 space-y-3 text-[14px] leading-[1.9] text-ink-soft">
                {paragraphs(r.body).map((p, pi) => (
                  <p key={pi} className="whitespace-pre-line">
                    {p}
                  </p>
                ))}
              </div>
            </li>
          ))}
          {thread.replies.length === 0 ? (
            <li className="py-6 text-[13.5px] text-muted">还没有回应。第一条反对意见往往比赞同更有用。</li>
          ) : null}
        </ol>

        <div className="mt-6 border border-line bg-surface p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="eyebrow text-muted">写回应</div>
            <div className="flex items-center gap-2">
              <label htmlFor="reply-nick" className="eyebrow text-muted">
                署名
              </label>
              <input
                id="reply-nick"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="匿名听众"
                maxLength={24}
                className="w-36 border-b border-line bg-transparent py-1 text-[12.5px] text-ink outline-none placeholder:text-muted focus:border-ink"
              />
            </div>
          </div>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={4}
            maxLength={3000}
            placeholder="指出对方论证里最薄弱的一步，或者补一条他不知道的证据。"
            className="mt-3 w-full resize-y border border-line bg-paper p-3 text-[14px] leading-[1.85] text-ink outline-none placeholder:text-muted focus:border-ink"
          />
          <div className="mt-3 flex items-center justify-between gap-3">
            <span className="text-[12px] text-accent-pop">{error ?? ""}</span>
            <button
              onClick={() => void submitReply()}
              disabled={posting}
              className="border border-ink bg-ink px-4 py-2 text-[12.5px] text-paper disabled:opacity-40"
            >
              {posting ? "发送中…" : "发布回应"}
            </button>
          </div>
        </div>
      </section>
    </article>
  );
}
