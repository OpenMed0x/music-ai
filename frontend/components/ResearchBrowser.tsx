"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { DOMAIN_META, type Article, type DomainSlug } from "@/content/types";

const FILTERS: { key: DomainSlug | "cross" | "all"; label: string }[] = [
  { key: "all", label: "全部" },
  { key: "classical", label: "古典" },
  { key: "jazz", label: "爵士" },
  { key: "pop", label: "流行" },
  { key: "innovation", label: "创新" },
  { key: "cross", label: "跨域" },
];

const KINDS = ["全部体裁", "论文", "札记", "数据"];

export function ResearchBrowser({ items }: { items: Article[] }) {
  const [domain, setDomain] = useState<DomainSlug | "cross" | "all">("all");
  const [kind, setKind] = useState("全部体裁");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    return items
      .filter((a) => (domain === "all" ? true : a.domain === domain))
      .filter((a) => (kind === "全部体裁" ? true : a.kind === kind))
      .filter((a) => {
        const q = query.trim().toLowerCase();
        if (!q) return true;
        return (
          a.title.toLowerCase().includes(q) ||
          a.subtitle.toLowerCase().includes(q) ||
          a.abstract.toLowerCase().includes(q) ||
          a.keywords.join(" ").toLowerCase().includes(q)
        );
      })
      .sort((a, b) => (a.date < b.date ? 1 : -1));
  }, [items, domain, kind, query]);

  return (
    <div>
      {/* 筛选条 */}
      <div className="sticky top-[108px] z-30 -mx-5 border-y border-line bg-paper/95 px-5 py-3 backdrop-blur md:-mx-8 md:px-8">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {FILTERS.map((f) => {
              const active = domain === f.key;
              return (
                <button
                  key={f.key}
                  onClick={() => setDomain(f.key)}
                  className={`border px-2.5 py-1 text-[12px] transition-colors ${
                    active
                      ? "border-ink bg-ink text-paper"
                      : "border-line text-ink-soft hover:border-line-strong hover:text-ink"
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1">
            {KINDS.map((k) => (
              <button
                key={k}
                onClick={() => setKind(k)}
                className={`px-2 py-1 text-[11.5px] transition-colors ${
                  kind === k
                    ? "text-ink underline decoration-1 underline-offset-4"
                    : "text-muted hover:text-ink"
                }`}
              >
                {k}
              </button>
            ))}
          </div>

          <div className="ml-auto flex items-center gap-2">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="筛选关键词…"
              className="w-[150px] border-b border-line bg-transparent py-1 text-[12.5px] outline-none placeholder:text-muted focus:border-ink"
            />
            <span className="numeral text-[10.5px] text-muted">
              {filtered.length}/{items.length}
            </span>
          </div>
        </div>
      </div>

      {/* 列表 */}
      <ul className="mt-2">
        {filtered.map((a) => (
          <li key={a.slug} className="border-b border-line">
            <Link href={`/research/${a.slug}`} className="group grid gap-3 py-6 md:grid-cols-12 md:gap-8">
              <div className="md:col-span-3">
                <div className="flex items-center gap-2">
                  <span
                    className="inline-block h-[6px] w-[6px] rounded-full"
                    style={{ backgroundColor: DOMAIN_META[a.domain].color }}
                    aria-hidden
                  />
                  <span
                    className="eyebrow text-[9.5px]"
                    style={{ color: DOMAIN_META[a.domain].color }}
                  >
                    {DOMAIN_META[a.domain].name}
                  </span>
                  <span className="eyebrow text-[9px] text-muted">{a.kind}</span>
                </div>
                <div className="numeral mt-2 text-[10.5px] text-muted">
                  {a.date} · {a.reading} 分钟
                </div>
              </div>

              <div className="md:col-span-9">
                <h2 className="display text-[20px] decoration-1 underline-offset-[5px] group-hover:underline md:text-[22px]">
                  {a.title}
                </h2>
                <p className="mt-1 text-[12.5px] text-muted">{a.subtitle}</p>
                <p className="mt-2 line-clamp-2 max-w-[78ch] text-[13.5px] leading-relaxed text-ink-soft">
                  {a.abstract}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {a.keywords.slice(0, 4).map((k) => (
                    <span
                      key={k}
                      className="border border-line px-1.5 py-0.5 text-[10px] text-muted"
                    >
                      {k}
                    </span>
                  ))}
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>

      {filtered.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-[14px] text-muted">没有符合条件的文献。</p>
          <button
            onClick={() => {
              setDomain("all");
              setKind("全部体裁");
              setQuery("");
            }}
            className="mt-4 border-b border-ink pb-0.5 text-[12.5px]"
          >
            重置筛选
          </button>
        </div>
      ) : null}
    </div>
  );
}
