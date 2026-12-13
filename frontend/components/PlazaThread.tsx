"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { Reply, Thread } from "@/content/plaza-seed";
import { DOMAIN_META, type DomainSlug } from "@/content/types";
import { readName, relTime, writeName } from "@/lib/time";
import { DomainTag } from "@/components/ui";

function paragraphs(text: string) {
  return text.split(/\n{2,}/).filter((p) => p.trim());
}

const DOMAIN_OPTIONS: Array<{ value: DomainSlug | "cross"; label: string }> = [
  { value: "classical", label: "古典" },
  { value: "jazz", label: "爵士" },
  { value: "pop", label: "流行" },
  { value: "innovation", label: "创新" },
  { value: "cross", label: "跨域" },
];

const REPORT_REASONS = [
  { value: "off_topic", label: "跑题，不是可讨论的命题" },
  { value: "personal_attack", label: "攻击发言者而不是论证" },
  { value: "spam", label: "广告或灌水" },
  { value: "other", label: "其他" },
];

interface Props {
  initialThread: Thread;
  isAuthor: boolean;
  canEdit: boolean;
}

export function PlazaThread({ initialThread, isAuthor, canEdit }: Props) {
  const router = useRouter();
  const [thread, setThread] = useState<Thread>(initialThread);
  const [name, setName] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [posting, setPosting] = useState(false);
  const [likedThread, setLikedThread] = useState(false);
  const [likedReplies, setLikedReplies] = useState<Record<string, boolean>>({});

  // 作者操作
  const [editing, setEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(initialThread.title);
  const [draftBody, setDraftBody] = useState(initialThread.body);
  const [draftDomain, setDraftDomain] = useState<DomainSlug | "cross">(initialThread.domain);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  // 举报
  const [reporting, setReporting] = useState(false);
  const [reportReason, setReportReason] = useState("off_topic");
  const [reportNote, setReportNote] = useState("");
  const [reportDone, setReportDone] = useState(false);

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
    setDraftTitle(data.thread.title);
    setDraftBody(data.thread.body);
    setDraftDomain(data.thread.domain);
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

  const saveEdit = async () => {
    if (saving) return;
    setError(null);
    if (draftTitle.trim().length < 4) return setError("标题至少 4 个字");
    if (draftBody.trim().length < 10) return setError("正文至少 10 个字");
    setSaving(true);
    try {
      const res = await fetch(`/api/plaza/${thread.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ title: draftTitle, body: draftBody, domain: draftDomain }),
      });
      const data = (await res.json()) as { thread?: Thread; error?: string };
      if (!res.ok || !data.thread) {
        setError(data.error ?? "保存失败");
        return;
      }
      setThread(data.thread);
      setEditing(false);
      setNotice("已保存修改");
      router.refresh();
    } catch {
      setError("网络异常，修改未保存");
    } finally {
      setSaving(false);
    }
  };

  const removeThread = async () => {
    if (!window.confirm("删除后这条命题连同全部回应都会消失，且无法恢复。确认删除？")) return;
    setError(null);
    try {
      const res = await fetch(`/api/plaza/${thread.id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setError(data.error ?? "删除失败");
        return;
      }
      router.push("/plaza");
      router.refresh();
    } catch {
      setError("网络异常，删除未完成");
    }
  };

  const submitReport = async () => {
    setError(null);
    try {
      const res = await fetch(`/api/plaza/${thread.id}/report`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ reason: reportReason, note: reportNote }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; reports?: number };
      if (!res.ok) {
        setError(data.error ?? "举报未记录");
        return;
      }
      setReportDone(true);
      setReporting(false);
      setReportNote("");
      setNotice(
        typeof data.reports === "number" && data.reports >= 3
          ? "已记录。这条帖子因举报达阈值被折叠，不再出现在广场列表。"
          : "已记录举报。同一条帖子收到 3 个不同访客的举报后会自动折叠。",
      );
    } catch {
      setError("网络异常，举报未发出");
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
        {thread.hidden ? <span className="eyebrow text-accent-pop">已折叠</span> : null}
      </div>

      {thread.hidden ? (
        <p className="mt-4 border border-line bg-surface px-4 py-3 text-[12.5px] leading-relaxed text-muted">
          这条帖子已因多位访客举报而被系统折叠，不再出现在广场列表。原文仍保留在本机数据文件里，便于人工复核。
        </p>
      ) : null}

      {editing ? (
        <div className="mt-5 border border-line bg-surface p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="eyebrow text-muted">编辑命题</div>
            <div className="flex items-center gap-2">
              <label htmlFor="edit-domain" className="eyebrow text-muted">
                门类
              </label>
              <select
                id="edit-domain"
                value={draftDomain}
                onChange={(e) => setDraftDomain(e.target.value as DomainSlug | "cross")}
                className="border border-line bg-paper px-2 py-1 text-[12px] text-ink outline-none focus:border-ink"
              >
                {DOMAIN_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <input
            value={draftTitle}
            onChange={(e) => setDraftTitle(e.target.value)}
            maxLength={80}
            className="mt-4 w-full border-b border-line bg-transparent py-2 text-[18px] text-ink outline-none focus:border-ink"
          />
          <textarea
            value={draftBody}
            onChange={(e) => setDraftBody(e.target.value)}
            rows={8}
            maxLength={4000}
            className="mt-3 w-full resize-y border border-line bg-paper p-3 text-[14.5px] leading-[1.9] text-ink outline-none focus:border-ink"
          />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <span className="text-[11.5px] text-muted">
              已有 {thread.replies.length} 条回应不会被改动；修改会标注「已编辑」。
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setEditing(false);
                  setDraftTitle(thread.title);
                  setDraftBody(thread.body);
                  setDraftDomain(thread.domain);
                  setError(null);
                }}
                className="border border-line px-3 py-1.5 text-[12px] text-ink-soft hover:border-ink hover:text-ink"
              >
                取消
              </button>
              <button
                onClick={() => void saveEdit()}
                disabled={saving}
                className="border border-ink bg-ink px-4 py-1.5 text-[12px] text-paper disabled:opacity-40"
              >
                {saving ? "保存中…" : "保存修改"}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <>
          <h1 className="display mt-4 text-[26px] leading-[1.35] text-balance md:text-[36px]">
            {thread.title}
          </h1>

          <div className="numeral mt-4 flex flex-wrap items-center gap-4 text-[11.5px] text-muted">
            <span>{thread.author.name}</span>
            <span>{relTime(thread.createdAt)}</span>
            {thread.editedAt ? <span>· 编辑于 {relTime(thread.editedAt)}</span> : null}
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
        </>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-3">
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

      {/* 作者操作 / 访客举报 */}
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-3">
        {isAuthor ? (
          <>
            <span className="eyebrow text-muted">作者</span>
            {canEdit ? (
              <button
                onClick={() => {
                  setEditing(true);
                  setNotice(null);
                }}
                className="text-[12px] text-ink-soft underline decoration-line-strong underline-offset-4 hover:text-ink"
              >
                编辑
              </button>
            ) : (
              <span className="text-[11.5px] text-muted">已过 30 分钟编辑窗口</span>
            )}
            <button
              onClick={() => void removeThread()}
              className="text-[12px] text-accent-pop underline decoration-line-strong underline-offset-4 hover:opacity-75"
            >
              删除
            </button>
          </>
        ) : (
          <button
            onClick={() => setReporting((v) => !v)}
            disabled={reportDone}
            className="text-[12px] text-muted underline decoration-line underline-offset-4 hover:text-ink disabled:opacity-50"
          >
            {reportDone ? "已举报" : reporting ? "收起举报" : "举报这条命题"}
          </button>
        )}
        {notice ? <span className="text-[11.5px] text-muted">{notice}</span> : null}
      </div>

      {reporting && !isAuthor ? (
        <div className="mt-3 border border-line bg-surface p-4">
          <div className="eyebrow text-muted">举报理由</div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {REPORT_REASONS.map((r) => (
              <button
                key={r.value}
                onClick={() => setReportReason(r.value)}
                className={`border px-2.5 py-1 text-[12px] transition-colors ${
                  reportReason === r.value
                    ? "border-ink bg-ink text-paper"
                    : "border-line text-ink-soft hover:border-ink hover:text-ink"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
          <textarea
            value={reportNote}
            onChange={(e) => setReportNote(e.target.value)}
            rows={2}
            maxLength={200}
            placeholder="补充说明（可选）"
            className="mt-2.5 w-full resize-none border border-line bg-paper p-2.5 text-[13px] text-ink outline-none placeholder:text-muted focus:border-ink"
          />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] text-muted">3 个不同访客举报即折叠，不需要管理员在线。</span>
            <button
              onClick={() => void submitReport()}
              className="border border-ink bg-ink px-3 py-1.5 text-[12px] text-paper"
            >
              提交举报
            </button>
          </div>
        </div>
      ) : null}

      {error ? <p className="mt-3 text-[12.5px] text-accent-pop">{error}</p> : null}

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
