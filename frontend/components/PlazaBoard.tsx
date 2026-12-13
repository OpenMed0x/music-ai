"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { DOMAIN_META, type DomainSlug } from "@/content/types";
import type { ThreadCard, ThreadPage } from "@/lib/plaza";
import { readName, relTime, writeName } from "@/lib/time";
import { DomainTag } from "@/components/ui";

type FilterValue = DomainSlug | "cross" | "all";
type SortValue = "new" | "hot";

const FILTERS: Array<{ value: FilterValue; label: string }> = [
  { value: "all", label: "全部" },
  { value: "classical", label: "古典" },
  { value: "jazz", label: "爵士" },
  { value: "pop", label: "流行" },
  { value: "innovation", label: "创新" },
  { value: "cross", label: "跨域" },
];

interface Props {
  initialPage: ThreadPage;
}

export function PlazaBoard({ initialPage }: Props) {
  const [threads, setThreads] = useState<ThreadCard[]>(initialPage.threads);
  const [total, setTotal] = useState(initialPage.total);
  const [hasMore, setHasMore] = useState(initialPage.hasMore);
  const [domain, setDomain] = useState<FilterValue>("all");
  const [sort, setSort] = useState<SortValue>("new");
  const [loading, setLoading] = useState(false);
  const [moreLoading, setMoreLoading] = useState(false);
  const [composing, setComposing] = useState(false);
  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [newDomain, setNewDomain] = useState<DomainSlug | "cross">("classical");
  const [error, setError] = useState<string | null>(null);
  const [posting, setPosting] = useState(false);

  useEffect(() => setName(readName()), []);

  const fetchPage = useCallback(
    async (d: FilterValue, s: SortValue, offset: number) => {
      const res = await fetch(`/api/plaza?domain=${d}&sort=${s}&offset=${offset}`, { cache: "no-store" });
      if (!res.ok) throw new Error("列表加载失败");
      return (await res.json()) as ThreadPage;
    },
    [],
  );

  const reloadFirstPage = useCallback(
    async (d: FilterValue, s: SortValue) => {
      setLoading(true);
      try {
        const page = await fetchPage(d, s, 0);
        setThreads(page.threads);
        setTotal(page.total);
        setHasMore(page.hasMore);
        setError(null);
      } catch {
        setError("列表加载失败");
      } finally {
        setLoading(false);
      }
    },
    [fetchPage],
  );

  useEffect(() => {
    if (domain === "all" && sort === "new") return;
    void reloadFirstPage(domain, sort);
  }, [domain, sort, reloadFirstPage]);

  const loadMore = async () => {
    if (moreLoading || !hasMore) return;
    setMoreLoading(true);
    try {
      const page = await fetchPage(domain, sort, threads.length);
      // 翻页期间可能有新帖插入，按 id 去重后再拼接
      const seen = new Set(threads.map((t) => t.id));
      setThreads((prev) => [...prev, ...page.threads.filter((t) => !seen.has(t.id))]);
      setTotal(page.total);
      setHasMore(page.hasMore);
    } catch {
      setError("加载更多失败");
    } finally {
      setMoreLoading(false);
    }
  };

  const submit = async () => {
    if (posting) return;
    setError(null);
    if (title.trim().length < 4) return setError("标题至少 4 个字");
    if (body.trim().length < 10) return setError("正文至少 10 个字，把命题说清楚再发");
    setPosting(true);
    try {
      const res = await fetch("/api/plaza", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ title, body, domain: newDomain, authorName: name }),
      });
      const data = (await res.json()) as { thread?: { id: string }; error?: string };
      if (!res.ok || !data.thread) {
        setError(data.error ?? "发帖失败");
        return;
      }
      writeName(name);
      window.location.href = `/plaza/${data.thread.id}`;
    } catch {
      setError("网络异常，发帖未成功");
    } finally {
      setPosting(false);
    }
  };

  return (
    <div>
      {/* 筛选条 */}
      <div className="sticky top-[108px] z-20 -mx-5 border-y border-line bg-paper/97 px-5 py-3 backdrop-blur-[6px] md:-mx-8 md:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1">
            {FILTERS.map((f) => {
              const active = domain === f.value;
              return (
                <button
                  key={f.value}
                  onClick={() => setDomain(f.value)}
                  className={`px-2.5 py-1 text-[12px] transition-colors ${
                    active
                      ? "border border-ink bg-ink text-paper"
                      : "border border-transparent text-ink-soft hover:border-line hover:text-ink"
                  }`}
                >
                  {f.label}
                  {f.value !== "all" ? (
                    <span
                      className="ml-1.5 inline-block h-[4px] w-[4px] rounded-full align-middle"
                      style={{ backgroundColor: DOMAIN_META[f.value].color }}
                      aria-hidden
                    />
                  ) : null}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              {(["new", "hot"] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setSort(s)}
                  className={`eyebrow px-2 py-1 transition-colors ${
                    sort === s ? "text-ink underline decoration-ink decoration-1 underline-offset-4" : "text-muted hover:text-ink"
                  }`}
                >
                  {s === "new" ? "最新" : "热议"}
                </button>
              ))}
            </div>
            <button
              onClick={() => setComposing((v) => !v)}
              className="border border-ink bg-ink px-3 py-1.5 text-[12px] text-paper"
            >
              {composing ? "收起" : "发帖"}
            </button>
          </div>
        </div>
        {loading ? <div className="mt-2 h-[1.5px] w-full animate-pulse bg-line-strong" /> : null}
      </div>

      {/* 发帖面板 */}
      {composing ? (
        <div className="mt-6 border border-line bg-surface p-5 md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="eyebrow text-muted">新命题</div>
            <div className="flex items-center gap-2">
              <label htmlFor="domain" className="eyebrow text-muted">
                门类
              </label>
              <select
                id="domain"
                value={newDomain}
                onChange={(e) => setNewDomain(e.target.value as DomainSlug | "cross")}
                className="border border-line bg-paper px-2 py-1 text-[12px] text-ink outline-none focus:border-ink"
              >
                {FILTERS.filter((f) => f.value !== "all").map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="一句话把命题摆出来，越具体越好"
            maxLength={80}
            className="mt-4 w-full border-b border-line bg-transparent py-2 text-[16px] text-ink outline-none placeholder:text-muted focus:border-ink"
          />
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={6}
            maxLength={4000}
            placeholder="说明你的立场、依据，以及你希望被反驳的地方。"
            className="mt-3 w-full resize-y border border-line bg-paper p-3 text-[14px] leading-[1.85] text-ink outline-none placeholder:text-muted focus:border-ink"
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <label htmlFor="nick" className="eyebrow text-muted">
                署名
              </label>
              <input
                id="nick"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="匿名听众"
                maxLength={24}
                className="w-40 border-b border-line bg-transparent py-1 text-[13px] text-ink outline-none placeholder:text-muted focus:border-ink"
              />
            </div>
            <div className="flex items-center gap-3">
              {error ? <span className="text-[12px] text-accent-pop">{error}</span> : null}
              <button
                onClick={() => void submit()}
                disabled={posting}
                className="border border-ink bg-ink px-4 py-2 text-[12.5px] text-paper disabled:opacity-40"
              >
                {posting ? "发布中…" : "发布到广场"}
              </button>
            </div>
          </div>
          <p className="mt-2 text-[11px] text-muted">
            本地部署：帖子写入本机 <span className="numeral">.data/plaza.json</span>，与会话一同存续；发出后 30 分钟内可改，随时可删。
          </p>
        </div>
      ) : null}

      {/* 帖子列表 */}
      <div className="mt-4 flex items-baseline justify-between">
        <span className="eyebrow text-muted">
          {domain === "all" ? "全部命题" : FILTERS.find((f) => f.value === domain)?.label}
        </span>
        <span className="numeral text-[11px] text-muted">
          {threads.length} / {total}
        </span>
      </div>

      <ol className="mt-1">
        {threads.map((t) => (
          <li key={t.id} className="border-b border-line py-5">
            <Link href={`/plaza/${t.id}`} className="group block">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                <DomainTag domain={t.domain} size="xs" />
                {t.pinned ? <span className="eyebrow text-muted">置顶</span> : null}
                <span className="text-[11px] text-muted">{relTime(t.createdAt)}</span>
                {t.editedAt ? <span className="text-[11px] text-muted">· 已编辑</span> : null}
              </div>
              <h3 className="display mt-1.5 text-[18px] leading-[1.55] group-hover:underline group-hover:decoration-line-strong group-hover:underline-offset-4 md:text-[20px]">
                {t.title}
              </h3>
              <p className="mt-1.5 line-clamp-2 max-w-[80ch] text-[13.5px] leading-[1.85] text-ink-soft">
                {t.excerpt}
              </p>
              <div className="numeral mt-2 flex items-center gap-4 text-[11px] text-muted">
                <span>{t.authorName}</span>
                <span>{t.replies} 回复</span>
                <span>{t.likes} 赞同</span>
              </div>
            </Link>
          </li>
        ))}
        {threads.length === 0 && !loading ? (
          <li className="py-10 text-[14px] text-muted">这个门类还没有帖子，不如你来开第一枪。</li>
        ) : null}
      </ol>

      <div className="mt-8 flex flex-col items-center gap-2">
        {hasMore ? (
          <button
            onClick={() => void loadMore()}
            disabled={moreLoading}
            className="border border-line px-5 py-2.5 text-[12.5px] text-ink-soft transition-colors hover:border-ink hover:text-ink disabled:opacity-40"
          >
            {moreLoading ? "加载中…" : `加载更多（还有 ${Math.max(total - threads.length, 0)} 条）`}
          </button>
        ) : threads.length > 0 ? (
          <span className="text-[11.5px] text-muted">已经到底了 · 共 {total} 条命题</span>
        ) : null}
        {error ? <span className="text-[12px] text-accent-pop">{error}</span> : null}
      </div>
    </div>
  );
}
