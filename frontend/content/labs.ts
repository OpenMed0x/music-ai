/**
 * 创新音乐 Lab 的实验档案。
 *
 * 写作规则只有一条：占位必须标注。
 * 每个实验都分成「跑通了」与「当时是占位」两栏——否则实验室就退化成了作品集。
 */

export type LabStatus = "在运行" | "已归档" | "规划中";

export interface LabStep {
  label: string;
  detail: string;
  /** true = 当时代码真的执行了；false = 占位/模拟 */
  real: boolean;
}

export interface LabMetric {
  label: string;
  value: string;
  note?: string;
}

export interface LabArtifact {
  label: string;
  href: string;
  note: string;
  external?: boolean;
}

export interface Lab {
  id: string;
  code: string;
  name: string;
  en: string;
  status: LabStatus;
  period: string;
  thesis: string;
  summary: string;
  stack: string[];
  steps: LabStep[];
  built: string[];
  stubbed: string[];
  lessons: string[];
  metrics: LabMetric[];
  artifacts?: LabArtifact[];
}

const REPO = "https://github.com/OpenMed0x/music-ai";

export const labs: Lab[] = [
  {
    id: "music-production",
    code: "LAB-01",
    name: "歌词 + 曲风，做成一首多轨的歌",
    en: "YuE Studio · Song Generation Pipeline",
    status: "已归档",
    period: "— 2026.12 归档",
    thesis: "生成式音乐真正的工程量，在任务生命周期，不在模型调用。",
    summary:
      "这是本院最早的一次工程实验：给两个输入框——曲风标签、歌词——要求后端把一首歌渲染出来，并且分轨交付（整曲 / 伴奏 / 人声）。做成的是这套流水线本身：接口立刻返回任务号，队列异步推理，进度分三段回传，前端轮询推进度条，音频落盘后静态分发，前端 <audio> 直接播放。没做成的是推理：当时为了先把链路打通，模型环节用「曲风文本哈希 → 三组公开样片」代替，歌词只被记录、没有进入声学条件。所以它被归档为流水线验证，不计入本院的生成能力。",
    stack: ["FastAPI", "Celery", "Redis", "Pydantic", "Uvicorn", "静态音频分发", "Next.js 前端"],
    steps: [
      {
        label: "提交",
        detail: "两个字段：genres 曲风标签、lyrics 歌词。Pydantic 校验非空，空则 400。",
        real: true,
      },
      {
        label: "入队",
        detail: "Celery 把推理投进 Redis 队列，接口立刻返回 taskId 与 pending 状态，不阻塞请求。",
        real: true,
      },
      {
        label: "进度回传",
        detail: "PROCESSING 阶段写 meta.progress：15 → 50 → 80，前端按 taskId 轮询同一接口。",
        real: true,
      },
      {
        label: "推理",
        detail: "按 genres 字符和取模命中三组样本池之一，下载云端公开样片。——这一环是占位。",
        real: false,
      },
      {
        label: "分轨落盘",
        detail: "full / inst / vocal 三轨流式下载进 static_audio，文件名带 taskId 前八位；下载失败降级为直链。",
        real: true,
      },
      {
        label: "交付",
        detail: "FastAPI 挂载 /static_audio，前端把返回的 audioUrl 直接塞进 <audio> 播放。",
        real: true,
      },
    ],
    built: [
      "FastAPI 服务 + CORS 全开，前端跨端口直连不用代理",
      "Celery + Redis 异步任务与标准状态机：PENDING / PROCESSING / SUCCESS / FAILURE",
      "三段式进度回传，前端只认一个 taskId 就能推进度条",
      "三轨命名与静态目录自动创建，服务起来就有地方写文件",
      "流式下载 + 失败降级：网络不稳时把云端直链交给播放器，不让任务整体失败",
      "任务内部异常直接 raise，不手工写 FAILURE 状态——否则 Celery 会把异常当结果吞掉",
    ],
    stubbed: [
      "推理：没有加载任何生成模型，只有哈希取模 + 三组公开样本",
      "歌词：只落日志，没有进入声学条件，唱出来的不是提交的词",
      "控制层：没有结构、节拍、编制、参考曲目、禁止项",
      "任务治理：没有取消、重试、并发上限、超时回收",
      "评测：样片与提示词无关，任何主观打分都测不到系统本身",
    ],
    lessons: [
      "异步任务四件套（入队、进度、分轨、降级）比换模型更决定体验。用户能忍 40 秒，不能忍 40 秒没有反馈。",
      "用样片冒充推理会污染全部评估：听众打的分是样片的分。宁可标注「流水线验证」，也不要一个漂亮的能力宣称。",
      "「曲风 + 歌词」不足以描述音乐意图。缺结构、编制、参考曲目与禁止项，任何生成系统都需要更厚的控制层。",
      "静态目录 + 直链是最省事的交付，但它把作品变成了临时文件：没有元数据、没有版本、没有引用方式。这一课直接催生了本院后来「每段内容都要能追回出处」的设计。",
    ],
    metrics: [
      { label: "链路分层", value: "4 层", note: "前端 / API / 队列 / 分发" },
      { label: "交付轨道", value: "3 轨", note: "full · inst · vocal" },
      { label: "任务状态", value: "4 态", note: "排队 · 处理 · 成功 · 失败" },
      { label: "真实推理", value: "0", note: "归档原因" },
    ],
    artifacts: [
      {
        label: "main.py",
        href: `${REPO}/blob/main/legacy/yue-backend/main.py`,
        note: "接口、CORS、静态挂载与状态映射",
        external: true,
      },
      {
        label: "tasks.py",
        href: `${REPO}/blob/main/legacy/yue-backend/tasks.py`,
        note: "Celery 任务、进度回传、三轨下载",
        external: true,
      },
    ],
  },
  {
    id: "grounded-assistant",
    code: "LAB-02",
    name: "把答案钉在原文上",
    en: "Echo RAG Assistant",
    status: "在运行",
    period: "2026.12 —",
    thesis: "只有能追回原文的答案，才值得被采信。",
    summary:
      "全院内容被切成可检索片段：门类档案、文献分节、流派节点、术语、年表事件，每段都带一个能点回原文的位置。提问时先检索打分取前六段，拼成证据再交给本地 qwen3.5 生成，答案里的每处判断都要标 [n]。模型不在线时不做硬撑——直接降级成检索式作答，并在页面上写明「这条只汇总证据，没有生成」。",
    stack: ["Next.js 16 App Router", "TypeScript", "Ollama qwen3.5", "SSE 流式", "本地 JSON 存储"],
    steps: [
      {
        label: "切片",
        detail: "按「引用粒度 = 片段粒度」切分，216 个片段，每段带 href 与定位提示。",
        real: true,
      },
      {
        label: "检索",
        detail: "关键词加权打分，取前六段，保留命中词用于解释为什么召回。",
        real: true,
      },
      {
        label: "生成",
        detail: "证据拼进提示词，强制逐句标 [n]；关闭思考链并限长，单次 30 秒内出结果。",
        real: true,
      },
      {
        label: "降级",
        detail: "推理服务不可用时走检索式作答，并显式声明这是检索不是生成。",
        real: true,
      },
    ],
    built: [
      "216 个片段的全站索引，覆盖四个门类与跨域",
      "逐句 [n] 引用，点编号回原文锚点",
      "SSE 流式输出与中止按钮，长回答不锁界面",
      "模型离线时自动降级，并在界面标明降级原因",
      "会话落库：问题、答案、证据、自评都存在本机，刷新后可接着问",
    ],
    stubbed: [
      "向量检索：目前是词面打分，同义改写召回有限",
      "多轮压缩：只带最近三轮上下文，长对话会丢早期约束",
      "图表与音频模态：只处理文本证据",
    ],
    lessons: [
      "引用编号把「听起来像真的」变成「可以核查」。它同时约束了模型和读者。",
      "检索不到时要敢说没证据。模型的默认行为是编，兜底必须写在代码里而不是提示词里。",
      "本地模型的可用性是可调参数：关思考链、限输出长度，比换更大的模型更快见效。",
    ],
    metrics: [
      { label: "索引片段", value: "216", note: "四门类 + 跨域" },
      { label: "单次召回", value: "6 段", note: "带定位提示" },
      { label: "生成方式", value: "本地", note: "qwen3.5 · 不上传" },
      { label: "降级路径", value: "1 条", note: "模型离线即切换" },
    ],
    artifacts: [
      { label: "/assistant", href: "/assistant", note: "在线提问与自评面板" },
      { label: "lib/rag.ts", href: `${REPO}/blob/main/frontend/lib/rag.ts`, note: "切片、打分与证据格式化", external: true },
    ],
  },
  {
    id: "rsi-loop",
    code: "LAB-03",
    name: "让助理给自己挑错，再把错变成选题",
    en: "Recursive Self-Improvement Loop",
    status: "在运行",
    period: "2026.12 —",
    thesis: "自我改进要落成文件，而不是落成语气。",
    summary:
      "每答完一题，审稿人角色对照证据给这份回答打分：60 起评，每出现一处证据不支持的专名、年份、数据扣 15 分，只覆盖单一来源上限 65，出现「文献未覆盖」这类表述必须写进缺口。缺口连同议题名写进研究议程；同一议题的不同问法按议题名归并，不重复开条。等知识库补齐、重问拿到零缺口，条目自动结案。",
    stack: ["审稿提示词", "结构化 JSON 输出", "议题归并", "本地 JSON 存储"],
    steps: [
      {
        label: "自评",
        detail: "审稿人按固定扣分表打分，输出 coverage / verdict / topic / gaps。",
        real: true,
      },
      {
        label: "硬约束",
        detail: "代码层兜底：只要还有缺口，覆盖度一律压到 72 以下，避免模型偏宽容。",
        real: true,
      },
      {
        label: "归并",
        detail: "以「议题名」为主键合并近重复问题，字面相似度只作兜底。",
        real: true,
      },
      {
        label: "结案",
        detail: "重问后零缺口则自动标记已补全，人可以手动归档或重开。",
        real: true,
      },
    ],
    built: [
      "提示词 + 代码双层约束，模型宽容也压不出假高分",
      "议题名归并，解决「同一问题换十种问法就开十条」的堆积",
      "演示闭环实测：冷爵士与第三潮流制度差异 57 分记缺口 → 补谱系节点与词条 → 重问 85 分零缺口 → 自动结案",
      "议程可人工归档/重开，不完全交给模型",
    ],
    stubbed: [
      "自动补内容：缺口目前靠人补，没有让模型自己写条目入库",
      "跨会话去重：只在一个议题名内归并，没有全局相似度聚类",
      "评分校准：没有人工标注集，扣分表仍是手工设定",
    ],
    lessons: [
      "提示词管方向，代码管底线。凡是不能容忍的评分行为，都必须有硬约束。",
      "审稿人会把「延伸问题」当成没答的论断来扣分——先剥离留白段再送审，否则分数测的是格式而不是质量。",
      "闭环的价值不在分数涨了，而在缺口变成了可执行的选题。分数只是副产品。",
    ],
    metrics: [
      { label: "起评分", value: "60", note: "无支撑专名 −15" },
      { label: "单来源上限", value: "65", note: "证据面窄" },
      { label: "有缺口上限", value: "72", note: "代码硬压" },
      { label: "实测回升", value: "57→85", note: "补内容后重问" },
    ],
    artifacts: [{ label: "/assistant", href: "/assistant", note: "右侧「研究议程」即为闭环产物" }],
  },
  {
    id: "mcp-interface",
    code: "LAB-04",
    name: "让智库被别的智能体调用",
    en: "MCP Server · stdio + HTTP",
    status: "在运行",
    period: "2026.12 —",
    thesis: "研究结论要能被调用，而不只是被浏览。",
    summary:
      "把知识库、谱系、年表、词典、广场、议程与本地助理打包成 11 个 MCP 工具。两种传输共用同一份工具注册：stdio 给本地客户端（Claude Desktop / Cursor / Cline），Streamable HTTP 给需要远程接入的场景。没有数据文件时回落到随包种子，克隆下来就能跑。",
    stack: ["@modelcontextprotocol/sdk", "zod", "Node 22 类型剥离", "Streamable HTTP"],
    steps: [
      {
        label: "导出",
        detail: "构建期把全站内容导出成 knowledge.json，216 个片段随包发布。",
        real: true,
      },
      {
        label: "注册",
        detail: "11 个工具共用一份注册函数，stdio 与 HTTP 两个入口都调它。",
        real: true,
      },
      {
        label: "回落",
        detail: "读不到数据文件时用随包种子，工具不会因为缺文件而报错。",
        real: true,
      },
    ],
    built: [
      "检索、读文献、门类档案、谱系、年表、词典、广场、议程、概况、问答共 11 个工具",
      "stdio 与 Streamable HTTP 双传输，工具清单只有一份",
      "数据文件缺失时回落到种子，冷启动可用",
      "冒烟脚本覆盖握手、工具清单与逐个调用",
    ],
    stubbed: [
      "写入类工具：只读，不能通过 MCP 发帖或改议程",
      "鉴权：HTTP 入口用单 token，多人场景需要换成 OAuth",
      "限流与配额：当前只靠本机网络边界",
    ],
    lessons: [
      "同一份能力做两个入口时，工具注册必须抽成单一来源，否则两边清单一定会漂。",
      "只读接口的阻力最小：能查就能被用起来，写入则需要权限模型配套。",
      "回落数据比错误提示重要——工具在缺文件时给出一份可用的种子，比报错更有用。",
    ],
    metrics: [
      { label: "工具数", value: "11", note: "只读" },
      { label: "传输", value: "2", note: "stdio · HTTP" },
      { label: "片段", value: "216", note: "随包发布" },
      { label: "依赖", value: "2", note: "sdk · zod" },
    ],
    artifacts: [
      { label: "mcp/README.md", href: `${REPO}/tree/main/mcp`, note: "安装、接入与工具清单", external: true },
    ],
  },
];

export const labById = (id: string) => labs.find((l) => l.id === id);

/** 实验守则：写在页首，也约束以后的每一站 */
export const labRules = [
  {
    title: "占位必须标注",
    body: "没有真正跑通的环节要写清楚是模拟、样片还是手工。宁可少一个能力，也不要一个含糊的宣称。",
  },
  {
    title: "失败也入库",
    body: "归档不等于删除。做不通的原因、当时的取舍、被替换掉的做法，都是下一站的输入。",
  },
  {
    title: "结论要能复现",
    body: "每一站都留下代码路径、参数与启动方式。读者应当能自己跑一遍，而不是只能相信文字。",
  },
];
