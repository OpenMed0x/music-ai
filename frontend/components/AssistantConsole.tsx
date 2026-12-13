"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, Fragment, type ReactNode } from "react";
import type { Source } from "@/lib/rag";
import type { Critique } from "@/lib/answer";
import type { SessionCard } from "@/lib/assistant-store";
import type { AgendaEntry } from "@/content/agenda-seed";
import { relTime } from "@/lib/time";

type Phase = "retrieving" | "streaming" | "critiquing" | "done" | "error";

interface Turn {
  id: string;
  question: string;
  answer: string;
  sources: Source[];
  phase: Phase;
  mode?: "llm" | "retrieval";
  model?: string;
  reason?: string;
  error?: string;
  critique?: Critique | null;
  critiqueMode?: "llm" | "heuristic";
  at?: string;
  /** 从会话存档恢复的轮次，不再触发新的自评请求 */
  restored?: boolean;
}

export interface AssistantStatus {
  available: boolean;
  model: string;
  provider: string;
  reason: string | null;
}

interface Props {
  initialAgenda: AgendaEntry[];
  initialStatus: AssistantStatus;
  suggestions: string[];
  stats: { total: number; open: number; rsi: number; avgCoverage: number };
}

const uid = () => Math.random().toString(36).slice(2, 9);

function inlineAnswer(text: string, sources: Source[], keyPrefix: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\[\d+\])/g);
  return parts.map((part, i) => {
    const key = `${keyPrefix}-${i}`;
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={key}>{part.slice(2, -2)}</strong>;
    }
    if (/^\[\d+\]$/.test(part)) {
      const n = Number(part.slice(1, -1));
      const src = sources.find((s) => s.n === n);
      if (!src) return <Fragment key={key}>{part}</Fragment>;
      return (
        <Link
          key={key}
          href={src.href}
          title={`${src.title}${src.locus ? ` · ${src.locus}` : ""}`}
          className="mx-0.5 inline-block align-super text-[10px] leading-none text-accent-ink underline decoration-line-strong underline-offset-2 hover:decoration-ink"
        >
          {n}
        </Link>
      );
    }
    return <Fragment key={key}>{part}</Fragment>;
  });
}

function AnswerBody({ text, sources }: { text: string; sources: Source[] }) {
  const blocks = text.split(/\n{2,}/).filter((b) => b.trim());
  return (
    <div className="space-y-3 text-[15px] leading-[1.9] text-ink-soft">
      {blocks.map((block, bi) => {
        const lines = block.split("\n");
        const isList = lines.every((l) => /^\s*([·•\-]|\d+\.)\s+/.test(l)) && lines.length > 0;
        if (isList) {
          return (
            <ul key={bi} className="space-y-1.5 pl-1">
              {lines.map((l, li) => (
                <li key={li} className="flex gap-2">
                  <span className="mt-[2px] shrink-0 text-muted">·</span>
                  <span className="min-w-0">{inlineAnswer(l.replace(/^\s*([·•\-]|\d+\.)\s+/, ""), sources, `${bi}-${li}`)}</span>
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={bi} className="whitespace-pre-line">
            {inlineAnswer(block, sources, `b${bi}`)}
          </p>
        );
      })}
    </div>
  );
}

function CoverageBar({ value }: { value: number }) {
  return (
    <div className="mt-1.5 h-[3px] w-full bg-line">
      <div
        className="h-full"
        style={{
          width: `${Math.max(4, Math.min(100, value))}%`,
          backgroundColor:
            value >= 75 ? "var(--accent-innovation)" : value >= 50 ? "var(--accent-jazz)" : "var(--accent-pop)",
        }}
      />
    </div>
  );
}

export function AssistantConsole({ initialAgenda, initialStatus, suggestions, stats }: Props) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<AssistantStatus>(initialStatus);
  const [agenda, setAgenda] = useState<AgendaEntry[]>(initialAgenda);
  const [agendaStats, setAgendaStats] = useState(stats);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [sessions, setSessions] = useState<SessionCard[]>([]);
  const [archiveBusy, setArchiveBusy] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  /** 流式回调里读 state 会拿到旧值，会话 id 额外用 ref 持有 */
  const sessionRef = useRef<string | null>(null);

  const refreshSessions = useCallback(async () => {
    try {
      const res = await fetch("/api/assistant/sessions?limit=8", { cache: "no-store" });
      const data = (await res.json()) as { sessions?: SessionCard[] };
      setSessions(data.sessions ?? []);
    } catch {
      /* 存档列表失败不影响提问 */
    }
  }, []);

  useEffect(() => {
    void refreshSessions();
  }, [refreshSessions]);

  const openSession = async (id: string) => {
    if (archiveBusy) return;
    setArchiveBusy(id);
    try {
      const res = await fetch(`/api/assistant/sessions/${id}`, { cache: "no-store" });
      const data = (await res.json()) as {
        session?: {
          id: string;
          turns: Array<{
            id: string;
            question: string;
            answer: string;
            sources: Source[];
            mode: "llm" | "retrieval";
            model?: string;
            critique?: Critique;
            at: string;
          }>;
        };
      };
      if (!res.ok || !data.session) return;
      setTurns(
        data.session.turns.map((t) => ({
          id: t.id,
          question: t.question,
          answer: t.answer,
          sources: t.sources ?? [],
          phase: "done" as Phase,
          mode: t.mode,
          model: t.model,
          critique: t.critique ?? null,
          critiqueMode: t.critique ? ("llm" as const) : undefined,
          at: t.at,
          restored: true,
        })),
      );
      setSessionId(data.session.id);
      sessionRef.current = data.session.id;
      setBusy(false);
      requestAnimationFrame(() =>
        endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }),
      );
    } catch {
      /* ignore */
    } finally {
      setArchiveBusy(null);
    }
  };

  const deleteSession = async (id: string) => {
    try {
      await fetch(`/api/assistant/sessions/${id}`, { method: "DELETE" });
      if (sessionRef.current === id) {
        setSessionId(null);
        sessionRef.current = null;
        setTurns([]);
      }
      await refreshSessions();
    } catch {
      /* ignore */
    }
  };

  const startNewSession = () => {
    setSessionId(null);
    sessionRef.current = null;
    setTurns([]);
  };

  const refreshAgenda = useCallback(async () => {
    try {
      const res = await fetch("/api/agenda?limit=12", { cache: "no-store" });
      const data = (await res.json()) as { entries: AgendaEntry[]; stats: typeof stats };
      setAgenda(data.entries);
      setAgendaStats(data.stats);
    } catch {
      /* 侧栏刷新失败不阻断主流程 */
    }
  }, []);

  useEffect(() => {
    let alive = true;
    fetch("/api/assistant/status", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: AssistantStatus) => {
        if (alive) setStatus(d);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  const patchTurn = (id: string, patch: Partial<Turn>) =>
    setTurns((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));

  const submit = async (raw?: string) => {
    const question = (raw ?? input).trim();
    if (!question || busy) return;
    setInput("");
    setBusy(true);

    const id = uid();
    setTurns((prev) => [
      ...prev,
      { id, question, answer: "", sources: [], phase: "retrieving" },
    ]);
    requestAnimationFrame(() => endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }));

    const controller = new AbortController();
    abortRef.current = controller;

    const history = turns
      .filter((t) => t.phase === "done" && t.answer)
      .slice(-3)
      .flatMap((t) => [
        { role: "user", content: t.question },
        { role: "assistant", content: t.answer.slice(0, 1500) },
      ]);

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ question, history, sessionId }),
        signal: controller.signal,
      });

      if (!res.ok || !res.body) {
        const msg = await res.json().catch(() => ({ error: "助理暂时不可用" }));
        patchTurn(id, { phase: "error", error: (msg as { error?: string }).error ?? "助理暂时不可用" });
        setBusy(false);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let acc = "";
      let sources: Source[] = [];

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const frames = buffer.split("\n\n");
        buffer = frames.pop() ?? "";

        for (const frame of frames) {
          const line = frame.split("\n").find((l) => l.startsWith("data:"));
          if (!line) continue;
          let evt: {
            type: string;
            sources?: Source[];
            text?: string;
            mode?: "llm" | "retrieval";
            model?: string;
            reason?: string;
            sessionId?: string;
            llm?: { available: boolean; reason: string | null };
          };
          try {
            evt = JSON.parse(line.slice(5).trim());
          } catch {
            continue;
          }

          if (evt.type === "meta") {
            sources = evt.sources ?? [];
            if (evt.sessionId) {
              setSessionId(evt.sessionId);
              sessionRef.current = evt.sessionId;
            }
            const llm = evt.llm;
            if (llm) {
              setStatus((s) => ({
                ...s,
                available: llm.available,
                model: evt.model ?? s.model,
                reason: llm.reason,
              }));
            }
            patchTurn(id, { sources, phase: "streaming" });
          } else if (evt.type === "delta") {
            acc += evt.text ?? "";
            patchTurn(id, { answer: acc, phase: "streaming" });
          } else if (evt.type === "done") {
            patchTurn(id, {
              phase: "done",
              answer: evt.text ?? acc,
              mode: evt.mode,
              model: evt.model,
              reason: evt.reason,
            });
            acc = evt.text ?? acc;
          }
        }
      }

      patchTurn(id, { phase: "critiquing" });
      const cr = await fetch("/api/assistant/critique", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          question,
          answer: acc,
          sourceIds: sources.map((s) => s.n),
          sessionId: sessionRef.current,
        }),
      });
      if (cr.ok) {
        const data = (await cr.json()) as { critique: Critique; mode: "llm" | "heuristic" };
        patchTurn(id, { critique: data.critique, critiqueMode: data.mode, phase: "done" });
        await refreshAgenda();
      } else {
        patchTurn(id, { phase: "done" });
      }
      await refreshSessions();
    } catch (err) {
      if ((err as Error).name === "AbortError") {
        patchTurn(id, { phase: "done", reason: "已中止生成" });
      } else {
        patchTurn(id, { phase: "error", error: "连接中断，请检查本地推理服务是否在线" });
      }
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  };

  const latest = [...turns].reverse().find((t) => t.phase !== "error");
  const latestSources = latest?.sources ?? [];

  const toggleAgenda = async (entry: AgendaEntry) => {
    const next = entry.status === "open" ? "closed" : "open";
    setAgenda((prev) => prev.map((e) => (e.id === entry.id ? { ...e, status: next } : e)));
    try {
      await fetch("/api/agenda", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: entry.id, status: next }),
      });
      await refreshAgenda();
    } catch {
      /* 失败时保持乐观更新，下次刷新会纠正 */
    }
  };

  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
      {/* 对话主体 */}
      <div className="lg:col-span-7 xl:col-span-8">
        <div className="border border-line bg-surface px-5 py-4 md:px-7 md:py-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
            <div className="flex items-center gap-2.5">
              <span
                className="inline-block h-[6px] w-[6px] rounded-full"
                style={{ backgroundColor: status.available ? "var(--accent-innovation)" : "var(--accent-pop)" }}
                aria-hidden
              />
              <span className="eyebrow text-ink-soft">
                {status.available ? "本地推理在线" : "检索模式"}
              </span>
              <span className="numeral text-[10.5px] text-muted">{status.model}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="eyebrow text-muted">
                {status.available ? "Ollama · 本地" : "Qwen 未就绪 · 仅检索证据"}
              </span>
              {turns.length > 0 ? (
                <button
                  onClick={startNewSession}
                  className="border border-line px-2 py-1 text-[11px] text-muted transition-colors hover:border-ink hover:text-ink"
                >
                  新会话
                </button>
              ) : null}
            </div>
          </div>

          {turns.length === 0 ? (
            <div className="py-8">
              <p className="text-[15px] leading-[1.9] text-ink-soft">
                助理只依据本院四个门类的研究档案、文献、谱系与年表作答，每个判断都会标出来源编号。
                答完它会给自己打分，把没答好的地方写进右侧的研究议程。
              </p>
              <div className="mt-6">
                <div className="eyebrow text-muted">可以先问</div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {suggestions.map((s) => (
                    <button
                      key={s}
                      onClick={() => submit(s)}
                      className="border border-line px-3 py-1.5 text-left text-[12.5px] text-ink-soft transition-colors hover:border-ink hover:text-ink"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : null}

          <div className="divide-y divide-line">
            {turns.map((turn) => (
              <article key={turn.id} className="py-6 first:pt-4">
                <div className="flex items-baseline gap-3">
                  <span className="eyebrow shrink-0 text-muted">问</span>
                  <h3 className="display text-[17px] leading-[1.6] md:text-[18.5px]">{turn.question}</h3>
                </div>

                <div className="mt-4 flex items-baseline gap-3">
                  <span className="eyebrow shrink-0 text-muted">答</span>
                  <div className="min-w-0 flex-1">
                    {turn.phase === "retrieving" && !turn.answer ? (
                      <p className="text-[13.5px] text-muted">检索证据中…</p>
                    ) : null}

                    {turn.answer ? <AnswerBody text={turn.answer} sources={turn.sources} /> : null}

                    {turn.phase === "streaming" ? (
                      <span className="ml-1 inline-block h-[13px] w-[2px] animate-pulse bg-ink align-middle" />
                    ) : null}

                    {turn.phase === "error" ? (
                      <p className="text-[13.5px] text-accent-pop">{turn.error}</p>
                    ) : null}

                    {turn.phase === "done" && turn.mode === "retrieval" ? (
                      <p className="mt-3 border-l-2 border-accent-pop pl-3 text-[12.5px] leading-relaxed text-muted">
                        本地模型未响应（{turn.reason}）。这条是检索式作答：只汇总证据，不做生成。
                        启动 <span className="numeral">ollama serve</span> 后重新提问即可切换到完整模式。
                      </p>
                    ) : null}

                    {turn.sources.length ? (
                      <details className="group mt-4 border-t border-line pt-3">
                        <summary className="eyebrow cursor-pointer list-none text-muted transition-colors hover:text-ink">
                          证据 {turn.sources.length} 条
                          <span className="ml-2 inline-block transition-transform group-open:rotate-90">›</span>
                        </summary>
                        <ol className="mt-3 space-y-2">
                          {turn.sources.map((s) => (
                            <li key={s.n} className="flex gap-2.5 text-[12.5px] leading-relaxed">
                              <span className="numeral shrink-0 text-muted">[{s.n}]</span>
                              <div className="min-w-0">
                                <Link href={s.href} className="underline decoration-line-strong underline-offset-2 hover:decoration-ink">
                                  {s.title}
                                </Link>
                                <div className="mt-0.5 text-muted">
                                  {s.domainName} · {s.locus ?? s.kind}
                                </div>
                              </div>
                            </li>
                          ))}
                        </ol>
                      </details>
                    ) : null}

                    {turn.phase === "critiquing" ? (
                      <p className="mt-4 text-[12.5px] text-muted">自评中：对照证据检查覆盖度…</p>
                    ) : null}
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div ref={endRef} />

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void submit();
            }}
            className="mt-2 border-t border-ink pt-4"
          >
            <label htmlFor="ask" className="eyebrow text-muted">
              提问
            </label>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-end sm:gap-3">
              <textarea
                id="ask"
                value={input}
                rows={2}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void submit();
                  }
                }}
                placeholder="例如：为什么说奏鸣曲式是一种听觉契约？"
                className="min-h-[46px] w-full resize-none border-b border-line bg-transparent py-2 text-[14.5px] leading-relaxed text-ink outline-none placeholder:text-muted focus:border-ink"
              />
              {busy ? (
                <button
                  type="button"
                  onClick={() => abortRef.current?.abort()}
                  className="w-full shrink-0 border border-line px-3 py-2 text-[12.5px] text-ink-soft hover:border-ink hover:text-ink sm:w-auto"
                >
                  停止
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!input.trim()}
                  className="w-full shrink-0 border border-ink bg-ink px-4 py-2 text-[12.5px] text-paper transition-opacity disabled:opacity-35 sm:w-auto"
                >
                  提问
                </button>
              )}
            </div>
            <p className="mt-2 text-[11.5px] text-muted">
              Enter 发送 · Shift+Enter 换行 · 回答来自本地 {status.model}，不上传任何内容
            </p>
          </form>
        </div>
      </div>

      {/* 右栏：证据 + RSI + 议程 */}
      <aside className="lg:col-span-5 xl:col-span-4">
        <div className="space-y-8 lg:sticky lg:top-[108px]">
          <section>
            <div className="flex items-end justify-between border-b border-ink pb-2">
              <h2 className="display text-[17px]">会话存档</h2>
              <span className="numeral text-[11px] text-muted">{sessions.length} 条</span>
            </div>
            {sessions.length ? (
              <ul className="divide-y divide-line">
                {sessions.map((s) => (
                  <li key={s.id} className="group flex items-start justify-between gap-2 py-3">
                    <button
                      onClick={() => void openSession(s.id)}
                      disabled={!!archiveBusy}
                      className="min-w-0 flex-1 text-left disabled:opacity-50"
                    >
                      <div
                        className={`text-[12.5px] leading-snug group-hover:underline group-hover:decoration-line-strong group-hover:underline-offset-2 ${
                          s.id === sessionId ? "text-ink" : "text-ink-soft"
                        }`}
                      >
                        {s.title}
                      </div>
                      <div className="eyebrow mt-1 flex flex-wrap items-center gap-2 text-muted">
                        <span>{relTime(s.updatedAt)}</span>
                        <span className="text-line-strong">/</span>
                        <span className="numeral">{s.turns} 轮</span>
                        {s.lastCoverage !== null ? (
                          <>
                            <span className="text-line-strong">/</span>
                            <span className="numeral">覆盖 {s.lastCoverage}</span>
                          </>
                        ) : null}
                        {s.id === sessionId ? (
                          <>
                            <span className="text-line-strong">/</span>
                            <span>当前</span>
                          </>
                        ) : null}
                      </div>
                    </button>
                    <button
                      onClick={() => void deleteSession(s.id)}
                      title="删除这条存档"
                      className="shrink-0 px-1 text-[14px] leading-none text-muted opacity-0 transition-opacity hover:text-accent-pop group-hover:opacity-100"
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="pt-4 text-[12.5px] leading-[1.85] text-muted">
                还没有存档。问过一次之后，这段对话会以「问题 + 答案 + 自评」的形式留在这里，刷新后可以直接接着问。
              </p>
            )}
            <p className="mt-2 text-[11px] leading-relaxed text-muted">
              存档落在本机 <span className="numeral">.data/assistant.json</span>，按浏览器归属，不上传。
            </p>
          </section>

          <section>
            <div className="flex items-end justify-between border-b border-ink pb-2">
              <h2 className="display text-[17px]">本次自评</h2>
              <span className="eyebrow text-muted">
                {latest?.critiqueMode === "llm" ? "模型审稿" : latest?.critique ? "启发式" : "待生成"}
              </span>
            </div>
            {latest?.critique ? (
              <div className="pt-4">
                <div className="flex items-baseline justify-between">
                  <span className="eyebrow text-muted">证据覆盖度</span>
                  <span className="numeral text-[22px] leading-none">{latest.critique.coverage}</span>
                </div>
                <CoverageBar value={latest.critique.coverage} />
                <p className="mt-3 text-[13px] leading-[1.8] text-ink-soft">{latest.critique.verdict}</p>
                {latest.critique.gaps.length ? (
                  <ul className="mt-3 space-y-2.5 border-t border-line pt-3">
                    {latest.critique.gaps.map((g, i) => (
                      <li key={i} className="text-[12.5px] leading-relaxed">
                        <div className="text-ink">{g.title}</div>
                        <div className="mt-0.5 text-muted">{g.why}</div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 border-t border-line pt-3 text-[12.5px] text-muted">
                    没有识别到影响结论的缺口。
                  </p>
                )}
              </div>
            ) : (
              <p className="pt-4 text-[13px] leading-[1.8] text-muted">
                提问后，助理会对照检索到的证据给自己打分。覆盖度低的问题会自动写进研究议程。
              </p>
            )}
          </section>

          <section>
            <div className="flex items-end justify-between border-b border-ink pb-2">
              <h2 className="display text-[17px]">研究议程</h2>
              <span className="numeral text-[11px] text-muted">
                {agendaStats.open} 待办 / {agendaStats.total}
              </span>
            </div>
            <ul className="divide-y divide-line">
              {agenda.slice(0, 6).map((e) => (
                <li key={e.id} className="py-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div
                        title={e.question}
                        className={`text-[13px] leading-snug ${e.status === "closed" ? "text-muted" : "text-ink"}`}
                      >
                        {e.topic ?? e.question}
                      </div>
                      <div className="eyebrow mt-1.5 flex flex-wrap items-center gap-2 text-muted">
                        <span>{e.origin === "rsi" ? "RSI 自动" : "编辑部"}</span>
                        <span className="text-line-strong">/</span>
                        <span className="numeral">覆盖 {e.coverage}</span>
                        {e.hits > 1 ? (
                          <>
                            <span className="text-line-strong">/</span>
                            <span className="numeral">被问 {e.hits} 次</span>
                          </>
                        ) : null}
                        {e.status === "closed" ? (
                          <>
                            <span className="text-line-strong">/</span>
                            <span style={{ color: "var(--accent-innovation)" }}>已补全</span>
                          </>
                        ) : null}
                      </div>
                    </div>
                    <button
                      onClick={() => void toggleAgenda(e)}
                      className="shrink-0 border border-line px-2 py-1 text-[10.5px] text-muted transition-colors hover:border-ink hover:text-ink"
                    >
                      {e.status === "open" ? "归档" : "重开"}
                    </button>
                  </div>
                  {e.gaps[0] ? (
                    <div className="mt-2 text-[12px] leading-relaxed text-muted">
                      {e.gaps[0].title}——{e.gaps[0].why}
                    </div>
                  ) : null}
                </li>
              ))}
              {agenda.length === 0 ? (
                <li className="py-3.5 text-[12.5px] text-muted">暂无条目。</li>
              ) : null}
            </ul>
            <p className="mt-2 text-[11px] leading-relaxed text-muted">
              平均覆盖度 {agendaStats.avgCoverage}，{agendaStats.rsi} 条由自评产生。
            </p>
          </section>

          {latestSources.length ? (
            <section>
              <div className="flex items-end justify-between border-b border-ink pb-2">
                <h2 className="display text-[17px]">证据清单</h2>
                <span className="eyebrow text-muted">按相关度</span>
              </div>
              <ol className="divide-y divide-line">
                {latestSources.slice(0, 4).map((s) => (
                  <li key={s.n} className="py-3">
                    <Link href={s.href} className="group block">
                      <div className="flex gap-2">
                        <span className="numeral shrink-0 text-[11px] text-muted">[{s.n}]</span>
                        <div className="min-w-0">
                          <div className="text-[12.5px] leading-snug text-ink group-hover:underline">
                            {s.title}
                          </div>
                          <div className="mt-1 line-clamp-2 text-[11.5px] leading-relaxed text-muted">
                            {s.excerpt}
                          </div>
                        </div>
                      </div>
                    </Link>
                  </li>
                ))}
              </ol>
            </section>
          ) : null}
        </div>
      </aside>
    </div>
  );
}
