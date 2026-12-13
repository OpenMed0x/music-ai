import { mutate, newId, nowISO, readStore } from "@/lib/store";
import { SEED_AGENDA, type AgendaDB, type AgendaEntry } from "@/content/agenda-seed";
import type { Critique } from "@/lib/answer";
import type { Source } from "@/lib/rag";

export type { AgendaEntry } from "@/content/agenda-seed";

const FILE = "agenda";
const EMPTY: AgendaDB = { entries: [] };

const normalize = (q: string) =>
  q
    .toLowerCase()
    .replace(/[\s，。？！、,.;?!「」“”"'（）()]/g, "")
    .slice(0, 60);

/** 问句的字二元组，用于识别「同一问题的不同问法」 */
function bigrams(text: string): Set<string> {
  const set = new Set<string>();
  for (let i = 0; i < text.length - 1; i += 1) set.add(text.slice(i, i + 2));
  return set;
}

/**
 * 只按精确匹配去重不够：「音乐剧应该归哪一类」与「音乐剧归哪一类」会各占一条，
 * 议程几轮就会被近重复问题塞满。这里用包含关系 + 二元组 Jaccard 兜住这类情况。
 */
function isSameQuestion(a: string, b: string): boolean {
  const na = normalize(a);
  const nb = normalize(b);
  if (!na || !nb) return false;
  if (na === nb) return true;

  const [short, long] = na.length <= nb.length ? [na, nb] : [nb, na];
  if (short.length >= 6 && long.includes(short)) return true;

  const A = bigrams(na);
  const B = bigrams(nb);
  let shared = 0;
  for (const g of A) if (B.has(g)) shared += 1;
  const union = A.size + B.size - shared;
  return union > 0 && shared / union >= 0.62;
}

async function load(): Promise<AgendaDB> {
  const db = await readStore<AgendaDB>(FILE, EMPTY);
  if (db.entries.length) return db;
  await mutate<AgendaDB, void>(FILE, EMPTY, (cur) => ({
    next: cur.entries.length ? cur : { entries: SEED_AGENDA },
    result: undefined,
  }));
  return { entries: SEED_AGENDA };
}

export async function listAgenda(opts: { status?: "open" | "closed"; limit?: number } = {}) {
  const { entries } = await load();
  const filtered = opts.status ? entries.filter((e) => e.status === opts.status) : entries;
  return filtered
    .slice()
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
    .slice(0, opts.limit ?? 12);
}

export async function agendaStats() {
  const { entries } = await load();
  const open = entries.filter((e) => e.status === "open").length;
  const rsi = entries.filter((e) => e.origin === "rsi").length;
  const avg = entries.length
    ? Math.round(entries.reduce((n, e) => n + e.coverage, 0) / entries.length)
    : 0;
  return { total: entries.length, open, rsi, avgCoverage: avg };
}

/**
 * RSI 的写回环节：把一次自评变成议程条目。
 * 同一问题（规范化后）重复出现时累加 hits 并替换为最新自评，而不是刷屏。
 */
export async function recordCritique(
  question: string,
  critique: Critique,
  sources: Source[],
): Promise<AgendaEntry> {
  const entry: AgendaEntry = {
    id: newId("ag"),
    question: question.slice(0, 200),
    coverage: critique.coverage,
    verdict: critique.verdict,
    gaps: critique.gaps.slice(0, 3),
    createdAt: nowISO(),
    status: "open",
    hits: 1,
    origin: "rsi",
    sources: sources.slice(0, 4).map((s) => ({ n: s.n, title: s.title, href: s.href })),
    ...(critique.topic ? { topic: critique.topic } : {}),
  };

  // 零缺口 = 知识库已能支撑这个问题：条目自动结案，不需要人工归档
  const resolved = critique.gaps.length === 0;
  if (resolved) entry.status = "closed";

  return mutate<AgendaDB, AgendaEntry>(FILE, EMPTY, (cur) => {
    // 议题名相同即视为同一问题（字面差异大时字面匹配会漏），否则退回字面相似度
    const idx = cur.entries.findIndex((e) => {
      if (critique.topic && e.topic && normalize(e.topic) === normalize(critique.topic)) return true;
      return isSameQuestion(e.question, question);
    });
    if (idx === -1) return { next: { entries: [entry, ...cur.entries] }, result: entry };

    const prev = cur.entries[idx];
    const merged: AgendaEntry = {
      ...prev,
      coverage: critique.coverage,
      verdict: critique.verdict,
      gaps: resolved ? [] : critique.gaps.slice(0, 3),
      createdAt: entry.createdAt,
      hits: prev.hits + 1,
      // 已解决即结案；仍有缺口则重新打开
      status: resolved ? "closed" : prev.status === "closed" ? "open" : prev.status,
      sources: entry.sources,
      ...(critique.topic ? { topic: critique.topic } : {}),
    };
    const entries = cur.entries.slice();
    entries[idx] = merged;
    return { next: { entries }, result: merged };
  });
}

export async function setAgendaStatus(id: string, status: "open" | "closed") {
  return mutate<AgendaDB, AgendaEntry | null>(FILE, EMPTY, (cur) => {
    const idx = cur.entries.findIndex((e) => e.id === id);
    if (idx === -1) return { next: cur, result: null };
    const entries = cur.entries.slice();
    entries[idx] = { ...entries[idx], status };
    return { next: { entries }, result: entries[idx] };
  });
}
