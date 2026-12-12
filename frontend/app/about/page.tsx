import type { Metadata } from "next";
import Link from "next/link";
import { articles } from "@/content/articles";
import { genres } from "@/content/atlas";
import { terms } from "@/content/glossary";
import { timeline } from "@/content/timeline";

export const metadata: Metadata = {
  title: "关于本院",
  description:
    "回声研究院的使命、方法、门类划分理由、编辑方针与引用规范。",
};

export default function AboutPage() {
  return (
    <div>
      <header className="border-b border-line">
        <div className="mx-auto max-w-[1240px] px-5 py-12 md:px-8 md:py-16">
          <div className="eyebrow text-muted">关于本院 / About</div>
          <h1 className="display mt-4 max-w-[20ch] text-[36px] leading-[1.14] md:text-[50px]">
            先还原制度，
            <br />
            再讨论美学
          </h1>
          <p className="lead-in mt-6 max-w-[58ch]">
            回声研究院成立于 2026 年，是一家独立的音乐研究机构。
            我们不生产音乐，也不评价音乐的好坏；我们研究音乐「如何成为现在这样」。
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-[1240px] px-5 md:px-8">
        {/* 使命 */}
        <section className="grid gap-10 border-b border-line py-12 md:grid-cols-12 md:gap-14 md:py-16">
          <div className="md:col-span-4">
            <div className="flex items-baseline gap-3 border-b border-ink pb-3">
              <span className="numeral text-[11px] text-muted">01</span>
              <h2 className="display text-[22px]">使命</h2>
            </div>
          </div>
          <div className="md:col-span-8">
            <p className="text-[15.5px] leading-[1.95] text-ink-soft">
              音乐讨论长期困在两种话语之间：一种是印象式的形容（「宏大」「细腻」「高级」），
              另一种是排他性的技术术语。前者无法验证，后者拒绝门外汉。结果是，关于音乐的公共讨论
              退化成了品味宣示。
            </p>
            <p className="mt-5 text-[15.5px] leading-[1.95] text-ink-soft">
              本院的做法是把问题往下推一层：不问「这首歌好不好」，而问「它为什么长成这样」。
              一首歌三分钟长，是因为唱片容量还是平台算法？一个流派叫「古典」，是因为年代久远，
              还是因为它建立了以乐谱为中心的制度？这些问题有可查的答案，而不是可争的口味。
            </p>
            <p className="mt-5 text-[15.5px] leading-[1.95] text-ink-soft">
              当制度被还原，美学判断才有依据。这正是我们选择「智库」而非「媒体」的原因：
              智库的任务是提供可被引用的结构性判断，而不是提供即时的意见。
            </p>
          </div>
        </section>

        {/* 方法 */}
        <section className="grid gap-10 border-b border-line py-12 md:grid-cols-12 md:gap-14 md:py-16">
          <div className="md:col-span-4">
            <div className="flex items-baseline gap-3 border-b border-ink pb-3">
              <span className="numeral text-[11px] text-muted">02</span>
              <h2 className="display text-[22px]">方法</h2>
            </div>
            <p className="mt-5 text-[12.5px] leading-relaxed text-muted">
              三条路径并行，缺一条则结论不成立。
            </p>
          </div>
          <div className="md:col-span-8">
            <div className="space-y-6">
              {[
                {
                  t: "史料",
                  d: "乐谱版本、录音批次、合同与工会记录、节目单、平台文档、界面截图。史料的作用是限定可能性：如果当时没有双面唱片，就不存在四分钟的流行歌曲。",
                },
                {
                  t: "分析",
                  d: "把听感拆成可指认的参数：和声节奏、织体密度、段落长度、音色分布、响度曲线。分析要能写成别人可复核的描述，而不是「感觉很像」。「很像」不是证据。",
                },
                {
                  t: "实验",
                  d: "用小规模可复现的测试检验命题：同曲不同母带版本的 A/B 听辨、前奏长度与跳过率的相关性、越界和声在非专业听众中的识别率。实验不必大规模，但必须可重复。",
                },
              ].map((m) => (
                <div key={m.t} className="border-l-2 border-ink pl-5">
                  <h3 className="display text-[18px]">{m.t}</h3>
                  <p className="mt-1.5 text-[14px] leading-[1.9] text-ink-soft">{m.d}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 border border-line bg-surface p-5">
              <div className="eyebrow text-muted">编辑流程</div>
              <ol className="mt-3 grid gap-2 text-[12.5px] text-ink-soft sm:grid-cols-4">
                {["选题·提出可反驳命题", "复核·史料与数据双查", "成稿·附参考文献", "修订·公开更正记录"].map(
                  (s, i) => (
                    <li key={s} className="flex gap-2">
                      <span className="numeral text-[10px] text-muted">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      {s}
                    </li>
                  )
                )}
              </ol>
            </div>
          </div>
        </section>

        {/* 为什么是四个门类 */}
        <section className="grid gap-10 border-b border-line py-12 md:grid-cols-12 md:gap-14 md:py-16">
          <div className="md:col-span-4">
            <div className="flex items-baseline gap-3 border-b border-ink pb-3">
              <span className="numeral text-[11px] text-muted">03</span>
              <h2 className="display text-[22px]">为什么是这四个门类</h2>
            </div>
          </div>
          <div className="min-w-0 md:col-span-8">
            <p className="text-[15px] leading-[1.95] text-ink-soft">
              门类的划分依据不是风格，而是「音乐如何获得合法性」。四种合法性来源彼此不可替代，
              因此构成了四个可比较的样本：
            </p>
            <div className="mt-6 overflow-x-auto">
              <table className="data-table min-w-[560px]">
                <thead>
                  <tr>
                    <th>门类</th>
                    <th>合法性来源</th>
                    <th>由此产生的核心问题</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>古典音乐</td>
                    <td>文本的权威</td>
                    <td>如何在忠于作品与个人诠释之间取得平衡</td>
                  </tr>
                  <tr>
                    <td>爵士音乐</td>
                    <td>社群的承认</td>
                    <td>即兴如何在可传承的语法内保持个人声音</td>
                  </tr>
                  <tr>
                    <td>流行音乐</td>
                    <td>市场的验证</td>
                    <td>形式如何被分发模型反向定价</td>
                  </tr>
                  <tr>
                    <td>创新音乐</td>
                    <td>概念的强度</td>
                    <td>作品的定义能否被重新提出</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-5 text-[13px] leading-relaxed text-muted">
              这四个门类不覆盖全部音乐实践（例如民间音乐、宗教音乐、影视配乐只作为交叉样本出现）。
              我们选择它们，是因为四者恰好构成四种不同的「作者—作品—听众」关系，便于对照研究。
            </p>
          </div>
        </section>

        {/* 编辑方针 */}
        <section className="grid gap-10 border-b border-line py-12 md:grid-cols-12 md:gap-14 md:py-16">
          <div className="md:col-span-4">
            <div className="flex items-baseline gap-3 border-b border-ink pb-3">
              <span className="numeral text-[11px] text-muted">04</span>
              <h2 className="display text-[22px]">编辑方针</h2>
            </div>
          </div>
          <div className="md:col-span-8">
            <ul className="space-y-3">
              {[
                "不出「最佳」榜单。排名需要统一的评价尺度，而四个门类没有共同尺度。",
                "不做演出评论。评论的价值在于时效，与智库的知识沉淀目标相悖。",
                "不接受厂牌、平台或演出机构的选题赞助，避免结论与商业利益捆绑。",
                "不引用无法追溯的说法。「据说」「业内公认」不构成论据。",
                "公开更正。任何被证伪的结论都会在原文顶部标注更正时间与内容，不删改原文。",
              ].map((s, i) => (
                <li key={s} className="flex gap-3 border-b border-line/70 pb-3 text-[13.5px] text-ink-soft">
                  <span className="numeral shrink-0 text-[10.5px] text-muted">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 引用规范 */}
        <section id="citation" className="scroll-mt-32 grid gap-10 border-b border-line py-12 md:grid-cols-12 md:gap-14 md:py-16">
          <div className="md:col-span-4">
            <div className="flex items-baseline gap-3 border-b border-ink pb-3">
              <span className="numeral text-[11px] text-muted">05</span>
              <h2 className="display text-[22px]">引用规范</h2>
            </div>
            <p className="mt-5 text-[12.5px] leading-relaxed text-muted">
              本站内容采用 CC BY-NC-SA 4.0 许可。非商业使用请保留出处、作者与链接。
            </p>
          </div>
          <div className="md:col-span-8">
            <div className="space-y-4">
              {[
                {
                  label: "中文论文体",
                  text: `回声研究院.〈${articles[0].title}〉[EB/OL]. 回声研究院研究文库, 2026. /research/${articles[0].slug}.`,
                },
                {
                  label: "APA",
                  text: `Echo Institute. (2026). ${articles[0].title} [Research paper]. Retrieved from /research/${articles[0].slug}`,
                },
                {
                  label: "数据条目",
                  text: `回声研究院. 流派谱系图（${genres.length} 节点，v2026.12）[DB/OL]. /atlas.`,
                },
              ].map((c) => (
                <div key={c.label} className="border border-line bg-surface p-4">
                  <div className="eyebrow text-muted">{c.label}</div>
                  <p className="mt-2 break-words font-mono text-[11.5px] leading-relaxed text-ink-soft">
                    {c.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 规模与联系 */}
        <section className="grid gap-10 py-12 md:grid-cols-12 md:gap-14 md:py-16">
          <div className="md:col-span-4">
            <div className="flex items-baseline gap-3 border-b border-ink pb-3">
              <span className="numeral text-[11px] text-muted">06</span>
              <h2 className="display text-[22px]">现状</h2>
            </div>
          </div>
          <div className="md:col-span-8">
            <dl className="grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4">
              {[
                { k: "研究文献", v: `${articles.length} 篇` },
                { k: "流派节点", v: `${genres.length} 个` },
                { k: "历史事件", v: `${timeline.length} 条` },
                { k: "术语条目", v: `${terms.length} 条` },
              ].map((s) => (
                <div key={s.k} className="bg-surface p-5">
                  <dt className="eyebrow text-muted">{s.k}</dt>
                  <dd className="numeral mt-2 text-[20px]">{s.v}</dd>
                </div>
              ))}
            </dl>

            <div id="contact" className="mt-8 scroll-mt-32 border-t border-line pt-6">
              <div className="eyebrow text-muted">联系与合作</div>
              <p className="mt-2 max-w-[62ch] text-[13.5px] leading-relaxed text-ink-soft">
                我们接受三种合作：提供一手史料或数据集；对已发表结论提出反驳并附证据；
                联合开展可复现的听辨实验。选题建议请说明「可被证伪的命题」是什么，而不是只给一个话题。
              </p>
              <div className="mt-5 flex flex-wrap gap-4">
                <Link
                  href="/research"
                  className="border border-ink bg-ink px-4 py-2 text-[12.5px] text-paper transition-colors hover:bg-transparent hover:text-ink"
                >
                  研究文库
                </Link>
                <Link
                  href="/domains"
                  className="border border-line px-4 py-2 text-[12.5px] text-ink-soft transition-colors hover:border-ink hover:text-ink"
                >
                  四大门类
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
