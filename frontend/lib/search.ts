import { articles } from "@/content/articles";
import { domains } from "@/content/domains";
import { terms } from "@/content/glossary";
import { genres } from "@/content/atlas";
import { timeline } from "@/content/timeline";
import { labs } from "@/content/labs";
import { DOMAIN_META } from "@/content/types";

export type HitType = "研究" | "门类" | "流派" | "术语" | "事件" | "实验";

export interface Hit {
  type: HitType;
  title: string;
  sub: string;
  href: string;
  haystack: string;
}

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, "-")
    .replace(/^-|-$/g, "");

export const searchIndex: Hit[] = [
  ...articles.map((a) => ({
    type: "研究" as const,
    title: a.title,
    sub: `${DOMAIN_META[a.domain].name} · ${a.kind} · ${a.reading} 分钟`,
    href: `/research/${a.slug}`,
    haystack: [a.title, a.subtitle, a.abstract, a.keywords.join(" ")]
      .join(" ")
      .toLowerCase(),
  })),
  ...domains.map((d) => ({
    type: "门类" as const,
    title: d.name,
    sub: `${d.en} · ${d.span}`,
    href: `/domains/${d.slug}`,
    haystack: [d.name, d.en, d.tagline, d.summary, d.thesis]
      .join(" ")
      .toLowerCase(),
  })),
  ...genres.map((g) => ({
    type: "流派" as const,
    title: g.name,
    sub: `${g.en} · ${DOMAIN_META[g.domain].name}`,
    href: `/atlas#${g.id}`,
    haystack: [g.name, g.en, g.desc, g.signature].join(" ").toLowerCase(),
  })),
  ...terms.map((t) => ({
    type: "术语" as const,
    title: t.term,
    sub: `${t.en} · ${t.definition.slice(0, 22)}…`,
    href: `/glossary#${slugify(t.en)}`,
    haystack: [t.term, t.en, t.definition].join(" ").toLowerCase(),
  })),
  ...timeline.map((e) => ({
    type: "事件" as const,
    title: `${e.year} · ${e.title}`,
    sub: DOMAIN_META[e.domain].name,
    href: `/timeline#y${e.year}`,
    haystack: [e.title, e.note, String(e.year)].join(" ").toLowerCase(),
  })),
  ...labs.map((l) => ({
    type: "实验" as const,
    title: l.name,
    sub: `创新音乐 Lab · ${l.code} · ${l.status}`,
    href: `/lab#${l.id}`,
    haystack: [l.name, l.en, l.thesis, l.summary, l.stack.join(" "), l.code]
      .join(" ")
      .toLowerCase(),
  })),
];

export function search(query: string, limit = 10): Hit[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const hits = searchIndex.filter((h) => h.haystack.includes(q));
  return hits.sort((a, b) => {
    const at = a.title.toLowerCase().indexOf(q);
    const bt = b.title.toLowerCase().indexOf(q);
    const as = at === -1 ? 999 : at;
    const bs = bt === -1 ? 999 : bt;
    return as - bs;
  }).slice(0, limit);
}
