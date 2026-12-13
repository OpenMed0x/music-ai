# 回声研究院 MCP 服务

把这座音乐智库变成 AI 客户端可以调用的工具：检索、读文献、查谱系、翻年表、查词典、看广场在争论什么、读 RSI 研究议程，以及直接问本地 Qwen 助理。

stdio 传输，无网络依赖，知识数据随仓库一起走。

## 安装

```bash
cd mcp
npm install
npm run export   # 从 frontend/content/*.ts 生成 data/knowledge.json
npm test         # 冒烟：initialize + tools/list + 5 个工具调用
```

内容改动过以后重跑 `npm run export` 即可；`data/knowledge.json` 已提交，克隆下来即用。

## 客户端配置

Claude Desktop（`~/Library/Application Support/Claude/claude_desktop_config.json`）：

```json
{
  "mcpServers": {
    "echo-institute": {
      "command": "node",
      "args": ["/Users/linyuanyuan/music-ai/mcp/server.mjs"],
      "env": {
        "ECHO_SITE_URL": "http://localhost:3000",
        "LOCAL_LLM_MODEL": "qwen3.5:latest"
      }
    }
  }
}
```

Cursor / Cline 用同样的 `command` + `args`（路径改成你的仓库位置）。改完要重启客户端。

## 工具

| 工具 | 作用 |
|---|---|
| `echo_search` | 跨门类检索，返回带评分的片段与原文链接 |
| `echo_article` | 按 slug/标题读全文分节、摘要、参考文献、引用格式 |
| `echo_list_articles` | 按门类/体裁/关键词列文献目录 |
| `echo_domain` | 门类档案：核心论断、分期、概念、经典曲目、听辨路径 |
| `echo_genre_lineage` | 流派的定义、上游与直接后继 |
| `echo_timeline` | 按年份区间与门类查年表事件 |
| `echo_glossary` | 术语中英对照与定义 |
| `echo_plaza` | 讨论广场帖子（最新/热议，可按门类） |
| `echo_agenda` | RSI 自评积累的研究议程：哪些问题证据不足 |
| `echo_ask` | 检索 + 本地 Qwen 生成，答案逐句标来源编号 |
| `echo_stats` | 知识库规模与门类清单 |

## 环境变量

| 变量 | 默认 | 说明 |
|---|---|---|
| `ECHO_SITE_URL` | `http://localhost:3000` | 结果里链接指向的站点地址 |
| `LOCAL_LLM_BASE` | `http://127.0.0.1:11434` | Ollama 地址；也可填任意 OpenAI 兼容端点 |
| `LOCAL_LLM_MODEL` | `qwen3.5:latest` | 模型名 |
| `LOCAL_LLM_PROVIDER` | `ollama` | 设为 `openai` 则走 `/v1/chat/completions` |

推理服务不在线时 `echo_ask` 不会编答案：它返回检索到的证据并说明模型不可用。

## 数据来源

- `data/knowledge.json`：由 `scripts/export-knowledge.mjs` 从内容层导出（门类 4、文献 10、流派 42、术语 64、年表 55，共 214 个检索片段）。
- `../frontend/.data/plaza.json`、`agenda.json`：站点运行时写入的广场与研究议程；文件不存在时回落到内置种子数据。
