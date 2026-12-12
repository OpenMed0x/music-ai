"use client";

import { useMemo, useState } from "react";
import { timeline } from "@/content/timeline";
import { DOMAIN_META, type DomainSlug } from "@/content/types";

const FILTERS: { key: DomainSlug | "all"; label: string }[] = [
  { key: "all", label: "全部事件" },
  { key: "classical", label: "古典" },
  { key: "jazz", label: "爵士" },
  { key: "pop", label: "流行" },
  { key: "innovation", label: "创新" },
];

export function TimelineExplorer() {
  const [domain, setDomain] = useState<DomainSlug | "all">("all");
  const [dense, setDense] = useState(false);

  const groups = useMemo(() => {
    const list = timeline
      .filter((e) => (domain === "all" ? true : e.domain === domain))
      .slice()
      .sort((a, b) => a.year - b.year);

    const map = new Map<number, typeof list>();
    for (const e of list) {
      const bucket = Math.floor(e.year / 100) * 100;
      if (!map.has(bucket)) map.set(bucket, []);
      map.get(bucket)!.push(e);
    }
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, [domain]);

  const total = groups.reduce((n, [, items]) => n + items.length, 0);

  return (
    <div>
      <div className="sticky top-[108px] z-30 -mx-5 border-y border-line bg-paper/95 px-5 py-3 backdrop-blur md:-mx-8 md:px-8">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                onClick={() => setDomain(f.key)}
                className={`border px-2.5 py-1 text-[12px] transition-colors ${
                  domain === f.key
                    ? "border-ink bg-ink text-paper"
                    : "border-line text-ink-soft hover:border-line-strong hover:text-ink"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <button
            onClick={() => setDense((v) => !v)}
            className="text-[11.5px] text-muted transition-colors hover:text-ink"
          >
            {dense ? "展开注释" : "收起注释"}
          </button>

          <span className="numeral ml-auto text-[10.5px] text-muted">
            {total} 条 / 共 {timeline.length} 条
          </span>
        </div>
      </div>

      <div className="mt-8">
        {groups.map(([bucket, items]) => (
          <section key={bucket} className="grid gap-4 border-b border-line py-8 md:grid-cols-12 md:gap-8">
            <div className="md:col-span-2">
              <div className="numeral text-[30px] leading-none text-ink md:text-[34px]">
                {bucket}
                <span className="text-[14px] text-muted">s</span>
              </div>
              <div className="numeral mt-1.5 text-[10.5px] leading-relaxed text-muted">
                {bucket} — {bucket + 99}
                <br />
                {items.length} 条
              </div>
            </div>

            <ol className="md:col-span-10">
              {items.map((e, i) => {
                const anchor =
                  i === 0 || items[i - 1].year !== e.year
                    ? `y${e.year}`
                    : `y${e.year}-${e.title.length}`;
                return (
                  <li
                    key={`${e.year}-${e.title}`}
                    id={anchor}
                    className="group grid scroll-mt-40 grid-cols-[52px_1fr] gap-x-4 border-b border-line/70 py-3.5 last:border-b-0 md:grid-cols-[64px_1fr]"
                  >
                    <div className="numeral pt-0.5 text-[13px] text-ink-soft">{e.year}</div>
                    <div>
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                        <span
                          className="inline-block h-[6px] w-[6px] rounded-full"
                          style={{ backgroundColor: DOMAIN_META[e.domain].color }}
                          aria-hidden
                        />
                        <span className="text-[14.5px] leading-snug">{e.title}</span>
                        <span
                          className="eyebrow text-[8.5px] opacity-0 transition-opacity group-hover:opacity-100"
                          style={{ color: DOMAIN_META[e.domain].color }}
                        >
                          {DOMAIN_META[e.domain].name}
                        </span>
                      </div>
                      {!dense ? (
                        <p className="mt-1 max-w-[76ch] text-[12.5px] leading-relaxed text-muted">
                          {e.note}
                        </p>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>

      {groups.length === 0 ? (
        <p className="py-16 text-center text-[13px] text-muted">该筛选条件下暂无事件。</p>
      ) : null}
    </div>
  );
}
