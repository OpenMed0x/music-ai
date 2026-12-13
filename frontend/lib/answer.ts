import type { Source } from "@/lib/rag";

const STOP_TOKENS = new Set(["什么", "怎么", "为何", "哪些", "这个问题", "请问"]);

/** 未接模型时的兜底：只做证据汇总，明确标注不生成新结论 */
export function composeRetrievalAnswer(question: string, sources: Source[]): string {
  if (!sources.length) {
    return [
      "本院现有文献没有检索到与该问题直接相关的段落。",
      "",
      "这不是「没有答案」，而是「暂无证据」。可以换个更具体的说法（作品名、年代、术语），或到讨论广场提出，由编辑部决定是否立项。",
    ].join("\n");
  }

  const lead = sources[0];
  const rest = sources.slice(1, 4);
  const lines: string[] = [];

  lines.push(
    `按本院现有文献，与「${question.replace(/[？?]$/, "")}」最相关的证据集中在${lead.kind}《${lead.title.replace(/ · .*/, "")}》[1]。`,
  );
  lines.push("");

  for (const s of rest) {
    const excerpt = s.excerpt
      .replace(/^.*?｜/, "")
      .replace(/\s+/g, " ")
      .slice(0, 150);
    lines.push(`· ${s.title}（${s.locus ?? s.kind}）：${excerpt}…[${s.n}]`);
  }

  lines.push("");
  lines.push(
    `延伸：可顺着 ${sources
      .slice(0, 2)
      .map((s) => `[${s.n}] ${s.href}`)
      .join(" 与 ")} 继续读；若要跨门类对照，可查年表与谱系图中的同名节点。`,
  );
  return lines.join("\n");
}

export interface CritiqueGap {
  title: string;
  why: string;
  source?: string;
}

export interface Critique {
  coverage: number;
  verdict: string;
  gaps: CritiqueGap[];
  /** 议题名（≤10 字）：同一问题的不同问法共用它，作为议程归并键 */
  topic?: string;
}

/** 启发式自评：不依赖模型，用「引用密度 + 证据覆盖 + 未答关键词」判断回答质量 */
export function heuristicCritique(
  question: string,
  answer: string,
  sources: Source[],
): Critique {
  const cited = new Set(
    [...answer.matchAll(/\[(\d+)\]/g)].map((m) => Number(m[1])).filter((n) => n >= 1),
  );
  const usedSources = sources.filter((s) => cited.has(s.n));
  const domains = new Set(usedSources.map((s) => s.domain));
  const kinds = new Set(usedSources.map((s) => s.kind));

  const unanswered = question
    .split(/[，。；？！,.;?!\s]+/)
    .map((x) => x.trim())
    .filter((x) => x.length >= 2 && x.length <= 12 && !STOP_TOKENS.has(x))
    .filter((x) => !answer.includes(x.slice(0, 2)))
    .slice(0, 3);

  const density = answer.length ? (cited.size * 100) / Math.max(1, answer.length / 40) : 0;
  let coverage = 30 + usedSources.length * 9 + domains.size * 6 + kinds.size * 4;
  if (cited.size === 0) coverage = Math.min(coverage, 45);
  if (density < 2) coverage -= 8;
  coverage = Math.max(20, Math.min(96, Math.round(coverage)));

  const gaps: CritiqueGap[] = unanswered.map((term) => ({
    title: `「${term}」缺少直接证据`,
    why: `问题提到的这一点没有在本次召回的 ${sources.length} 条片段里得到正面回答。`,
    source: "需要补充该主题的专门文献或一手材料。",
  }));

  if (usedSources.length < 3) {
    gaps.push({
      title: "单一来源风险",
      why: `结论主要依赖 ${usedSources.length} 条片段，跨门类对照不足。`,
      source: "可补一篇跨门类比较研究，或引入年表/谱系证据。",
    });
  }

  const verdict =
    coverage >= 75
      ? "回答有明确证据支撑，引证密度合格。"
      : coverage >= 55
        ? "回答成立但偏薄：证据集中在单一来源，建议补对照材料。"
        : "回答的证据基础不足，应作为待办问题进入研究议程。";

  return { coverage, verdict, gaps };
}

/** 从模型返回的 JSON 里稳妥取出自评结构 */
export function parseCritique(raw: string): Critique | null {
  const text = raw.trim();
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end <= start) return null;
  try {
    const obj = JSON.parse(text.slice(start, end + 1)) as {
      coverage?: unknown;
      verdict?: unknown;
      gaps?: Array<{ title?: unknown; why?: unknown; source?: unknown }>;
      topic?: unknown;
    };
    const coverage = Number(obj.coverage);
    const gaps = (obj.gaps ?? [])
      .map((g) => ({
        title: String(g.title ?? "").slice(0, 60),
        why: String(g.why ?? "").slice(0, 200),
        source: g.source ? String(g.source).slice(0, 120) : undefined,
      }))
      .filter((g) => g.title.length > 0)
      .slice(0, 3);
    if (!Number.isFinite(coverage)) return null;
    const topic = String(obj.topic ?? "").replace(/\s+/g, "").slice(0, 20);
    return {
      coverage: Math.max(0, Math.min(100, Math.round(coverage))),
      verdict: String(obj.verdict ?? "").slice(0, 200) || "自评未给出结论。",
      gaps,
      ...(topic ? { topic } : {}),
    };
  } catch {
    return null;
  }
}
