"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { search, searchIndex, type Hit } from "@/lib/search";

export function SearchDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo<Hit[]>(() => search(query, 10), [query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActive(0);
      const t = setTimeout(() => inputRef.current?.focus(), 30);
      return () => clearTimeout(t);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActive((i) => Math.min(i + 1, Math.max(results.length - 1, 0)));
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setActive((i) => Math.max(i - 1, 0));
      }
      if (e.key === "Enter" && results[active]) {
        router.push(results[active].href);
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, results, active, onClose, router]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-start justify-center bg-ink/25 px-4 pt-[12vh] backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="站内检索"
    >
      <div className="w-full max-w-[640px] border border-ink bg-surface shadow-[0_24px_60px_-24px_rgba(25,19,9,0.45)] animate-rise">
        <div className="flex items-center gap-3 border-b border-line px-4 py-3">
          <span className="eyebrow text-muted">检索</span>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            placeholder="输入门类、流派、术语、年份或研究标题…"
            className="flex-1 bg-transparent font-serif text-[16px] outline-none placeholder:text-muted/80"
            aria-label="搜索关键词"
          />
          <kbd className="numeral hidden border border-line px-1.5 py-0.5 text-[10px] text-muted sm:block">
            ESC
          </kbd>
        </div>

        <div className="max-h-[52vh] overflow-y-auto">
          {query.trim() === "" ? (
            <div className="px-4 py-6 text-[13px] leading-relaxed text-muted">
              试试「奏鸣曲式」「摇摆」「响度战争」「1959」「生成」。
              <br />
              共 <span className="numeral text-ink">{searchIndex.length}</span> 条索引来源：
              研究论文、四个门类、流派谱系、术语词典与跨世纪年表。
            </div>
          ) : results.length === 0 ? (
            <div className="px-4 py-8 text-[13px] text-muted">
              没有匹配结果。可换用更短的关键词，如「即兴」「母带」「序列」。
            </div>
          ) : (
            <ul>
              {results.map((hit, i) => (
                <li key={hit.href + hit.title}>
                  <button
                    onMouseEnter={() => setActive(i)}
                    onClick={() => {
                      router.push(hit.href);
                      onClose();
                    }}
                    className={`flex w-full items-baseline gap-3 px-4 py-3 text-left transition-colors ${
                      i === active ? "bg-paper-deep" : ""
                    }`}
                  >
                    <span className="eyebrow w-[38px] shrink-0 text-muted">
                      {hit.type}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-serif text-[15px]">
                        {hit.title}
                      </span>
                      <span className="mt-0.5 block truncate text-[12px] text-muted">
                        {hit.sub}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-line px-4 py-2 text-[10.5px] text-muted">
          <span className="eyebrow">↑↓ 选择 · ↵ 打开</span>
          <span className="numeral">{results.length} 条结果</span>
        </div>
      </div>
    </div>
  );
}
