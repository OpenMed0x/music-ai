/**
 * 把 frontend/content/*.ts 导出成 MCP 可直接读的 knowledge.json。
 * 依赖 Node 的类型剥离能力（Node ≥ 22.18 默认开启），无需 tsc / 打包。
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { domains } from "../../frontend/content/domains.ts";
import { articles } from "../../frontend/content/articles.ts";
import { genres } from "../../frontend/content/atlas.ts";
import { terms } from "../../frontend/content/glossary.ts";
import { timeline } from "../../frontend/content/timeline.ts";
import { SEED_THREADS } from "../../frontend/content/plaza-seed.ts";
import { SEED_AGENDA } from "../../frontend/content/agenda-seed.ts";

const here = dirname(fileURLToPath(import.meta.url));
const outFile = resolve(here, "../data/knowledge.json");

const DOMAIN_META = {
  classical: { name: "古典音乐", short: "古典" },
  jazz: { name: "爵士音乐", short: "爵士" },
  pop: { name: "流行音乐", short: "流行" },
  innovation: { name: "创新音乐", short: "创新" },
  cross: { name: "跨域研究", short: "跨域" },
};

const clean = (s) => s.replace(/\*\*/g, "").replace(/\s+/g, " ").trim();
const slugify = (s) =>
  s.toLowerCase().replace(/[^a-z0-9\u4e00-\u9fa5]+/g, "-").replace(/^-|-$/g, "");

const chunks = [
  ...articles.flatMap((a) => [
    {
      id: `article:${a.slug}:abstract`,
      kind: "论文",
      title: a.title,
      href: `/research/${a.slug}`,
      domain: a.domain,
      text: clean(`${a.subtitle}｜摘要：${a.abstract}｜关键词：${a.keywords.join("、")}`),
      locus: "摘要",
    },
    ...a.sections.map((s, i) => ({
      id: `article:${a.slug}:s${i}`,
      kind: "论文",
      title: `${a.title} · ${s.heading}`,
      href: `/research/${a.slug}#s${i + 1}`,
      domain: a.domain,
      text: clean(s.body),
      locus: `第 ${i + 1} 节「${s.heading}」`,
    })),
  ]),
  ...domains.map((d) => ({
    id: `domain:${d.slug}`,
    kind: "门类",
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
      ].join("｜"),
    ),
    locus: "门类档案",
  })),
  ...genres.map((g) => ({
    id: `genre:${g.id}`,
    kind: "流派",
    title: `${g.name}（${g.en}）`,
    href: `/atlas#${g.id}`,
    domain: g.domain,
    text: clean(
      `${g.desc}｜听感特征：${g.signature}｜上游：${g.parents.join("、") || "无（源头）"}｜归属：${DOMAIN_META[g.domain].name}`,
    ),
    locus: "谱系节点",
  })),
  ...terms.map((t) => ({
    id: `term:${slugify(t.en)}`,
    kind: "术语",
    title: `${t.term} · ${t.en}`,
    href: `/glossary#${slugify(t.en)}`,
    domain: t.domain === "general" ? "cross" : t.domain,
    text: clean(`${t.definition}${t.related?.length ? `｜相关：${t.related.join("、")}` : ""}`),
    locus: "词典条目",
  })),
  ...timeline.map((e) => ({
    id: `event:${e.year}:${slugify(e.title).slice(0, 12)}`,
    kind: "事件",
    title: `${e.year} · ${e.title}`,
    href: `/timeline#y${e.year}`,
    domain: e.domain,
    text: clean(`${e.label ? e.label + "｜" : ""}${e.note}`),
    locus: "年表",
  })),
];

const payload = {
  generatedAt: new Date().toISOString(),
  site: { name: "回声研究院", en: "ECHO Institute of Music Studies", base: process.env.ECHO_SITE_URL || "http://localhost:3000" },
  counts: {
    domains: domains.length,
    articles: articles.length,
    genres: genres.length,
    terms: terms.length,
    timeline: timeline.length,
    chunks: chunks.length,
  },
  domainMeta: DOMAIN_META,
  domains,
  articles,
  genres,
  terms,
  timeline,
  chunks,
  seed: { plaza: SEED_THREADS, agenda: SEED_AGENDA },
};

mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(outFile, JSON.stringify(payload, null, 2));
console.log(
  `knowledge.json written: ${payload.counts.chunks} chunks, ${payload.counts.articles} articles, ${(JSON.stringify(payload).length / 1024).toFixed(0)} KB`,
);
