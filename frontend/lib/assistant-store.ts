import { mutate, newId, nowISO, readStore, sanitizeText } from "@/lib/store";
import type { Source } from "@/lib/rag";
import type { Critique } from "@/lib/answer";

/**
 * 助理会话落库：按访客 cookie 归属，存在 .data/assistant.json。
 * 会话是「多轮提问 + 自评结果」的容器——问题、答案、证据编号、覆盖度都留下，
 * 刷新或隔天再打开还能接着问，也方便回看某次自评为什么记了缺口。
 */
export interface StoredTurn {
  id: string;
  question: string;
  answer: string;
  sources: Source[];
  mode: "llm" | "retrieval";
  model?: string;
  critique?: Critique;
  at: string;
}

export interface AssistantSession {
  id: string;
  guestId: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  turns: StoredTurn[];
}

export interface SessionDB {
  sessions: AssistantSession[];
}

const FILE = "assistant";
const EMPTY: SessionDB = { sessions: [] };
/** 每位访客保留的会话上限：超出后淘汰最旧的，避免本地文件无限膨胀 */
const MAX_SESSIONS = 12;
/** 单会话保留的轮次上限 */
const MAX_TURNS = 20;

export interface SessionCard {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  turns: number;
  lastQuestion: string;
  lastCoverage: number | null;
}

export const sessionTitle = (question: string) => {
  const clean = question.replace(/\s+/g, " ").trim();
  return clean.length > 34 ? `${clean.slice(0, 34)}…` : clean || "未命名提问";
};

export async function createSession(guestId: string, question: string): Promise<AssistantSession> {
  const now = nowISO();
  const session: AssistantSession = {
    id: newId("ss"),
    guestId,
    title: sessionTitle(question),
    createdAt: now,
    updatedAt: now,
    turns: [],
  };

  return mutate<SessionDB, AssistantSession>(FILE, EMPTY, (cur) => {
    const mine = cur.sessions.filter((s) => s.guestId === guestId);
    const others = cur.sessions.filter((s) => s.guestId !== guestId);
    const keep = mine.slice(0, MAX_SESSIONS - 1); // 最新的在前，淘汰更早的
    return { next: { sessions: [session, ...keep, ...others] }, result: session };
  });
}

export async function listSessions(guestId: string, limit = 8): Promise<SessionCard[]> {
  const { sessions } = await readStore<SessionDB>(FILE, EMPTY);
  return sessions
    .filter((s) => s.guestId === guestId)
    .sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt))
    .slice(0, Math.max(1, Math.min(limit, 30)))
    .map((s) => ({
      id: s.id,
      title: s.title,
      createdAt: s.createdAt,
      updatedAt: s.updatedAt,
      turns: s.turns.length,
      lastQuestion: s.turns.at(-1)?.question ?? "",
      lastCoverage: s.turns.at(-1)?.critique?.coverage ?? null,
    }));
}

export async function getSession(id: string, guestId: string): Promise<AssistantSession | null> {
  const { sessions } = await readStore<SessionDB>(FILE, EMPTY);
  const found = sessions.find((s) => s.id === id);
  if (!found || found.guestId !== guestId) return null;
  return found;
}

export async function appendTurn(
  id: string,
  guestId: string,
  input: {
    question: string;
    answer: string;
    sources: Source[];
    mode: "llm" | "retrieval";
    model?: string;
  },
): Promise<StoredTurn | null> {
  const turn: StoredTurn = {
    id: newId("tn"),
    question: sanitizeText(input.question, 500),
    answer: sanitizeText(input.answer, 8000),
    sources: input.sources.slice(0, 8),
    mode: input.mode,
    model: input.model,
    at: nowISO(),
  };

  return mutate<SessionDB, StoredTurn | null>(FILE, EMPTY, (cur) => {
    const idx = cur.sessions.findIndex((s) => s.id === id);
    if (idx === -1 || cur.sessions[idx].guestId !== guestId) return { next: cur, result: null };
    const sessions = cur.sessions.slice();
    const target = sessions[idx];
    const turns = [...target.turns, turn].slice(-MAX_TURNS);
    sessions[idx] = { ...target, turns, updatedAt: turn.at };
    return { next: { sessions }, result: turn };
  });
}

/** 自评结果回填到最近一轮：审稿在回答之后异步发生，所以单独补一次 */
export async function annotateLastTurn(
  id: string,
  guestId: string,
  critique: Critique,
): Promise<boolean> {
  return mutate<SessionDB, boolean>(FILE, EMPTY, (cur) => {
    const idx = cur.sessions.findIndex((s) => s.id === id);
    if (idx === -1 || cur.sessions[idx].guestId !== guestId) return { next: cur, result: false };
    const target = cur.sessions[idx];
    if (!target.turns.length) return { next: cur, result: false };
    const sessions = cur.sessions.slice();
    const turns = target.turns.slice();
    turns[turns.length - 1] = { ...turns[turns.length - 1], critique };
    sessions[idx] = { ...target, turns, updatedAt: nowISO() };
    return { next: { sessions }, result: true };
  });
}

export async function deleteSession(id: string, guestId: string): Promise<boolean> {
  return mutate<SessionDB, boolean>(FILE, EMPTY, (cur) => {
    const target = cur.sessions.find((s) => s.id === id);
    if (!target || target.guestId !== guestId) return { next: cur, result: false };
    return { next: { sessions: cur.sessions.filter((s) => s.id !== id) }, result: true };
  });
}
