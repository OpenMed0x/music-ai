import type { Critique } from "@/lib/answer";

export interface AgendaEntry {
  id: string;
  question: string;
  coverage: number;
  verdict: string;
  gaps: Array<{ title: string; why: string; source?: string }>;
  createdAt: string;
  status: "open" | "closed";
  hits: number;
  origin: "rsi" | "editorial" | "plaza";
  sources?: Array<{ n: number; title: string; href: string }>;
  /** 议题名，同一问题的不同问法靠它归并 */
  topic?: string;
}

export interface AgendaDB {
  entries: AgendaEntry[];
}

const t = (daysAgo: number) => new Date(Date.now() - daysAgo * 864e5).toISOString();

/** 编辑部预先挂出的议程：RSI 每次作答会与之合并、去重 */
export const SEED_AGENDA: AgendaEntry[] = [
  {
    id: "ag_seed_theatre",
    question: "音乐剧在四个门类里归哪一类？",
    coverage: 42,
    verdict: "现有门类按制度划分，但音乐剧同时服从商业制作、明星制与音乐学院训练，四类都不合适。",
    gaps: [
      {
        title: "音乐剧的制度位置未建档",
        why: "它同时具备商业驻演与学院声乐训练两套制度，现被临时归入「跨域」。",
        source: "需一份以制作方、驻演周期、版税结构为轴的档案。",
      },
      {
        title: "电影配乐的评价标准缺席",
        why: "影像与音乐的时间对齐是独立工艺，现有文献只讨论纯听觉作品。",
        source: "需引入影视声音设计的评价框架。",
      },
    ],
    createdAt: t(6),
    status: "open",
    hits: 0,
    origin: "editorial",
  },
  {
    id: "ag_seed_algorithm",
    question: "流媒体推荐算法是否真的改变了流行音乐的结构？",
    coverage: 55,
    verdict: "平台数据能证明发行策略变化，但因果链条缺少对照实验与内部机制证据。",
    gaps: [
      {
        title: "缺少平台内部机制的一手材料",
        why: "公开文献只能观察到结果（前奏变短），无法排除创作习惯与制作成本的同时变化。",
        source: "需 A/B 测试报告、平台结算规则或从业者访谈。",
      },
      {
        title: "中文语境样本不足",
        why: "现有证据以欧美平台为主，中文平台的计价与推荐逻辑差异未覆盖。",
      },
    ],
    createdAt: t(4),
    status: "open",
    hits: 0,
    origin: "editorial",
  },
  {
    id: "ag_seed_minyue",
    question: "中国当代民乐创作如何进入这套门类框架？",
    coverage: 38,
    verdict: "当代民乐横跨学院作曲、院团体制与文旅演出，现有四个门类只能覆盖其中一段。",
    gaps: [
      {
        title: "院团体制与学院作曲的双轨未梳理",
        why: "同一批作品在不同评价体系里被反复重估，缺少制度层面的对照。",
      },
    ],
    createdAt: t(2),
    status: "open",
    hits: 0,
    origin: "editorial",
  },
];

export type { Critique };
