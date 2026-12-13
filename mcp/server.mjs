#!/usr/bin/env node
/**
 * 回声研究院 MCP 服务（stdio）
 * 工具注册在 lib/tools.mjs，stdio 与 HTTP 两种传输共用；这里只负责接 stdio。
 * 供 Claude Desktop / Cursor / Cline 等本地客户端调用。
 */
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createEchoServer } from "./lib/tools.mjs";

const server = createEchoServer();
const transport = new StdioServerTransport();
await server.connect(transport);
// stdout 属于协议通道，日志一律走 stderr
console.error("[echo-institute-mcp] stdio transport ready");
