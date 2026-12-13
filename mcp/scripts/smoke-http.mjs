#!/usr/bin/env node
/**
 * HTTP 传输冒烟测试：起一个真的 HTTP 服务，走完
 *   401（无 token）→ initialize（拿 session）→ tools/list → tools/call → 关会话
 * 不依赖任何 MCP 客户端库。
 */
import { spawn } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const serverPath = resolve(here, "../server-http.mjs");
const PORT = 8799;
const BASE = `http://127.0.0.1:${PORT}`;
const TOKEN = "smoke-token";
const ACCEPT = "application/json, text/event-stream";

const child = spawn(process.execPath, [serverPath], {
  stdio: ["ignore", "inherit", "inherit"],
  env: {
    ...process.env,
    MCP_HTTP_PORT: String(PORT),
    MCP_HTTP_HOST: "127.0.0.1",
    MCP_HTTP_TOKEN: TOKEN,
  },
});

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitReady() {
  for (let i = 0; i < 60; i += 1) {
    try {
      const res = await fetch(`${BASE}/healthz`);
      if (res.ok) return await res.json();
    } catch {
      /* 还没起来 */
    }
    await sleep(100);
  }
  throw new Error("server did not become ready");
}

/** 响应可能是 JSON，也可能是 SSE（data: {...}），两种都解 */
async function readRpc(res) {
  const type = res.headers.get("content-type") || "";
  const raw = await res.text();
  if (type.includes("text/event-stream")) {
    const frames = raw
      .split("\n\n")
      .map((f) => f.split("\n").find((l) => l.startsWith("data:")))
      .filter(Boolean)
      .map((l) => l.slice(5).trim());
    for (const frame of frames.reverse()) {
      try {
        return JSON.parse(frame);
      } catch {
        /* 跳过非 JSON 帧 */
      }
    }
    return null;
  }
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function rpc(body, { sessionId, token = TOKEN } = {}) {
  const headers = { "content-type": "application/json", accept: ACCEPT };
  if (token) headers.authorization = `Bearer ${token}`;
  if (sessionId) headers["mcp-session-id"] = sessionId;
  const res = await fetch(`${BASE}/mcp`, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
  return { res, payload: await readRpc(res) };
}

const checks = [];
const check = (name, ok, detail = "") => {
  checks.push({ name, ok });
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${detail ? ` — ${detail}` : ""}`);
};

try {
  const health = await waitReady();
  check("healthz", health.ok === true, `auth=${health.auth}`);

  const denied = await fetch(`${BASE}/mcp`, {
    method: "POST",
    headers: { "content-type": "application/json", accept: ACCEPT },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} }),
  });
  check("401 without token", denied.status === 401, `status=${denied.status}`);

  const init = await rpc({
    jsonrpc: "2.0",
    id: 1,
    method: "initialize",
    params: {
      protocolVersion: "2025-06-18",
      capabilities: {},
      clientInfo: { name: "smoke-http", version: "1" },
    },
  });
  const sessionId = init.res.headers.get("mcp-session-id");
  check(
    "initialize",
    init.res.ok && !!sessionId && init.payload?.result?.serverInfo?.name === "echo-institute",
    `server=${init.payload?.result?.serverInfo?.name} session=${sessionId?.slice(0, 8) ?? "none"}`,
  );

  const notified = await fetch(`${BASE}/mcp`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: ACCEPT,
      authorization: `Bearer ${TOKEN}`,
      "mcp-session-id": sessionId,
    },
    body: JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }),
  });
  check("notifications/initialized", notified.status === 202, `status=${notified.status}`);

  const list = await rpc({ jsonrpc: "2.0", id: 2, method: "tools/list" }, { sessionId });
  const tools = list.payload?.result?.tools ?? [];
  check("tools/list", tools.length === 11, `${tools.length} tools`);

  const call = await rpc(
    { jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "echo_stats", arguments: {} } },
    { sessionId },
  );
  const text = call.payload?.result?.content?.[0]?.text ?? "";
  check("tools/call echo_stats", !call.payload?.result?.isError && text.includes("counts"), text.slice(0, 60));

  const search = await rpc(
    {
      jsonrpc: "2.0",
      id: 4,
      method: "tools/call",
      params: { name: "echo_search", arguments: { query: "奏鸣曲式 契约", limit: 2 } },
    },
    { sessionId },
  );
  const hits = search.payload?.result?.content?.[0]?.text ?? "";
  check("tools/call echo_search", hits.includes("hits"), hits.slice(0, 60).replace(/\n/g, " "));

  const stale = await rpc({ jsonrpc: "2.0", id: 5, method: "tools/list" }, { sessionId: "nope" });
  check("unknown session rejected", stale.res.status === 404, `status=${stale.res.status}`);

  const closed = await fetch(`${BASE}/mcp`, {
    method: "DELETE",
    headers: { authorization: `Bearer ${TOKEN}`, "mcp-session-id": sessionId },
  });
  check("DELETE closes session", closed.status === 200 || closed.status === 204, `status=${closed.status}`);
} catch (err) {
  check("smoke run", false, err instanceof Error ? err.message : String(err));
} finally {
  child.kill("SIGTERM");
  await sleep(300);
  const failed = checks.filter((c) => !c.ok);
  console.log(`\n${checks.length - failed.length}/${checks.length} checks passed`);
  process.exit(failed.length ? 1 : 0);
}
