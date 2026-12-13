#!/usr/bin/env node
/** 冒烟测试：不启动客户端，直接用 JSON-RPC 走一遍 initialize / tools.list / 关键工具 */
import { spawn } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const serverPath = resolve(here, "../server.mjs");

const requests = [
  { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2024-11-05", capabilities: {}, clientInfo: { name: "smoke", version: "1" } } },
  { jsonrpc: "2.0", method: "notifications/initialized" },
  { jsonrpc: "2.0", id: 2, method: "tools/list" },
  { jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "echo_stats", arguments: {} } },
  { jsonrpc: "2.0", id: 4, method: "tools/call", params: { name: "echo_search", arguments: { query: "奏鸣曲式 契约" } } },
  { jsonrpc: "2.0", id: 5, method: "tools/call", params: { name: "echo_glossary", arguments: { term: "LUFS" } } },
  { jsonrpc: "2.0", id: 6, method: "tools/call", params: { name: "echo_agenda", arguments: { limit: 3 } } },
  { jsonrpc: "2.0", id: 7, method: "tools/call", params: { name: "echo_plaza", arguments: { limit: 3 } } },
];

const child = spawn(process.execPath, [serverPath], { stdio: ["pipe", "pipe", "inherit"] });

let out = "";
child.stdout.on("data", (d) => (out += d.toString()));
child.stdin.write(requests.map((r) => JSON.stringify(r)).join("\n") + "\n");
child.stdin.end();

const timeout = setTimeout(() => {
  console.log(out);
  child.kill();
  process.exit(1);
}, 20_000);

child.on("exit", () => {
  clearTimeout(timeout);
  const lines = out.split("\n").filter((l) => l.trim().startsWith("{"));
  const parsed = lines.map((l) => JSON.parse(l));
  const byId = new Map(parsed.filter((p) => p.id).map((p) => [p.id, p]));

  const tools = byId.get(2)?.result?.tools ?? [];
  console.log(`initialize: ${byId.get(1)?.result?.serverInfo?.name ?? "FAIL"}`);
  console.log(`tools: ${tools.length} → ${tools.map((t) => t.name).join(", ")}`);

  for (const id of [3, 4, 5, 6, 7]) {
    const res = byId.get(id)?.result;
    const body = res?.content?.[0]?.text ?? JSON.stringify(byId.get(id));
    const flag = res?.isError ? "ERROR" : "ok";
    console.log(`  [${flag}] ${body.slice(0, 90).replace(/\n/g, " ")}…`);
  }

  const failed = [1, 2, 3, 4, 5, 6, 7].filter((id) => !byId.get(id)?.result || byId.get(id)?.result?.isError);
  process.exit(failed.length ? 1 : 0);
});
