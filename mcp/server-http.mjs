#!/usr/bin/env node
/**
 * 回声研究院 MCP 服务（Streamable HTTP）
 *
 * 给需要远程接入的场景用：一次启动，多个客户端连 /mcp。
 * 工具注册与 stdio 版完全共用 lib/tools.mjs，不存在两套清单。
 *
 * 环境变量：
 *   MCP_HTTP_PORT    监听端口，默认 8787
 *   MCP_HTTP_HOST    监听地址，默认 127.0.0.1（非回环地址必须给 token）
 *   MCP_HTTP_PATH    路径，默认 /mcp
 *   MCP_HTTP_TOKEN   Bearer 令牌；给出后所有请求都要带 Authorization
 *   MCP_HTTP_ORIGIN  允许的来源，默认 *（本地部署够用）
 */
import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { createEchoServer } from "./lib/tools.mjs";

const PORT = Number(process.env.MCP_HTTP_PORT || 8787);
const HOST = process.env.MCP_HTTP_HOST || "127.0.0.1";
const PATH = process.env.MCP_HTTP_PATH || "/mcp";
const TOKEN = process.env.MCP_HTTP_TOKEN || "";
const ORIGIN = process.env.MCP_HTTP_ORIGIN || "*";
const BODY_LIMIT = 1024 * 1024;

const LOOPBACK = new Set(["127.0.0.1", "localhost", "::1"]);
if (!LOOPBACK.has(HOST) && !TOKEN) {
  console.error(
    `[echo-mcp-http] 拒绝启动：监听 ${HOST} 会把本机知识库暴露到网络，但 MCP_HTTP_TOKEN 为空。\n` +
      `  要么绑回 127.0.0.1，要么设置 MCP_HTTP_TOKEN 后重试。`,
  );
  process.exit(1);
}

/** sessionId -> transport，进程内状态；重启即失效，符合 MCP 会话语义 */
const sessions = new Map();

const cors = {
  "access-control-allow-origin": ORIGIN,
  "access-control-allow-methods": "GET, POST, DELETE, OPTIONS",
  "access-control-allow-headers": "content-type, authorization, mcp-session-id, mcp-protocol-version, last-event-id",
  "access-control-expose-headers": "mcp-session-id",
  "access-control-max-age": "86400",
};

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    ...cors,
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(body),
  });
  res.end(body);
}

const rpcError = (code, message) => ({ jsonrpc: "2.0", error: { code, message }, id: null });

function unauthorized(res) {
  const body = JSON.stringify(rpcError(-32001, "unauthorized"));
  res.writeHead(401, {
    ...cors,
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(body),
    "www-authenticate": 'Bearer realm="echo-institute-mcp"',
  });
  res.end(body);
}

async function readJson(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > BODY_LIMIT) throw new Error("payload too large");
    chunks.push(chunk);
  }
  if (!chunks.length) return undefined;
  const raw = Buffer.concat(chunks).toString("utf8").trim();
  if (!raw) return undefined;
  return JSON.parse(raw);
}

async function createSessionTransport() {
  let transport;
  transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: () => randomUUID(),
    onsessioninitialized: (id) => {
      sessions.set(id, transport);
      console.error(`[echo-mcp-http] session opened ${id} (${sessions.size} active)`);
    },
  });
  transport.onclose = () => {
    if (transport.sessionId) sessions.delete(transport.sessionId);
    console.error(`[echo-mcp-http] session closed (${sessions.size} active)`);
  };
  const server = createEchoServer();
  await server.connect(transport);
  return transport;
}

const httpServer = createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || "127.0.0.1"}`);

  if (req.method === "OPTIONS") {
    res.writeHead(204, cors);
    res.end();
    return;
  }

  // 健康检查：不带鉴权，只暴露计数，用于探活
  if (url.pathname === "/healthz") {
    sendJson(res, 200, {
      ok: true,
      service: "echo-institute-mcp",
      transport: "streamable-http",
      sessions: sessions.size,
      auth: TOKEN ? "bearer" : "none",
    });
    return;
  }

  if (url.pathname === "/") {
    sendJson(res, 200, {
      service: "echo-institute-mcp",
      endpoint: PATH,
      transport: "streamable-http",
      hint: "MCP 客户端请连 POST /mcp，并在 Accept 中带上 application/json 与 text/event-stream",
    });
    return;
  }

  if (url.pathname !== PATH) {
    sendJson(res, 404, rpcError(-32004, `not found: ${url.pathname}`));
    return;
  }

  if (TOKEN) {
    const auth = req.headers.authorization || "";
    if (auth !== `Bearer ${TOKEN}`) {
      unauthorized(res);
      return;
    }
  }

  const sessionId = req.headers["mcp-session-id"];
  const existing = typeof sessionId === "string" ? sessions.get(sessionId) : undefined;

  try {
    if (req.method === "POST") {
      let body;
      try {
        body = await readJson(req);
      } catch (err) {
        sendJson(res, err.message === "payload too large" ? 413 : 400, rpcError(-32700, "parse error"));
        return;
      }
      // 未知 session：按协议返回 404，让客户端重新 initialize
      if (typeof sessionId === "string" && !existing) {
        sendJson(res, 404, rpcError(-32001, "session not found"));
        return;
      }
      const transport = existing ?? (await createSessionTransport());
      await transport.handleRequest(req, res, body);
      return;
    }

    if (req.method === "GET" || req.method === "DELETE") {
      if (!existing) {
        sendJson(res, 400, rpcError(-32000, "missing or unknown mcp-session-id"));
        return;
      }
      await existing.handleRequest(req, res);
      return;
    }

    res.writeHead(405, { ...cors, allow: "GET, POST, DELETE, OPTIONS" });
    res.end();
  } catch (err) {
    console.error("[echo-mcp-http] request failed:", err);
    if (!res.headersSent) sendJson(res, 500, rpcError(-32603, "internal error"));
    else res.end();
  }
});

httpServer.listen(PORT, HOST, () => {
  console.error(
    `[echo-mcp-http] listening on http://${HOST}:${PORT}${PATH} · auth=${TOKEN ? "bearer" : "none"}`,
  );
});

const shutdown = (signal) => {
  console.error(`[echo-mcp-http] ${signal} received, closing ${sessions.size} session(s)`);
  for (const transport of sessions.values()) {
    try {
      transport.close();
    } catch {
      /* 关闭失败不影响退出 */
    }
  }
  sessions.clear();
  httpServer.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 1500).unref();
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
