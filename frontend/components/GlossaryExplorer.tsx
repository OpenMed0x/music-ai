"use client";

import { useMemo, useState } from "react";
import { terms } from "@/content/glossary";
import { DOMAIN_META, type DomainSlug } from "@/content/types";
import { slugify } from "@/lib/search";

const TABS: { key: DomainSlug | "general" | "all"; label: string }[] = [
  { key: "all", label: "全部" },
  { key: "general", label: "通用" },
  { key: "classical", label: "古典" },
  { key: "jazz", label: "爵士" },
  { key: "pop", label: "流行" },
  { key: "innovation", label: "创新" },
];

export function GlossaryExplorer() {
  const [tab, setTab] = useState<DomainSlug | "general" | "all">("all");
  const [query, setQuery] = useState("");

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return terms
      .filter((t) => (tab === "all" ? true : t.domain === tab))
      .filter((t) =>
        q
          ? t.term.toLowerCase().includes(q) ||
            t.en.toLowerCase().includes(q) ||
            t.definition.toLowerCase().includes(q)
          : true
      );
  }, [tab, query]);

  return (
    <div>
      <div className="sticky top-[108px] z-30 -mx-5 border-y border-line bg-paper/95 px-5 py-3 backdrop-blur md:-mx-8 md:px-8">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {TABS.map((t) => {
              const count =
                t.key === "all" ? terms.length : terms.filter((x) => x.domain === t.key).length;
              return (
                <button
                  key={t.key}
                  onClick={() => setTab(t.key)}
                  className={`border px-2.5 py-1 text-[12px] transition-colors ${
                    tab === t.key
                      ? "border-ink bg-ink text-paper"
                      : "border-line text-ink-soft hover:border-line-strong hover:text-ink"
                  }`}
                >
                  {t.label}
                  <span className="numeral ml-1.5 text-[9px] opacity-60">{count}</span>
                </button>
              );
            })}
          </div>

          <div className="ml-auto flex items-center gap-2">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="查词 · 中英均可"
              className="w-[170px] border-b border-line bg-transparent py-1 text-[12.5px] outline-none placeholder:text-muted focus:border-ink"
              aria-label="词典检索"
            />
            <span className="numeral text-[10.5px] text-muted">{list.length}</span>
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-x-10 gap-y-0 md:grid-cols-2">
        {list.map((t) => (
          <div
            key={`${t.domain}-${t.en}`}
            id={slugify(t.en)}
            className="scroll-mt-40 border-b border-line py-5"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="display text-[19px]">{t.term}</h3>
              <span className="eyebrow text-[9px] text-muted">{t.en}</span>
            </div>
            <p className="mt-1.5 text-[13px] leading-relaxed text-ink-soft">
              {t.definition}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span
                className="eyebrow text-[8.5px]"
                style={{
                  color:
                    t.domain === "general"
                      ? "var(--color-muted)"
                      : DOMAIN_META[t.domain].color,
                }}
              >
                {t.domain === "general" ? "通用概念" : DOMAIN_META[t.domain].name}
              </span>
              {t.related?.length ? (
                <span className="text-[10.5px] text-muted">
                  相关：{t.related.join(" / ")}
                </span>
              ) : null}
            </div>
          </div>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-[13px] text-muted">未收录该词。可尝试英文术语或更短的词根。</p>
          <button
            onClick={() => {
              setQuery("");
              setTab("all");
            }}
            className="mt-4 border-b border-ink pb-0.5 text-[12.5px]"
          >
            重置
          </button>
        </div>
      ) : null}
    </div>
  );
}
