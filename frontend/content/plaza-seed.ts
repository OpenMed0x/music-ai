import type { DomainSlug } from "./types";

export interface Author {
  id: string;
  name: string;
}

export interface Reply {
  id: string;
  body: string;
  author: Author;
  createdAt: string;
  likes: string[];
}

export interface Report {
  by: string;
  reason: string;
  note?: string;
  at: string;
}

export interface Thread {
  id: string;
  title: string;
  body: string;
  domain: DomainSlug | "cross";
  author: Author;
  createdAt: string;
  /** 作者最后一次修改正文的时间；超过编辑窗口后不再可改 */
  editedAt?: string;
  likes: string[];
  replies: Reply[];
  pinned?: boolean;
  /** 举报数达到阈值后由系统折叠，不再出现在列表里 */
  hidden?: boolean;
  reports?: Report[];
}

export interface PlazaDB {
  threads: Thread[];
}

const t = (daysAgo: number, hours = 0) =>
  new Date(Date.now() - daysAgo * 864e5 - hours * 36e5).toISOString();

/** 广场开张时的示范帖：给出可讨论的具体命题，而不是空板子 */
export const SEED_THREADS: Thread[] = [
  {
    id: "seed_sonata_contract",
    title: "奏鸣曲式到底是曲式，还是一份听众与作曲家的合同？",
    body: "文库那篇《奏鸣曲式作为听觉契约》把奏鸣曲式解释成一种预期管理装置：呈示部立约，展开部违约，再现部履约。我想追问的是——这个解释能解释海顿吗？海顿的展开部经常短得像走过场，听众的预期几乎没被真正挑战。\n\n如果契约说成立，那海顿时代的听众是不是根本就没有我们今天的期待结构？也就是说，我们听到的「张力」有多少是贝多芬之后才被训练出来的听觉习惯？",
    domain: "classical",
    author: { id: "seed_editor", name: "编辑部" },
    createdAt: t(3, 4),
    likes: ["seed_a", "seed_b", "seed_c", "seed_d"],
    pinned: true,
    replies: [
      {
        id: "seed_r1",
        body: "这个反例值得记下来。我的看法是契约说需要限定条件：它描述的是 1780 年以后的常态，而不是普遍规律。海顿的展开部短，可能是因为他卖的悬念不在长度，而在调性路线——他常常在最不可能的地方转调，用调性而不是时长制造违约。",
        author: { id: "seed_b", name: "听调性的人" },
        createdAt: t(3, 2),
        likes: ["seed_editor", "seed_a"],
      },
      {
        id: "seed_r2",
        body: "补充一个制度层面的证据：海顿时代的音乐会里，奏鸣曲式作品往往只是整场节目的一段，听众可以交谈、可以走动。真正让「安静听完并记住主题」成为习惯的，是后来的音乐厅制度与钢琴夜。契约的甲方是制度训练出来的。",
        author: { id: "seed_c", name: "制度考古" },
        createdAt: t(2, 20),
        likes: ["seed_editor", "seed_b", "seed_d"],
      },
    ],
  },
  {
    id: "seed_jazz_notation",
    title: "把即兴写成谱子之后，它还是即兴吗？",
    body: "爵士门类那篇讲即兴如何被写成可教、可考核、可传承的方法论。我想抬杠：一份被记谱的 solo，如果学生逐音照弹，它和古典作品的区别只剩「历史上曾经是即兴的」这一条。那我们在捍卫的到底是哪种即兴？\n\n我倾向于分成三种：生成性即兴（当场生成材料）、装饰性即兴（在既定框架里加花）、表演性即兴（照谱但每次不同）。三者被混为一谈太久了。",
    domain: "jazz",
    author: { id: "seed_a", name: "半音阶" },
    createdAt: t(2, 6),
    likes: ["seed_editor", "seed_b", "seed_c"],
    replies: [
      {
        id: "seed_r3",
        body: "三分法很好用，但漏了一种：互动性即兴——材料是在乐手之间实时协商出来的，谱子上记不下来，因为它不属于任何一个声部。Bill Evans 三重奏里很多「事件」只能记成关系，不能记成音符。",
        author: { id: "seed_d", name: "三重奏笔记" },
        createdAt: t(2, 2),
        likes: ["seed_a", "seed_editor"],
      },
    ],
  },
  {
    id: "seed_loudness",
    title: "响度战争结束了吗？流媒体标准化之后，母带工程师在做什么",
    body: "流行门类那篇引了 LUFS 标准化的数据：平台统一回放增益后，把音量压到极限不再带来「更响」的优势，只带来失真与动态损失。但我最近听的新发行，动态范围依然很窄。\n\n所以问题变成了：如果响度优势不存在了，为什么压缩还在加剧？我猜是 A&R 的听觉习惯滞后于技术条件，以及手机小喇叭的听感偏好——在小喇叭上，压缩确实让人声更「靠前」。",
    domain: "pop",
    author: { id: "seed_b", name: "听调性的人" },
    createdAt: t(1, 8),
    likes: ["seed_editor", "seed_c"],
    replies: [],
  },
  {
    id: "seed_ai_credit",
    title: "生成式音乐该不该有「作者」这个字段",
    body: "创新音乐那篇写到训练数据的授权与署名问题。我的立场比较强硬：如果模型是从具体录音里学出来的，那输出就应该有一个可追溯的贡献清单，而不是一个笼统的「AI 生成」。\n\n但反过来也成立——如果贡献清单细到每一段训练片段，创作就没法发生了。这里需要的可能不是版权法，而是一种新的记账方式。",
    domain: "innovation",
    author: { id: "seed_c", name: "制度考古" },
    createdAt: t(1, 2),
    likes: ["seed_a", "seed_d"],
    replies: [],
  },
  {
    id: "seed_cross_domain",
    title: "四个门类的划分，会不会本身就是最该被质疑的那件事？",
    body: "研究院把音乐分成古典、爵士、流行、创新四类，理由是「制度不同」而不是「风格不同」。这个标准我认同，但执行上有漏洞：音乐剧、电影配乐、民乐当代创作、游戏音乐，都同时跨好几套制度。\n\n建议增设一个「制度混合」的观察位，专门收录那些无法归入单一制度的实践，而不是硬塞进四类里。",
    domain: "cross",
    author: { id: "seed_d", name: "三重奏笔记" },
    createdAt: t(0, 5),
    likes: ["seed_editor", "seed_a", "seed_b"],
    replies: [
      {
        id: "seed_r4",
        body: "同意，但要注意别让「跨域」变成垃圾桶分类。判据可以更硬一点：一件作品如果在生产、传播、评价三个环节里分别服从不同制度，才算制度混合。",
        author: { id: "seed_editor", name: "编辑部" },
        createdAt: t(0, 3),
        likes: ["seed_d", "seed_c"],
      },
    ],
  },
];
