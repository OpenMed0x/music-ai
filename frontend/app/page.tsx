import Link from "next/link";
import { domains } from "@/content/domains";
import { articles } from "@/content/articles";
import { genres } from "@/content/atlas";
import { timeline } from "@/content/timeline";
import { terms } from "@/content/glossary";
import { labs } from "@/content/labs";
import { DOMAIN_META } from "@/content/types";

const DOMAIN_NUM = ["01", "02", "03", "04"];

export default function Home() {
  const featured = articles.slice(0, 3);
  const latest = [...articles]
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 5);

  const stats = [
    { label: "研究文献", value: String(articles.length), unit: "篇" },
    { label: "流派节点", value: String(genres.length), unit: "个" },
    { label: "历史事件", value: String(timeline.length), unit: "条" },
    { label: "术语条目", value: String(terms.length), unit: "条" },
  ];

  return (
    <div>
      {/* 首屏 */}
      <section className="border-b border-line">
        <div className="mx-auto max-w-[1240px] px-5 md:px-8">
          <div className="grid gap-10 py-12 md:grid-cols-12 md:gap-14 md:py-16">
            <div className="md:col-span-7">
              <div className="flex items-center gap-3">
                <span className="inline-block h-[7px] w-[7px] bg-pop" />
                <span className="eyebrow text-ink-soft">
                  研究简报 · 2026 冬季号 · 第 07 期
                </span>
              </div>

              <h1 className="display mt-6 text-[38px] leading-[1.14] md:text-[58px] md:leading-[1.08]">
                音乐不是风格，
                <br />
                是
                <span className="relative inline-block">
                  <span className="relative z-10">制度</span>
                  <span
                    aria-hidden
                    className="absolute inset-x-0 bottom-[0.12em] z-0 h-[0.32em] bg-pop/20"
                  />
                </span>
                。
              </h1>

              <p className="lead-in mt-7 max-w-[46ch]">
                记谱制度塑造了古典，和声网格养出了爵士，计价模型改写了流行，
                而生成机制正在重写全部三者的作者概念。本院以四个门类为样本，
                追问同一个问题：
                <span className="text-ink">音乐的形式，究竟由谁决定。</span>
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-3">
                <Link
                  href="/research"
                  className="group inline-flex items-center gap-2.5 border border-ink bg-ink px-5 py-2.5 text-[13.5px] text-paper transition-colors hover:bg-transparent hover:text-ink"
                >
                  进入研究文库
                  <span className="transition-transform duration-300 group-hover:translate-x-1">
                    →
                  </span>
                </Link>
                <Link
                  href="/domains"
                  className="text-[13.5px] text-ink-soft underline decoration-line-strong decoration-1 underline-offset-[5px] transition-colors hover:text-ink hover:decoration-ink"
                >
                  浏览四大门类
                </Link>
              </div>
            </div>

            {/* 目录卡 */}
            <aside className="md:col-span-5">
              <div className="border border-ink bg-surface">
                <div className="flex items-center justify-between border-b border-ink px-5 py-2.5">
                  <span className="eyebrow">本期目录 / Contents</span>
                  <span className="eyebrow text-muted">No. 07</span>
                </div>
                <ul>
                  {domains.map((d, i) => {
                    const count = articles.filter((a) => a.domain === d.slug).length;
                    return (
                      <li key={d.slug} className="border-b border-line last:border-b-0">
                        <Link
                          href={`/domains/${d.slug}`}
                          className="group flex items-start gap-4 px-5 py-4 transition-colors hover:bg-paper-deep/60"
                        >
                          <span className="numeral mt-1 w-6 shrink-0 text-[11px] text-muted">
                            {DOMAIN_NUM[i]}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                              <span className="display text-[19px] decoration-1 underline-offset-4 group-hover:underline">
                                {d.name}
                              </span>
                              <span className="eyebrow text-[9px] text-muted">
                                {d.en}
                              </span>
                            </span>
                            <span className="mt-1 block text-[12.5px] leading-relaxed text-muted">
                              {d.tagline}
                            </span>
                          </span>
                          <span className="numeral mt-1 shrink-0 text-[10.5px] text-muted">
                            {count} 篇
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
                <div className="flex items-center justify-between border-t border-line bg-paper-deep/40 px-5 py-3">
                  <span className="eyebrow text-muted">本期专题</span>
                  <span className="text-[12px] text-ink-soft">制度 · 媒介 · 生成</span>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-4 gap-px border border-line bg-line">
                {stats.map((s) => (
                  <div key={s.label} className="bg-paper px-2 py-3 text-center">
                    <div className="numeral text-[18px] leading-none">{s.value}</div>
                    <div className="mt-1.5 text-[9.5px] text-muted">{s.label}</div>
                  </div>
                ))}
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* 四大门类 */}
      <section className="border-b border-line">
        <div className="mx-auto max-w-[1240px] px-5 py-14 md:px-8 md:py-18">
          <div className="flex items-end justify-between border-b border-ink pb-3">
            <div className="flex items-baseline gap-3">
              <span className="numeral text-[11px] text-muted">I</span>
              <h2 className="display text-[24px] md:text-[28px]">四个门类，四种制度</h2>
            </div>
            <Link
              href="/domains"
              className="eyebrow text-muted transition-colors hover:text-ink"
            >
              全部门类 →
            </Link>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {domains.map((d, i) => (
              <Link
                key={d.slug}
                href={`/domains/${d.slug}`}
                className="card-lift group relative overflow-hidden border border-line bg-surface p-6 md:p-7"
              >
                <span
                  aria-hidden
                  className="absolute left-0 top-0 h-full w-[3px] opacity-70"
                  style={{ backgroundColor: DOMAIN_META[d.slug].color }}
                />
                <div className="flex items-start justify-between">
                  <span
                    className="numeral text-[11px]"
                    style={{ color: DOMAIN_META[d.slug].color }}
                  >
                    {DOMAIN_NUM[i]} / {d.en.toUpperCase()}
                  </span>
                  <span className="eyebrow text-[9px] text-muted">{d.span}</span>
                </div>

                <h3 className="display mt-5 text-[26px] md:text-[29px]">{d.name}</h3>
                <div className="mt-1.5 text-[12.5px] text-muted">{d.tagline}</div>

                <p className="mt-5 line-clamp-3 text-[13.5px] leading-relaxed text-ink-soft">
                  {d.thesis}
                </p>

                <div className="mt-6 flex items-center justify-between border-t border-line pt-4">
                  <div className="flex flex-wrap gap-x-5 gap-y-1">
                    {d.metrics.slice(0, 2).map((m) => (
                      <span key={m.label} className="text-[10.5px] text-muted">
                        <span className="numeral text-ink">{m.value}</span> · {m.label}
                      </span>
                    ))}
                  </div>
                  <span className="text-[15px] text-muted transition-transform duration-300 group-hover:translate-x-1 group-hover:text-ink">
                    →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 精选研究 */}
      <section className="border-b border-line">
        <div className="mx-auto max-w-[1240px] px-5 py-14 md:px-8 md:py-18">
          <div className="grid gap-10 md:grid-cols-12 md:gap-14">
            <div className="md:col-span-4">
              <div className="flex items-baseline gap-3">
                <span className="numeral text-[11px] text-muted">II</span>
                <h2 className="display text-[24px] md:text-[28px]">本期研究</h2>
              </div>
              <p className="mt-5 max-w-[30ch] text-[13.5px] leading-relaxed text-ink-soft">
                每篇论文围绕一个可复核的具体机制展开，避免风格描述，尽量把结论写成可被反驳的命题。
              </p>
              <Link
                href="/research"
                className="mt-6 inline-flex items-center gap-2 border-b border-ink pb-1 text-[13px] transition-all hover:gap-3"
              >
                查看全部 {articles.length} 篇文献 →
              </Link>

              <div className="mt-10 border-t border-line pt-5">
                <div className="eyebrow mb-3 text-muted">最新入库</div>
                <ul className="space-y-2.5">
                  {latest.map((a) => (
                    <li key={a.slug}>
                      <Link
                        href={`/research/${a.slug}`}
                        className="group flex items-baseline gap-2 text-[12.5px] text-ink-soft hover:text-ink"
                      >
                        <span className="numeral shrink-0 text-[10px] text-muted">
                          {a.date.slice(5).replace("-", ".")}
                        </span>
                        <span className="truncate underline-offset-4 group-hover:underline">
                          {a.title}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="md:col-span-8">
              <div className="border-t border-ink">
                {featured.map((a, i) => (
                  <article key={a.slug} className="group border-b border-line">
                    <Link href={`/research/${a.slug}`} className="block py-6 md:py-7">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                        <span className="numeral text-[10.5px] text-muted">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span
                          className="eyebrow text-[9.5px]"
                          style={{ color: DOMAIN_META[a.domain].color }}
                        >
                          {DOMAIN_META[a.domain].name} · {a.kind}
                        </span>
                        <span className="eyebrow text-[9px] text-muted">
                          {a.reading} 分钟阅读
                        </span>
                      </div>
                      <h3 className="display mt-3 text-[22px] decoration-1 underline-offset-[6px] group-hover:underline md:text-[26px]">
                        {a.title}
                      </h3>
                      <p className="mt-1 text-[13px] text-muted">{a.subtitle}</p>
                      <p className="mt-3 line-clamp-2 max-w-[70ch] text-[13.5px] leading-relaxed text-ink-soft">
                        {a.abstract}
                      </p>
                    </Link>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 研究工具 */}
      <section className="border-b border-line bg-paper-deep/35">
        <div className="mx-auto max-w-[1240px] px-5 py-14 md:px-8 md:py-18">
          <div className="flex items-end justify-between border-b border-ink pb-3">
            <div className="flex items-baseline gap-3">
              <span className="numeral text-[11px] text-muted">III</span>
              <h2 className="display text-[24px] md:text-[28px]">六件研究工具</h2>
            </div>
            <span className="eyebrow hidden text-muted sm:block">
              可交叉检索的结构化底稿
            </span>
          </div>

          <div className="mt-8 grid gap-px border border-line bg-line md:grid-cols-2">
            {[
              {
                href: "/atlas",
                label: "流派谱系图",
                en: "Genre Atlas",
                desc: "把 1750 年以来的流派按「继承关系」而非「并列标签」排布，可追踪每个节点的父级与影响路径。",
                meta: `${genres.length} 个节点 · 6 个纪元 · 可交互`,
              },
              {
                href: "/timeline",
                label: "跨世纪年表",
                en: "Timeline",
                desc: "把技术事件、制度变迁与作品首演放进同一条时间轴，用于观察不同门类的异步演化。",
                meta: `${timeline.length} 条事件 · 900 — 2025`,
              },
              {
                href: "/glossary",
                label: "术语词典",
                en: "Glossary",
                desc: "四门类共用一套可对照的概念集，每个词条给出英文对应与所属门类，避免译名漂移。",
                meta: `${terms.length} 个条目 · 中英对照`,
              },
              {
                href: "/research",
                label: "研究文库",
                en: "Research Library",
                desc: "按门类与体裁（论文、札记、数据）筛选的文献库，每篇附摘要、关键词与参考文献。",
                meta: `${articles.length} 篇 · 可按门类筛选`,
              },
              {
                href: "/assistant",
                label: "音乐 AI 助理",
                en: "Research Assistant",
                desc: "跑在本机 Qwen 上的研究助理：只依本院文献作答并标注证据编号，答完自评，把缺口写进研究议程。",
                meta: "本地推理 · 自带证据链 · RSI 自评",
              },
              {
                href: "/plaza",
                label: "讨论广场",
                en: "Discussion Plaza",
                desc: "把可被反驳的命题摆上桌。无需注册，按门类归档，赞同的是命题值得讨论而非结论正确。",
                meta: "按门类归档 · 无需注册",
              },
            ].map((tool, i) => (
              <Link
                key={tool.href}
                href={tool.href}
                className="group bg-surface p-6 transition-colors hover:bg-paper md:p-7"
              >
                <div className="flex items-center justify-between">
                  <span className="eyebrow text-muted">
                    {String(i + 1).padStart(2, "0")} / {tool.en}
                  </span>
                  <span className="text-[15px] text-muted transition-transform duration-300 group-hover:translate-x-1 group-hover:text-ink">
                    ↗
                  </span>
                </div>
                <h3 className="display mt-4 text-[21px]">{tool.label}</h3>
                <p className="mt-2.5 max-w-[42ch] text-[13px] leading-relaxed text-ink-soft">
                  {tool.desc}
                </p>
                <div className="numeral mt-5 text-[10px] text-muted">{tool.meta}</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 创新音乐 Lab */}
      <section className="border-b border-line">
        <div className="mx-auto max-w-[1240px] px-5 py-12 md:px-8 md:py-14">
          <div className="grid gap-8 md:grid-cols-12 md:gap-12">
            <div className="md:col-span-4">
              <div className="eyebrow text-muted">LAB / 创新音乐实验室</div>
              <h2 className="display mt-3 text-[24px] leading-[1.3] md:text-[28px]">
                四站实验，
                <br />
                包括一站已归档
              </h2>
              <p className="mt-4 max-w-[38ch] text-[13px] leading-[1.9] text-ink-soft">
                这里放工程，不放作品集。每站都标明哪些环节真的跑通了、哪些当时是占位——
                第一站就是「歌词 + 曲风 → 多轨歌曲」的生成流水线。
              </p>
              <Link
                href="/lab"
                className="mt-5 inline-flex items-center gap-2 text-[13px] text-ink-soft hover:text-ink"
              >
                进实验室看档案 →
              </Link>
            </div>

            <div className="min-w-0 md:col-span-8">
              <ol className="grid gap-px border border-line bg-line sm:grid-cols-2">
                {labs.map((lab) => (
                  <li key={lab.id} className="bg-surface">
                    <Link href={`/lab#${lab.id}`} className="group block h-full p-5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="numeral text-[10px] text-muted">{lab.code}</span>
                        <span
                          className="eyebrow text-[9.5px]"
                          style={{
                            color:
                              lab.status === "在运行" ? "var(--accent-innovation)" : "var(--muted)",
                          }}
                        >
                          {lab.status}
                        </span>
                      </div>
                      <h3 className="display mt-2 text-[16px] leading-[1.45] group-hover:underline group-hover:decoration-line-strong group-hover:underline-offset-4">
                        {lab.name}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-[12px] leading-[1.8] text-muted">
                        {lab.thesis}
                      </p>
                    </Link>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* 方法 */}
      <section>
        <div className="mx-auto max-w-[1240px] px-5 py-14 md:px-8 md:py-20">
          <div className="grid gap-10 md:grid-cols-12 md:gap-14">
            <div className="md:col-span-4">
              <div className="flex items-baseline gap-3">
                <span className="numeral text-[11px] text-muted">IV</span>
                <h2 className="display text-[24px] md:text-[28px]">方法</h2>
              </div>
              <p className="pull-quote mt-6">
                先还原制度，再讨论美学。
                <br />
                制度不清，美学就只是口味。
              </p>
              <Link
                href="/about"
                className="mt-6 inline-flex items-center gap-2 text-[13px] text-ink-soft hover:text-ink"
              >
                阅读本院方法说明 →
              </Link>
            </div>

            <div className="md:col-span-8">
              <div className="grid gap-px border border-line bg-line sm:grid-cols-3">
                {[
                  {
                    n: "01",
                    t: "史料",
                    d: "乐谱、录音、合同、节目单、平台文档。先确认「当时的人能听到什么、能买到什么」。",
                  },
                  {
                    n: "02",
                    t: "分析",
                    d: "把听感拆成可指认的参数：和声节奏、织体密度、段落长度、响度曲线。拒绝用形容词代替证据。",
                  },
                  {
                    n: "03",
                    t: "实验",
                    d: "用可复现的小规模测试检验命题，例如同曲不同母带版本的 A/B 听辨、段落时长与完播率的相关性。",
                  },
                ].map((m) => (
                  <div key={m.n} className="bg-surface p-6">
                    <div className="numeral text-[11px] text-muted">{m.n}</div>
                    <h3 className="display mt-3 text-[19px]">{m.t}</h3>
                    <p className="mt-2 text-[12.5px] leading-relaxed text-ink-soft">
                      {m.d}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5 text-[11px] text-muted">
                <span>
                  本院不设「最佳唱片」榜单，不做演出评论，不接受厂牌赞助的选题。
                </span>
                <Link href="/about" className="eyebrow text-ink-soft hover:text-ink">
                  编辑方针 →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
