import { articles } from "@/content/articles";
import { domains } from "@/content/domains";
import { terms } from "@/content/glossary";
import { genres } from "@/content/atlas";
import { timeline } from "@/content/timeline";
import { DOMAIN_META, type DomainSlug } from "@/content/types";
import { labs } from "@/content/labs";
import { slugify } from "@/lib/search";

/**
 * 把全站内容切成可检索的片段（chunk），供 AI 助理做检索增强。
 * 片段粒度即引用粒度：每段都能追回原文位置。
 */
export type ChunkKind = "论文" | "门类" | "流派" | "术语" | "事件" | "实验";

export interface Chunk {
  id: string;
  kind: ChunkKind;
  title: string;
  href: string;
  domain: DomainSlug | "cross";
  text: string;
  /** 原文定位提示，例如「第二节」 */
  locus?: string;
}

export interface ScoredChunk extends Chunk {
  score: number;
  matched: string[];
}

const clean = (s: string) => s.replace(/\*\*/g, "").replace(/\s+/g, " ").trim();

export const chunks: Chunk[] = [
  ...articles.flatMap((a) => {
    const head: Chunk = {
      id: `article:${a.slug}:abstract`,
      kind: "论文",
      title: a.title,
      href: `/research/${a.slug}`,
      domain: a.domain,
      text: clean(`${a.subtitle}｜摘要：${a.abstract}｜关键词：${a.keywords.join("、")}`),
      locus: "摘要",
    };
    const body = a.sections.map((s, i) => ({
      id: `article:${a.slug}:s${i}`,
      kind: "论文" as const,
      title: `${a.title} · ${s.heading}`,
      href: `/research/${a.slug}#s${i + 1}`,
      domain: a.domain,
      text: clean(s.body),
      locus: `第 ${i + 1} 节「${s.heading}」`,
    }));
    return [head, ...body];
  }),
  ...domains.map((d) => ({
    id: `domain:${d.slug}`,
    kind: "门类" as const,
    title: d.name,
    href: `/domains/${d.slug}`,
    domain: d.slug,
    text: clean(
      [
        d.tagline,
        `核心论断：${d.thesis}`,
        `概述：${d.summary}`,
        `分期：${d.periods.map((p) => `${p.name}（${p.range}）${p.desc}`).join("；")}`,
        `关键概念：${d.concepts.map((c) => `${c.name}（${c.en}）${c.desc}`).join("；")}`,
        `听辨路径：${d.listen.map((l) => `${l.title}：${l.steps.map((s) => `${s.work}（${s.why}）`).join("、")}`).join("；")}`,
      ].join("｜"),
    ),
    locus: "门类档案",
  })),
  ...genres.map((g) => ({
    id: `genre:${g.id}`,
    kind: "流派" as const,
    title: `${g.name}（${g.en}）`,
    href: `/atlas#${g.id}`,
    domain: g.domain,
    text: clean(
      `${g.desc}｜听感特征：${g.signature}｜上游：${g.parents.join("、") || "无（源头）"}｜归属：${DOMAIN_META[g.domain].name}`,
    ),
    locus: "谱系节点",
  })),
  ...terms.map((t): Chunk => {
    const domain: DomainSlug | "cross" = t.domain === "general" ? "cross" : t.domain;
    return {
      id: `term:${slugify(t.en)}`,
      kind: "术语",
      title: `${t.term} · ${t.en}`,
      href: `/glossary#${slugify(t.en)}`,
      domain,
      text: clean(`${t.definition}${t.related?.length ? `｜相关：${t.related.join("、")}` : ""}`),
      locus: "词典条目",
    };
  }),
  ...timeline.map((e) => ({
    id: `event:${e.year}:${slugify(e.title).slice(0, 12)}`,
    kind: "事件" as const,
    title: `${e.year} · ${e.title}`,
    href: `/timeline#y${e.year}`,
    domain: e.domain,
    text: clean(`${e.label ? e.label + "｜" : ""}${e.note}`),
    locus: "年表",
  })),
  ...labs.map((l) => ({
    id: `lab:${l.id}`,
    kind: "实验" as const,
    title: `${l.code} · ${l.name}`,
    href: `/lab#${l.id}`,
    domain: "innovation" as const,
    text: clean(
      [
        l.en,
        `状态：${l.status}`,
        `核心论断：${l.thesis}`,
        `概述：${l.summary}`,
        `技术栈：${l.stack.join("、")}`,
        `做通了：${l.built.join("；")}`,
        `当时是占位：${l.stubbed.join("；")}`,
        `结论：${l.lessons.join("；")}`,
      ].join("｜"),
    ),
    locus: `实验站 ${l.code}`,
  })),
];

/** 常见别名与跨语写法，用于补齐检索召回 */
const ALIASES: Record<string, string[]> = {
  爵士: ["jazz", "swing", "bebop", "蓝调", "blues"],
  古典: ["classical", "奏鸣曲", "交响", "赋格"],
  流行: ["pop", "流行歌曲", "榜单", "流媒体"],
  创新: ["experimental", "先锋", "电子", "噪音", "生成"],
  即兴: ["improvisation", "improvised"],
  调性: ["tonality", "tonal", "调式"],
  响度: ["loudness", "lufs", "压缩"],
  奏鸣曲式: ["sonata form", "sonata"],
  十二音: ["twelve-tone", "serialism", "序列"],
  频谱: ["spectral", "谱音乐"],
  留声机: ["phonograph", "录音", "唱片"],
  实验: ["lab", "实验站", "创新音乐 lab"],
  制作: ["生成", "生成式", "渲染", "编曲"],
};

const STOP = new Set([
  "什么", "怎么", "为什么", "如何", "哪些", "哪个", "是否", "可以", "一下", "请问", "帮我",
  "解释", "讲讲", "介绍", "告诉", "关于", "以及", "还有", "这个", "那个", "它们", "我们",
  "the", "a", "an", "of", "is", "are", "and", "to", "in", "what", "how", "why", "does",
]);

/** 中英混合分词：拉丁词 + 中文二元组 */
export function tokenize(q: string): string[] {
  const lower = q.toLowerCase();
  const out = new Set<string>();

  for (const w of lower.match(/[a-z][a-z'\-]{1,}/g) ?? []) {
    if (!STOP.has(w) && w.length >= 2) out.add(w);
  }

  const cjkRuns = lower.match(/[\u4e00-\u9fa5]+/g) ?? [];
  for (const run of cjkRuns) {
    if (run.length === 1) out.add(run);
    for (let i = 0; i < run.length - 1; i++) out.add(run.slice(i, i + 2));
    // 三字以上再补一个粗粒度词，提升专名召回
    if (run.length >= 3) {
      for (let i = 0; i < run.length - 2; i++) out.add(run.slice(i, i + 3));
    }
  }

  // 别名扩展
  for (const [key, alts] of Object.entries(ALIASES)) {
    if (lower.includes(key)) alts.forEach((a) => out.add(a.toLowerCase()));
    for (const a of alts) {
      if (lower.includes(a.toLowerCase())) out.add(key);
    }
  }

  for (const s of STOP) out.delete(s);
  return [...out];
}

export function retrieve(query: string, limit = 6): ScoredChunk[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const toks = tokenize(query);
  if (!toks.length) return [];

  const scored: ScoredChunk[] = [];
  for (const c of chunks) {
    const title = c.title.toLowerCase();
    const text = c.text.toLowerCase();
    let score = 0;
    const matched: string[] = [];

    for (const t of toks) {
      const inTitle = title.includes(t);
      const inText = text.includes(t);
      if (!inTitle && !inText) continue;
      const weight = t.length >= 3 ? 2.2 : t.length === 2 ? 1.4 : 0.8;
      score += (inTitle ? 3.2 : 0) + (inText ? 1 : 0) + weight;
      if (matched.length < 6) matched.push(t);
    }

    // 整句命中（问句里的连续短语）额外加权
    if (q.length >= 2 && text.includes(q)) score += 4;
    // 门类词与片段门类一致时轻推一把
    if (c.domain !== "cross" && q.includes(DOMAIN_META[c.domain].short)) score += 1.5;

    if (score > 0) scored.push({ ...c, score: score / Math.sqrt(1 + c.text.length / 400), matched });
  }

  return scored.sort((a, b) => b.score - a.score).slice(0, limit);
}

export interface Source {
  n: number;
  title: string;
  href: string;
  kind: ChunkKind;
  domain: DomainSlug | "cross";
  domainName: string;
  locus?: string;
  excerpt: string;
}

export function toSources(hits: ScoredChunk[]): Source[] {
  return hits.map((h, i) => ({
    n: i + 1,
    title: h.title,
    href: h.href,
    kind: h.kind,
    domain: h.domain,
    domainName: DOMAIN_META[h.domain].name,
    locus: h.locus,
    excerpt: h.text.length > 220 ? h.text.slice(0, 220) + "…" : h.text,
  }));
}

export function buildContext(hits: ScoredChunk[]): string {
  return hits
    .map((h, i) => `[${i + 1}] ${h.title}（${h.kind}·${h.locus ?? ""}）\n${h.text}`)
    .join("\n\n");
}

export const SYSTEM_PROMPT = `你是「回声研究院」的研究助理，服务于一份中文音乐研究智库，覆盖古典、爵士、流行、创新四类音乐。

作答规则：
1. 只依据给出的「证据片段」回答；片段里没有的内容，明确说「本院文献未覆盖」，不要用常识补写具体事实、年份或人名。
2. 每个实质判断后用 [编号] 标注来源，编号必须来自证据片段。可多处标引，如 [1][3]。
3. 用研究口吻写作：先给一句结论，再分点给依据，避免口语化寒暄与感叹。
4. 涉及风格判断时，说明判断依据的是制度、技术还是听感层面。
5. 若问题本身预设了错误前提，先纠正再回答。
6. 结尾用一行「延伸：」列出 1–3 个证据片段里可继续深入的方向，不要编造链接。
7. 不得引入证据片段之外的人名、作品名、年份或数据；确实需要提及时写「文献未涉及」。
8. 篇幅控制在 400 字以内，除非问题要求展开。`;
