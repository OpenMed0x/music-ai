/**
 * 工具注册的单一来源：stdio 与 HTTP 两种传输都用 createEchoServer() 造实例，
 * 避免两套入口的工具清单漂移。
 */
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

import {
  KB,
  agenda,
  findArticle,
  findDomain,
  findGenre,
  glossary,
  lineage,
  plaza,
  queryTimeline,
  search,
  SYSTEM_PROMPT,
} from "./retrieve.mjs";

const LLM_BASE = (process.env.LOCAL_LLM_BASE || "http://127.0.0.1:11434").replace(/\/$/, "");
const LLM_MODEL = process.env.LOCAL_LLM_MODEL || "qwen3.5:latest";
const LLM_PROVIDER = process.env.LOCAL_LLM_PROVIDER === "openai" ? "openai" : "ollama";

const text = (value) => ({
  content: [
    {
      type: "text",
      text: typeof value === "string" ? value : JSON.stringify(value, null, 2),
    },
  ],
});

const fail = (message) => ({
  isError: true,
  content: [{ type: "text", text: message }],
});

/** 建一个注册好全部 11 个工具的服务实例 */
export function createEchoServer() {
  const server = new McpServer({
    name: "echo-institute",
    version: "1.0.0",
    description: "回声研究院音乐智库：四门类研究档案、文献、流派谱系、年表、词典、讨论广场与研究议程。",
  });
  
  /* ---------------- 检索与阅读 ---------------- */
  
  server.registerTool(
    "echo_search",
    {
      title: "跨门类检索",
      description:
        "在回声研究院全站内容里检索：门类档案、文献分节、流派节点、术语、年表事件。返回带评分与原文链接的片段，适合先定位再细读。",
      inputSchema: {
        query: z.string().min(1).describe("检索词或问题，中英均可"),
        limit: z.number().int().min(1).max(20).default(6).describe("返回条数"),
      },
    },
    async ({ query, limit }) => {
      const hits = search(query, limit);
      if (!hits.length) return text(`没有命中任何片段。全站共 ${KB.counts.chunks} 个片段，可换更具体的词（作品名、术语、年代）。`);
      return text({ query, count: hits.length, hits });
    },
  );
  
  server.registerTool(
    "echo_article",
    {
      title: "读取研究文献",
      description: "按 slug 或标题读取一篇文献的全文分节、摘要、关键词与参考文献。",
      inputSchema: {
        slug: z.string().min(1).describe("文献 slug（如 sonata-form-as-contract）或标题片段"),
      },
    },
    async ({ slug }) => {
      const a = findArticle(slug);
      if (!a) return fail(`未找到文献「${slug}」。可用 echo_list_articles 查看全部目录。`);
      return text({
        title: a.title,
        subtitle: a.subtitle,
        slug: a.slug,
        domain: a.domain,
        domainName: KB.domainMeta[a.domain]?.name ?? "",
        kind: a.kind,
        date: a.date,
        readingMinutes: a.reading,
        abstract: a.abstract,
        keywords: a.keywords,
        url: `${KB.site.base}/research/${a.slug}`,
        sections: a.sections,
        references: a.references,
        citation: `回声研究院《${a.title}》，${a.date}，${KB.site.base}/research/${a.slug}`,
      });
    },
  );
  
  server.registerTool(
    "echo_list_articles",
    {
      title: "列出研究文献",
      description: "按门类、体裁或关键词筛选文献目录，返回标题、摘要与链接。",
      inputSchema: {
        domain: z.enum(["classical", "jazz", "pop", "innovation", "cross"]).optional().describe("门类"),
        kind: z.enum(["论文", "札记", "数据"]).optional().describe("体裁"),
        keyword: z.string().optional().describe("标题/摘要/关键词里包含的字样"),
      },
    },
    async ({ domain, kind, keyword }) => {
      const kw = keyword?.toLowerCase();
      const items = KB.articles
        .filter((a) => (domain ? a.domain === domain : true))
        .filter((a) => (kind ? a.kind === kind : true))
        .filter((a) =>
          kw ? [a.title, a.subtitle, a.abstract, a.keywords.join(" ")].join(" ").toLowerCase().includes(kw) : true,
        )
        .map((a) => ({
          slug: a.slug,
          title: a.title,
          domain: a.domain,
          domainName: KB.domainMeta[a.domain]?.name ?? "",
          kind: a.kind,
          date: a.date,
          reading: a.reading,
          abstract: a.abstract,
          url: `${KB.site.base}/research/${a.slug}`,
        }));
      return text({ count: items.length, items });
    },
  );
  
  server.registerTool(
    "echo_domain",
    {
      title: "读取门类档案",
      description: "读取某个门类（classical/jazz/pop/innovation）的完整研究档案：核心论断、分期、关键概念、经典曲目、听辨路径与开放问题。",
      inputSchema: {
        domain: z.string().min(1).describe("门类 slug 或中文名，如 classical / 爵士音乐"),
      },
    },
    async ({ domain }) => {
      const d = findDomain(domain);
      if (!d) return fail(`未找到门类「${domain}」。可选：${KB.domains.map((x) => x.slug).join(", ")}`);
      return text({
        ...d,
        url: `${KB.site.base}/domains/${d.slug}`,
      });
    },
  );
  
  /* ---------------- 谱系 / 年表 / 词典 ---------------- */
  
  server.registerTool(
    "echo_genre_lineage",
    {
      title: "流派谱系",
      description: "查询一个流派的定义、听感特征、上游流派与直接后继，用于追踪影响路径。",
      inputSchema: {
        name: z.string().min(1).describe("流派中文名、英文名或 id，如 Bebop / 比波普"),
      },
    },
    async ({ name }) => {
      const g = findGenre(name);
      if (!g) return fail(`未找到流派「${name}」。可用 echo_search 先定位。`);
      const { parents, children } = lineage(g);
      return text({
        name: g.name,
        en: g.en,
        id: g.id,
        domain: g.domain,
        domainName: KB.domainMeta[g.domain]?.name ?? "",
        era: g.era,
        description: g.desc,
        signature: g.signature,
        parents,
        children,
        url: `${KB.site.base}/atlas#${g.id}`,
      });
    },
  );
  
  server.registerTool(
    "echo_timeline",
    {
      title: "跨世纪年表",
      description: "按年份区间与门类查询年表事件（900—2025），用于观察技术、制度与作品的异步演化。",
      inputSchema: {
        from: z.number().int().min(900).max(2100).optional().describe("起始年份（含）"),
        to: z.number().int().min(900).max(2100).optional().describe("结束年份（含）"),
        domain: z.enum(["classical", "jazz", "pop", "innovation"]).optional().describe("门类"),
        limit: z.number().int().min(1).max(100).default(40).describe("最多返回条数"),
      },
    },
    async ({ from, to, domain, limit }) => {
      const events = queryTimeline({ from, to, domain, limit });
      return text({ count: events.length, span: [from ?? 900, to ?? 2025], events });
    },
  );
  
  server.registerTool(
    "echo_glossary",
    {
      title: "术语词典",
      description: "查术语的中英对照、定义、所属门类与相关词；不给参数时返回全部条目名。",
      inputSchema: {
        term: z.string().optional().describe("术语（中文或英文）；省略则返回全部词条清单"),
      },
    },
    async ({ term }) => {
      const items = glossary(term);
      if (term && !items.length) {
        return fail(`词典里没有「${term}」。可省略 term 参数查看全部 ${KB.terms.length} 个词条。`);
      }
      if (!term) {
        return text({
          count: items.length,
          terms: items.map((t) => ({ term: t.term, en: t.en, domain: t.domain })),
        });
      }
      return text(items);
    },
  );
  
  /* ---------------- 广场 / 议程 ---------------- */
  
  server.registerTool(
    "echo_plaza",
    {
      title: "讨论广场",
      description: "读取讨论广场的公开帖子（标题、门类、作者、回应数、赞同数与摘录），用于了解社区在争论什么。",
      inputSchema: {
        domain: z.enum(["classical", "jazz", "pop", "innovation", "cross"]).optional().describe("按门类筛选"),
        sort: z.enum(["new", "hot"]).default("new").describe("排序：最新 / 热议"),
        limit: z.number().int().min(1).max(50).default(10),
      },
    },
    async ({ domain, sort, limit }) => {
      const threads = plaza({ domain, sort, limit });
      return text({ count: threads.length, threads });
    },
  );
  
  server.registerTool(
    "echo_agenda",
    {
      title: "研究议程（RSI）",
      description:
        "读取 RSI 自评累积出的研究议程：哪些问题证据不足、缺什么材料。这是助手自我改进的产物，可作为研究选题清单。",
      inputSchema: {
        status: z.enum(["open", "closed"]).optional().describe("只看待办或已归档"),
        limit: z.number().int().min(1).max(50).default(12),
      },
    },
    async ({ status, limit }) => {
      const entries = agenda({ status, limit });
      return text({
        count: entries.length,
        note: entries.length ? undefined : "议程为空：先在站点 /assistant 提几个问题，自评会把缺口写进来。",
        entries,
      });
    },
  );
  
  /* ---------------- 本地模型问答 ---------------- */
  
  server.registerTool(
    "echo_ask",
    {
      title: "问本地助理",
      description:
        "用本地 Qwen 模型回答音乐研究问题：先在本院知识库检索证据，再要求答案逐句标注来源编号。推理服务不在线时返回检索结果而不是编造答案。",
      inputSchema: {
        question: z.string().min(2).describe("研究问题"),
        evidence: z.number().int().min(1).max(10).default(6).describe("召回的证据片段数"),
      },
    },
    async ({ question, evidence }) => {
      const hits = search(question, evidence);
      const context = hits
        .map((h, i) => `[${i + 1}] ${h.title}（${h.kind}·${h.locus ?? ""}）\n${h.excerpt}`)
        .join("\n\n");
  
      const messages = [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: `证据片段：\n${context || "（无命中片段）"}\n\n问题：${question}` },
      ];
  
      try {
        const res = await fetch(
          LLM_PROVIDER === "openai" ? `${LLM_BASE}/v1/chat/completions` : `${LLM_BASE}/api/chat`,
          {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify(
              LLM_PROVIDER === "openai"
                ? { model: LLM_MODEL, messages, stream: false, temperature: 0.3 }
                : {
                    model: LLM_MODEL,
                    messages,
                    stream: false,
                    think: process.env.LOCAL_LLM_THINK === "1",
                    options: { temperature: 0.3, num_ctx: 8192, num_predict: Number(process.env.LOCAL_LLM_MAX_TOKENS || 900) },
                  },
            ),
            signal: AbortSignal.timeout(180_000),
          },
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const answer =
          LLM_PROVIDER === "openai" ? data.choices?.[0]?.message?.content ?? "" : data.message?.content ?? "";
        if (!answer) throw new Error("模型返回为空");
  
        return text({
          answer,
          model: LLM_MODEL,
          sources: hits.map((h, i) => ({ n: i + 1, title: h.title, url: h.href, locus: h.locus })),
        });
      } catch (err) {
        return text({
          answer: null,
          reason: `本地推理服务不可用（${err instanceof Error ? err.message : "连接失败"}）。以下是检索到的证据，未生成结论。`,
          hint: `启动方式：ollama serve；模型：${LLM_MODEL}`,
          sources: hits.map((h, i) => ({ n: i + 1, title: h.title, url: h.href, excerpt: h.excerpt })),
        });
      }
    },
  );
  
  server.registerTool(
    "echo_stats",
    {
      title: "知识库概况",
      description: "返回知识库规模（门类/文献/流派/术语/年表/片段数）与站点地址，适合在对话开头建立地图。",
      inputSchema: {},
    },
    async () => text({ site: KB.site, counts: KB.counts, generatedAt: KB.generatedAt, domains: KB.domains.map((d) => ({ slug: d.slug, name: d.name, tagline: d.tagline })) }),
  );
  return server;
}
