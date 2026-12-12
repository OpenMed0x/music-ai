"use client";

import { useMemo, useState } from "react";
import { genres, getGenre } from "@/content/atlas";
import { eras } from "@/content/timeline";
import { DOMAIN_META, type Genre } from "@/content/types";

const W = 1180;
const H = 800;
const TOP = 122;
const BOTTOM = 744;

const xFor = (era: number) => 96 + era * 197.6;

const layout = new Map<string, { x: number; y: number }>();
for (const era of eras) {
  const items = genres.filter((g) => g.era === era.id);
  items.forEach((g, i) => {
    const y =
      items.length === 1
        ? (TOP + BOTTOM) / 2
        : TOP + i * ((BOTTOM - TOP) / (items.length - 1));
    layout.set(g.id, { x: xFor(era.id), y });
  });
}

const edges = genres.flatMap((g) =>
  g.parents
    .filter((p) => layout.has(p) && layout.has(g.id))
    .map((p) => ({ from: p, to: g.id, domain: g.domain }))
);

const childrenOf = (id: string) => genres.filter((g) => g.parents.includes(id));

export function AtlasGraph() {
  const [active, setActive] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>("bebop");

  const related = useMemo(() => {
    if (!active) return new Set<string>();
    const g = getGenre(active);
    if (!g) return new Set<string>();
    return new Set<string>([active, ...g.parents, ...childrenOf(active).map((c) => c.id)]);
  }, [active]);

  const detail: Genre | undefined = selected ? getGenre(selected) : undefined;

  return (
    <div>
      <div className="overflow-x-auto border border-line bg-surface grid-paper">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          width="100%"
          height="auto"
          style={{ minWidth: 980, display: "block" }}
          role="img"
          aria-label="流派谱系图：按纪元排列的流派继承关系"
        >
          {/* 纪元列 */}
          {eras.map((era) => (
            <g key={era.id}>
              <line
                x1={xFor(era.id)}
                y1={74}
                x2={xFor(era.id)}
                y2={H - 20}
                stroke="rgba(25,19,9,0.10)"
                strokeWidth={1}
                strokeDasharray="2 5"
              />
              <text
                x={xFor(era.id)}
                y={40}
                textAnchor="middle"
                fontFamily="var(--font-sans)"
                fontSize={12}
                fill="#191309"
                letterSpacing="0.1em"
              >
                {era.label}
              </text>
              <text
                x={xFor(era.id)}
                y={58}
                textAnchor="middle"
                fontFamily="var(--font-sans)"
                fontSize={10}
                fill="#8b8274"
                letterSpacing="0.06em"
              >
                {era.range}
              </text>
            </g>
          ))}

          {/* 继承连线 */}
          {edges.map((e) => {
            const a = layout.get(e.from)!;
            const b = layout.get(e.to)!;
            const dim = active && !(related.has(e.from) && related.has(e.to));
            const lit = active && related.has(e.from) && related.has(e.to);
            const mx = (a.x + b.x) / 2;
            return (
              <path
                key={`${e.from}-${e.to}`}
                d={`M ${a.x + 6} ${a.y} C ${mx} ${a.y}, ${mx} ${b.y}, ${b.x - 6} ${b.y}`}
                fill="none"
                stroke={DOMAIN_META[e.domain].color}
                strokeWidth={lit ? 1.6 : 1}
                strokeOpacity={dim ? 0.07 : lit ? 0.75 : 0.28}
                style={{ transition: "stroke-opacity .25s ease" }}
              />
            );
          })}

          {/* 节点 */}
          {genres.map((g) => {
            const pos = layout.get(g.id)!;
            const dim = active !== null && !related.has(g.id);
            const isSelected = selected === g.id;
            return (
              <g
                key={g.id}
                transform={`translate(${pos.x},${pos.y})`}
                onMouseEnter={() => setActive(g.id)}
                onMouseLeave={() => setActive(null)}
                onClick={() => setSelected(g.id)}
                style={{ cursor: "pointer", opacity: dim ? 0.28 : 1, transition: "opacity .25s ease" }}
              >
                <circle
                  r={isSelected ? 8 : 5.2}
                  fill={isSelected ? "#191309" : "#fffcf5"}
                  stroke={DOMAIN_META[g.domain].color}
                  strokeWidth={isSelected ? 2 : 1.6}
                />
                {isSelected ? (
                  <circle r={13} fill="none" stroke="#191309" strokeWidth={0.8} strokeOpacity={0.5} />
                ) : null}
                <text
                  x={12}
                  y={4}
                  fontFamily="var(--font-sans)"
                  fontSize={12}
                  fill={isSelected ? "#191309" : "#4d453a"}
                  style={{ fontWeight: isSelected ? 600 : 400 }}
                >
                  {g.name}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* 图例 */}
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
        {(["classical", "jazz", "pop", "innovation"] as const).map((d) => (
          <span key={d} className="flex items-center gap-1.5 text-[10.5px] text-muted">
            <span
              className="inline-block h-[7px] w-[7px] rounded-full border"
              style={{ borderColor: DOMAIN_META[d].color, backgroundColor: "#fffcf5" }}
            />
            {DOMAIN_META[d].name}
          </span>
        ))}
        <span className="ml-auto text-[10.5px] text-muted">
          悬停查看父级 / 子级 · 点击节点查看条目
        </span>
      </div>

      {/* 详情 */}
      {detail ? (
        <div className="mt-6 border border-ink bg-surface p-6 md:p-7">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div className="flex items-baseline gap-3">
              <h3 className="display text-[24px]">{detail.name}</h3>
              <span className="eyebrow text-[9.5px] text-muted">{detail.en}</span>
            </div>
            <span
              className="eyebrow text-[9.5px]"
              style={{ color: DOMAIN_META[detail.domain].color }}
            >
              {DOMAIN_META[detail.domain].name} · {eras[detail.era].range}
            </span>
          </div>
          <p className="mt-3 max-w-[80ch] text-[14px] leading-[1.85] text-ink-soft">
            {detail.desc}
          </p>
          <div className="mt-5 grid gap-4 border-t border-line pt-4 md:grid-cols-3">
            <div>
              <div className="eyebrow text-muted">听觉签名</div>
              <div className="mt-1 text-[12.5px] text-ink-soft">{detail.signature}</div>
            </div>
            <div>
              <div className="eyebrow text-muted">源自</div>
              <div className="mt-1 text-[12.5px] text-ink-soft">
                {detail.parents.length
                  ? detail.parents.map((p) => getGenre(p)?.name ?? p).join(" · ")
                  : "无直接父级（独立起源）"}
              </div>
            </div>
            <div>
              <div className="eyebrow text-muted">影响</div>
              <div className="mt-1 text-[12.5px] text-ink-soft">
                {childrenOf(detail.id).length
                  ? childrenOf(detail.id).map((c) => c.name).join(" · ")
                  : "暂无后继节点收录"}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
