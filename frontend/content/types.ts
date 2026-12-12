export type DomainSlug = "classical" | "jazz" | "pop" | "innovation";

export interface Metric {
  label: string;
  value: string;
  note: string;
}

export interface Period {
  name: string;
  range: string;
  desc: string;
}

export interface Concept {
  name: string;
  en: string;
  desc: string;
}

export interface CanonWork {
  title: string;
  creator: string;
  year: string;
  note: string;
}

export interface ListenStep {
  work: string;
  why: string;
}

export interface ListenPath {
  title: string;
  audience: string;
  steps: ListenStep[];
}

export interface Domain {
  slug: DomainSlug;
  name: string;
  en: string;
  tagline: string;
  span: string;
  summary: string;
  thesis: string;
  metrics: Metric[];
  periods: Period[];
  concepts: Concept[];
  canon: CanonWork[];
  listen: ListenPath[];
  questions: string[];
}

export type ArticleKind = "论文" | "札记" | "数据";

export interface ArticleSection {
  heading: string;
  body: string;
}

export interface Article {
  slug: string;
  title: string;
  subtitle: string;
  domain: DomainSlug | "cross";
  kind: ArticleKind;
  date: string;
  reading: number;
  abstract: string;
  keywords: string[];
  sections: ArticleSection[];
  references: string[];
  footnote?: string;
}

export interface Term {
  term: string;
  en: string;
  domain: DomainSlug | "general";
  definition: string;
  related?: string[];
}

export interface TimelineEvent {
  year: number;
  label?: string;
  domain: DomainSlug;
  title: string;
  note: string;
}

export interface Genre {
  id: string;
  name: string;
  en: string;
  domain: DomainSlug;
  era: number;
  parents: string[];
  desc: string;
  signature: string;
}

export const DOMAIN_META: Record<
  DomainSlug | "cross",
  { name: string; color: string; short: string }
> = {
  classical: { name: "古典音乐", color: "var(--accent-classical)", short: "古典" },
  jazz: { name: "爵士音乐", color: "var(--accent-jazz)", short: "爵士" },
  pop: { name: "流行音乐", color: "var(--accent-pop)", short: "流行" },
  innovation: { name: "创新音乐", color: "var(--accent-innovation)", short: "创新" },
  cross: { name: "跨域研究", color: "var(--ink)", short: "跨域" },
};
