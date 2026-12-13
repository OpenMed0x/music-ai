/**
 * 本地模型接入层：默认走 Ollama 的原生 /api/chat。
 * 不依赖任何云端服务；推理服务不在线时上层会降级为检索式作答。
 */
export const LLM_BASE = (process.env.LOCAL_LLM_BASE || "http://127.0.0.1:11434").replace(/\/$/, "");
export const LLM_MODEL = process.env.LOCAL_LLM_MODEL || "qwen3.5:latest";
export const LLM_PROVIDER = process.env.LOCAL_LLM_PROVIDER === "openai" ? "openai" : "ollama";
export const LLM_TIMEOUT_MS = Number(process.env.LOCAL_LLM_TIMEOUT_MS || 180_000);
/** qwen3.5 是思考型模型：默认关闭思考链，否则单次作答要多花一到两分钟 */
export const LLM_THINK = process.env.LOCAL_LLM_THINK === "1";
export const LLM_MAX_TOKENS = Number(process.env.LOCAL_LLM_MAX_TOKENS || 900);

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export class LlmUnavailable extends Error {
  constructor(message: string) {
    super(message);
    this.name = "LlmUnavailable";
  }
}

export interface LlmStatus {
  available: boolean;
  model: string;
  base: string;
  provider: "ollama" | "openai";
  models: string[];
  reason?: string;
}

let statusCache: { at: number; value: LlmStatus } | null = null;

/** 探测推理服务与模型是否就绪（缓存 20 秒，避免每次对话都探活） */
export async function llmStatus(force = false): Promise<LlmStatus> {
  if (!force && statusCache && Date.now() - statusCache.at < 20_000) return statusCache.value;

  const base: Pick<LlmStatus, "model" | "base" | "provider"> = {
    model: LLM_MODEL,
    base: LLM_BASE,
    provider: LLM_PROVIDER,
  };
  try {
    if (LLM_PROVIDER === "ollama") {
      const res = await fetch(`${LLM_BASE}/api/tags`, {
        signal: AbortSignal.timeout(2500),
        cache: "no-store",
      });
      if (!res.ok) throw new Error(`status ${res.status}`);
      const data = (await res.json()) as { models?: Array<{ name?: string; model?: string }> };
      const models = (data.models ?? []).map((m) => m.name ?? m.model ?? "").filter(Boolean);
      const has = models.some((m) => m === LLM_MODEL || m.startsWith(LLM_MODEL.split(":")[0]));
      const value: LlmStatus = {
        ...base,
        available: has,
        models,
        reason: has ? undefined : `推理服务在线，但未找到模型 ${LLM_MODEL}`,
      };
      statusCache = { at: Date.now(), value };
      return value;
    }

    const res = await fetch(`${LLM_BASE}/v1/models`, { signal: AbortSignal.timeout(2500) });
    if (!res.ok) throw new Error(`status ${res.status}`);
    const data = (await res.json()) as { data?: Array<{ id?: string }> };
    const models = (data.data ?? []).map((m) => m.id ?? "").filter(Boolean);
    const value: LlmStatus = {
      ...base,
      available: models.includes(LLM_MODEL),
      models,
      reason: models.includes(LLM_MODEL) ? undefined : `服务在线，但未找到模型 ${LLM_MODEL}`,
    };
    statusCache = { at: Date.now(), value };
    return value;
  } catch (err) {
    const value: LlmStatus = {
      ...base,
      available: false,
      models: [],
      reason: `本地推理服务未就绪：${err instanceof Error ? err.message : "连接失败"}`,
    };
    statusCache = { at: Date.now(), value };
    return value;
  }
}

async function postChat(messages: ChatMessage[], opts: { json?: boolean; stream: boolean }) {
  if (LLM_PROVIDER === "openai") {
    return fetch(`${LLM_BASE}/v1/chat/completions`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        model: LLM_MODEL,
        messages,
        stream: opts.stream,
        temperature: 0.3,
        max_tokens: LLM_MAX_TOKENS,
        ...(opts.json ? { response_format: { type: "json_object" } } : {}),
      }),
      signal: AbortSignal.timeout(LLM_TIMEOUT_MS),
    });
  }

  return fetch(`${LLM_BASE}/api/chat`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      model: LLM_MODEL,
      messages,
      stream: opts.stream,
      think: LLM_THINK,
      ...(opts.json ? { format: "json" } : {}),
      options: { temperature: 0.3, num_ctx: 8192, num_predict: LLM_MAX_TOKENS },
    }),
    signal: AbortSignal.timeout(LLM_TIMEOUT_MS),
  });
}

/** 流式对话：逐段回调；返回完整文本 */
export async function streamChat(
  messages: ChatMessage[],
  onDelta: (text: string) => void,
): Promise<string> {
  const status = await llmStatus();
  if (!status.available) throw new LlmUnavailable(status.reason ?? "本地模型不可用");

  let res: Response;
  try {
    res = await postChat(messages, { stream: true });
  } catch (err) {
    throw new LlmUnavailable(err instanceof Error ? err.message : "连接本地模型失败");
  }
  if (!res.ok || !res.body) {
    const text = await res.text().catch(() => "");
    throw new LlmUnavailable(`本地模型返回 ${res.status} ${text.slice(0, 120)}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let full = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    if (LLM_PROVIDER === "openai") {
      // SSE: data: {...}\n\n
      const parts = buffer.split("\n\n");
      buffer = parts.pop() ?? "";
      for (const part of parts) {
        for (const line of part.split("\n")) {
          const trimmed = line.trim();
          if (!trimmed.startsWith("data:")) continue;
          const raw = trimmed.slice(5).trim();
          if (!raw || raw === "[DONE]") continue;
          try {
            const obj = JSON.parse(raw) as { choices?: Array<{ delta?: { content?: string } }> };
            const piece = obj.choices?.[0]?.delta?.content;
            if (piece) {
              full += piece;
              onDelta(piece);
            }
          } catch {
            /* 忽略半包 */
          }
        }
      }
    } else {
      // Ollama NDJSON
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        if (!line.trim()) continue;
        try {
          const obj = JSON.parse(line) as { message?: { content?: string }; done?: boolean };
          const piece = obj.message?.content;
          if (piece) {
            full += piece;
            onDelta(piece);
          }
        } catch {
          /* 忽略半包 */
        }
      }
    }
  }

  // 处理残留
  const tail = buffer.trim();
  if (tail && LLM_PROVIDER === "ollama") {
    try {
      const obj = JSON.parse(tail) as { message?: { content?: string } };
      if (obj.message?.content) {
        full += obj.message.content;
        onDelta(obj.message.content);
      }
    } catch {
      /* ignore */
    }
  }

  return full.trim();
}

/** 一次性对话（用于 RSI 自评这类要求结构化输出的调用） */
export async function chatOnce(messages: ChatMessage[], opts: { json?: boolean } = {}): Promise<string> {
  const status = await llmStatus();
  if (!status.available) throw new LlmUnavailable(status.reason ?? "本地模型不可用");

  const res = await postChat(messages, { json: opts.json, stream: false });
  if (!res.ok) throw new LlmUnavailable(`本地模型返回 ${res.status}`);

  if (LLM_PROVIDER === "openai") {
    const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
    return (data.choices?.[0]?.message?.content ?? "").trim();
  }
  const data = (await res.json()) as { message?: { content?: string } };
  return (data.message?.content ?? "").trim();
}
