import { readFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
export const ROOT = resolve(here, "../..");
const KB_PATH = resolve(here, "../data/knowledge.json");

export const KB = JSON.parse(readFileSync(KB_PATH, "utf8"));

const ALIASES = {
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
};

const STOP = new Set([
  "什么", "怎么", "为什么", "如何", "哪些", "哪个", "是否", "可以", "一下", "请问", "帮我",
  "解释", "讲讲", "介绍", "告诉", "关于", "以及", "还有", "这个", "那个", "它们", "我们",
  "the", "a", "an", "of", "is", "are", "and", "to", "in", "what", "how", "why", "does",
]);

export function tokenize(query) {
  const lower = query.toLowerCase();
  const out = new Set();

  for (const w of lower.match(/[a-z][a-z'\-]{1,}/g) ?? []) {
    if (!STOP.has(w) && w.length >= 2) out.add(w);
  }

  for (const run of lower.match(/[\u4e00-\u9fa5]+/g) ?? []) {
    if (run.length === 1) out.add(run);
    for (let i = 0; i < run.length - 1; i++) out.add(run.slice(i, i + 2));
    if (run.length >= 3) {
      for (let i = 0; i < run.length - 2; i++) out.add(run.slice(i, i + 3));
    }
  }

  for (const [key, alts] of Object.entries(ALIASES)) {
    if (lower.includes(key)) alts.forEach((a) => out.add(a.toLowerCase()));
    for (const a of alts) if (lower.includes(a.toLowerCase())) out.add(key);
  }

  for (const s of STOP) out.delete(s);
  return [...out];
}

export function search(query, limit = 6) {
  const q = (query ?? "").trim().toLowerCase();
  if (!q) return [];
  const toks = tokenize(query);
  if (!toks.length) return [];

  const scored = [];
  for (const c of KB.chunks) {
    const title = c.title.toLowerCase();
    const text = c.text.toLowerCase();
    let score = 0;
    const matched = [];

    for (const t of toks) {
      const inTitle = title.includes(t);
      const inText = text.includes(t);
      if (!inTitle && !inText) continue;
      const weight = t.length >= 3 ? 2.2 : t.length === 2 ? 1.4 : 0.8;
      score += (inTitle ? 3.2 : 0) + (inText ? 1 : 0) + weight;
      if (matched.length < 6) matched.push(t);
    }

    if (q.length >= 2 && text.includes(q)) score += 4;
    if (c.domain !== "cross" && q.includes(KB.domainMeta[c.domain]?.short ?? "")) score += 1.5;

    if (score > 0) {
      scored.push({
        id: c.id,
        kind: c.kind,
        title: c.title,
        domain: c.domain,
        domainName: KB.domainMeta[c.domain]?.name ?? "",
        locus: c.locus,
        href: KB.site.base + c.href,
        excerpt: c.text.length > 240 ? c.text.slice(0, 240) + "…" : c.text,
        score: Number((score / Math.sqrt(1 + c.text.length / 400)).toFixed(2)),
      });
    }
  }

  return scored.sort((a, b) => b.score - a.score).slice(0, limit);
}

export const findArticle = (slugOrTitle) => {
  const key = (slugOrTitle ?? "").trim().toLowerCase();
  return (
    KB.articles.find((a) => a.slug.toLowerCase() === key) ??
    KB.articles.find((a) => a.title.toLowerCase() === key) ??
    KB.articles.find((a) => a.title.toLowerCase().includes(key) && key.length >= 2) ??
    null
  );
};

export const findDomain = (slugOrName) => {
  const key = (slugOrName ?? "").trim().toLowerCase();
  return (
    KB.domains.find((d) => d.slug === key) ??
    KB.domains.find((d) => d.name === slugOrName) ??
    KB.domains.find((d) => d.en.toLowerCase() === key) ??
    null
  );
};

export const findGenre = (nameOrId) => {
  const key = (nameOrId ?? "").trim().toLowerCase();
  return (
    KB.genres.find((g) => g.id.toLowerCase() === key) ??
    KB.genres.find((g) => g.name.toLowerCase() === key) ??
    KB.genres.find((g) => g.en.toLowerCase() === key) ??
    KB.genres.find((g) => g.name.includes(nameOrId) || g.en.toLowerCase().includes(key)) ??
    null
  );
};

export function lineage(genre) {
  const byName = (n) => KB.genres.find((g) => g.name === n || g.id === n || g.en === n);
  const parents = genre.parents.map((p) => {
    const g = byName(p);
    return { name: p, era: g?.era ?? null, domain: g?.domain ?? null, href: g ? KB.site.base + "/atlas#" + g.id : null };
  });
  const children = KB.genres
    .filter((g) => g.parents.some((p) => p === genre.name || p === genre.id || p === genre.en))
    .map((g) => ({ name: g.name, era: g.era, domain: g.domain, href: KB.site.base + "/atlas#" + g.id }));
  return { parents, children };
}

export function queryTimeline({ from, to, domain, limit = 40 } = {}) {
  return KB.timeline
    .filter((e) => (from ? e.year >= from : true))
    .filter((e) => (to ? e.year <= to : true))
    .filter((e) => (domain ? e.domain === domain : true))
    .sort((a, b) => a.year - b.year)
    .slice(0, limit)
    .map((e) => ({ ...e, domainName: KB.domainMeta[e.domain]?.name ?? "", href: `${KB.site.base}/timeline#y${e.year}` }));
}

export function glossary(term) {
  if (!term) return KB.terms.map((t) => ({ ...t, href: `${KB.site.base}/glossary#${t.en.toLowerCase().replace(/[^a-z0-9]+/g, "-")}` }));
  const key = term.trim().toLowerCase();
  const exact =
    KB.terms.find((t) => t.term === term.trim() || t.en.toLowerCase() === key) ??
    KB.terms.find((t) => t.term.includes(term.trim()) || t.en.toLowerCase().includes(key));
  if (!exact) return [];
  return [exact].map((t) => ({ ...t, href: `${KB.site.base}/glossary#${t.en.toLowerCase().replace(/[^a-z0-9]+/g, "-")}` }));
}

const readLocal = (file, fallback) => {
  const p = resolve(ROOT, "frontend/.data", file);
  if (!existsSync(p)) return fallback;
  try {
    return JSON.parse(readFileSync(p, "utf8"));
  } catch {
    return fallback;
  }
};

export function plaza({ domain, limit = 10, sort = "new" } = {}) {
  const db = readLocal("plaza.json", { threads: KB.seed?.plaza ?? [] });
  let threads = db.threads ?? [];
  if (domain) threads = threads.filter((t) => t.domain === domain);
  threads =
    sort === "hot"
      ? threads.slice().sort((a, b) => b.likes.length * 2 + b.replies.length * 3 - (a.likes.length * 2 + a.replies.length * 3))
      : threads.slice().sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  return threads.slice(0, limit).map((t) => ({
    id: t.id,
    title: t.title,
    domain: t.domain,
    domainName: KB.domainMeta[t.domain]?.name ?? "",
    author: t.author?.name ?? "",
    createdAt: t.createdAt,
    replies: t.replies.length,
    likes: t.likes.length,
    excerpt: t.body.replace(/\s+/g, " ").slice(0, 200),
    href: `${KB.site.base}/plaza/${t.id}`,
  }));
}

export function agenda({ status, limit = 12 } = {}) {
  const db = readLocal("agenda.json", { entries: KB.seed?.agenda ?? [] });
  const entries = (db.entries ?? []).filter((e) => (status ? e.status === status : true));
  return entries
    .slice()
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
    .slice(0, limit)
    .map((e) => ({
      id: e.id,
      question: e.question,
      coverage: e.coverage,
      verdict: e.verdict,
      gaps: e.gaps,
      status: e.status,
      hits: e.hits,
      origin: e.origin,
      createdAt: e.createdAt,
    }));
}

export const SYSTEM_PROMPT = `你是「回声研究院」的研究助理，服务于一份中文音乐研究智库，覆盖古典、爵士、流行、创新四类音乐。

作答规则：
1. 只依据给出的「证据片段」回答；片段里没有的内容，明确说「本院文献未覆盖」，不要用常识补写具体事实、年份或人名。
2. 每个实质判断后用 [编号] 标注来源，编号必须来自证据片段。
3. 用研究口吻写作：先给一句结论，再分点给依据，避免口语化寒暄。
4. 若问题本身预设了错误前提，先纠正再回答。
5. 篇幅控制在 400 字以内，除非问题要求展开。`;
