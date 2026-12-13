import { NextResponse } from "next/server";
import { buildContext, retrieve, SYSTEM_PROMPT, toSources } from "@/lib/rag";
import { composeRetrievalAnswer } from "@/lib/answer";
import { LLM_MODEL, llmStatus, streamChat, type ChatMessage } from "@/lib/llm";
import { rateLimit } from "@/lib/store";
import { mintGuestCookie, readGuestId } from "@/lib/identity";
import { appendTurn, createSession, getSession } from "@/lib/assistant-store";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

interface Body {
  question?: unknown;
  history?: unknown;
  sessionId?: unknown;
}

const encoder = new TextEncoder();

/** 把兜底答案切成小段，模拟流式输出，避免整块砸下来 */
function pieces(text: string): string[] {
  const out: string[] = [];
  for (const line of text.split("\n")) {
    let rest = line;
    while (rest.length > 26) {
      out.push(rest.slice(0, 26));
      rest = rest.slice(26);
    }
    out.push(rest + "\n");
  }
  return out;
}

export async function POST(req: Request) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "请求格式不正确" }, { status: 400 });
  }

  const question = typeof body.question === "string" ? body.question.trim().slice(0, 500) : "";
  if (question.length < 2) return NextResponse.json({ error: "请把问题写完整" }, { status: 400 });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(`ask:${ip}`, 20, 60_000)) {
    return NextResponse.json({ error: "提问过于频繁，稍后再试" }, { status: 429 });
  }

  // 访客身份：流式响应自己挂 Set-Cookie，保证会话能落到同一人名下
  const existing = await readGuestId();
  const minted = existing && /^[a-z0-9]{8,40}$/i.test(existing) ? null : mintGuestCookie();
  const uid = minted ? minted.id : (existing as string);

  // 会话：优先续接传入的会话（校验归属），否则新建一条
  let sessionId: string | null =
    typeof body.sessionId === "string" && body.sessionId ? body.sessionId : null;
  if (sessionId) {
    const owned = await getSession(sessionId, uid);
    if (!owned) sessionId = null;
  }
  if (!sessionId) {
    const created = await createSession(uid, question);
    sessionId = created.id;
  }
  const activeSession = sessionId;

  const hits = retrieve(question, 6);
  const sources = toSources(hits);

  const history: ChatMessage[] = Array.isArray(body.history)
    ? (body.history as Array<{ role?: unknown; content?: unknown }>)
        .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
        .slice(-6)
        .map((m) => ({ role: m.role as "user" | "assistant", content: String(m.content).slice(0, 2000) }))
    : [];

  const messages: ChatMessage[] = [
    { role: "system", content: SYSTEM_PROMPT },
    {
      role: "user",
      content: `证据片段：\n${buildContext(hits) || "（无命中片段）"}\n\n问题：${question}`,
    },
    ...history,
    { role: "user", content: question },
  ];

  const status = await llmStatus();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (obj: unknown) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(obj)}\n\n`));
      };

      send({
        type: "meta",
        sessionId: activeSession,
        sources,
        model: LLM_MODEL,
        llm: { available: status.available, reason: status.reason ?? null },
      });

      try {
        if (!status.available) throw new Error(status.reason ?? "本地模型不可用");
        const full = await streamChat(messages, (text) => send({ type: "delta", text }));
        if (!full) throw new Error("模型返回为空");
        await appendTurn(activeSession, uid, {
          question,
          answer: full,
          sources,
          mode: "llm",
          model: LLM_MODEL,
        });
        send({ type: "done", sessionId: activeSession, mode: "llm", text: full, model: LLM_MODEL });
      } catch (err) {
        const fallback = composeRetrievalAnswer(question, sources);
        for (const piece of pieces(fallback)) {
          send({ type: "delta", text: piece });
        }
        await appendTurn(activeSession, uid, {
          question,
          answer: fallback,
          sources,
          mode: "retrieval",
          model: "retrieval",
        });
        send({
          type: "done",
          sessionId: activeSession,
          mode: "retrieval",
          text: fallback,
          reason: err instanceof Error ? err.message : "本地模型不可用",
        });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "content-type": "text/event-stream; charset=utf-8",
      "cache-control": "no-cache, no-transform",
      connection: "keep-alive",
      "x-accel-buffering": "no",
      ...(minted ? { "set-cookie": minted.header } : {}),
    },
  });
}
