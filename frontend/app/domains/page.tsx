import Link from "next/link";
import type { Metadata } from "next";
import { domains } from "@/content/domains";
import { articles } from "@/content/articles";
import { DOMAIN_META } from "@/content/types";

export const metadata: Metadata = {
  title: "四大研究门类",
  description:
    "古典音乐、爵士音乐、流行音乐与创新音乐：四个门类的制度比较、核心命题与研究入口。",
};

const COMPARE: { dim: string; values: [string, string, string, string] }[] = [
  {
    dim: "核心载体",
    values: ["乐谱", "和声网格与曲目库", "录音与分发平台", "生成机制与过程"],
  },
  {
    dim: "知识传递",
    values: ["文本诠释", "场景对话", "工业分发", "规则设计"],
  },
  {
    dim: "评价标准",
    values: ["诠释的说服力", "语言的地道性", "榜单与完播", "概念的新颖性"],
  },
  {
    dim: "主要制度",
    values: ["音乐厅 / 学院", "俱乐部 / 录音室", "平台 / 厂牌", "实验室 / 美术馆"],
  },
  {
    dim: "时间尺度",
    values: ["以世纪计", "以世代计", "以季度计", "以项目计"],
  },
  {
    dim: "关键断裂",
    values: ["1908 调性失效", "1959 调式转向", "1999 分发革命", "2023 生成式"],
  },
];

export default function DomainsPage() {
  return (
    <div>
      <header className="border-b border-line">
        <div className="mx-auto max-w-[1240px] px-5 py-12 md:px-8 md:py-16">
          <div className="eyebrow text-muted">研究门类 / Domains</div>
          <h1 className="display mt-4 text-[34px] leading-[1.2] md:text-[46px]">
            四种制度，
            <br className="hidden md:block" />
            四个可比较的样本
          </h1>
          <p className="lead-in mt-6 max-w-[62ch]">
            门类不是风格标签，而是四套不同的「音乐如何存在」的制度安排。
            把它们并置，才能看清哪些特征是音乐共有的，哪些只是某种制度的副产品。
          </p>
        </div>
      </header>

      {/* 对照矩阵 */}
      <section className="border-b border-line">
        <div className="mx-auto max-w-[1240px] px-5 py-12 md:px-8 md:py-14">
          <div className="flex items-end justify-between border-b border-ink pb-3">
            <div className="flex items-baseline gap-3">
              <span className="numeral text-[11px] text-muted">A</span>
              <h2 className="display text-[20px] md:text-[23px]">门类对照矩阵</h2>
            </div>
            <span className="eyebrow hidden text-muted sm:block">
              六项维度 · 横向比较
            </span>
          </div>

          <div className="mt-6 overflow-x-auto">
            <table className="data-table min-w-[720px]">
              <thead>
                <tr>
                  <th className="w-[110px]">维度</th>
                  {domains.map((d) => (
                    <th key={d.slug} style={{ color: DOMAIN_META[d.slug].color }}>
                      {d.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARE.map((row) => (
                  <tr key={row.dim}>
                    <td className="text-[12.5px] text-muted">{row.dim}</td>
                    {row.values.map((v, i) => (
                      <td key={i} className="text-[14px]">
                        {v}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-[11.5px] text-muted">
            注：「关键断裂」为各门类内部语法发生不可逆变化的时间点，不构成跨门类的因果排序。
          </p>
        </div>
      </section>

      {/* 四个门类详情入口 */}
      <section>
        <div className="mx-auto max-w-[1240px] px-5 md:px-8">
          {domains.map((d, i) => {
            const list = articles.filter((a) => a.domain === d.slug);
            return (
              <article
                key={d.slug}
                className="group border-b border-line py-10 first:pt-12 md:py-14"
              >
                <div className="grid gap-8 md:grid-cols-12 md:gap-12">
                  <div className="md:col-span-4">
                    <div className="flex items-baseline gap-3">
                      <span
                        className="numeral text-[12px]"
                        style={{ color: DOMAIN_META[d.slug].color }}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="eyebrow text-muted">{d.en}</span>
                    </div>
                    <Link href={`/domains/${d.slug}`}>
                      <h2 className="display mt-3 text-[30px] decoration-1 underline-offset-[6px] group-hover:underline md:text-[36px]">
                        {d.name}
                      </h2>
                    </Link>
                    <div className="mt-2 text-[12.5px] text-muted">{d.span}</div>
                    <div className="mt-4 text-[13.5px] text-ink-soft">{d.tagline}</div>

                    <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-3">
                      {d.metrics.slice(0, 4).map((m) => (
                        <div key={m.label}>
                          <dt className="text-[10px] text-muted">{m.label}</dt>
                          <dd className="numeral mt-0.5 text-[13px]">{m.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>

                  <div className="md:col-span-8">
                    <p className="text-[14.5px] leading-[1.85] text-ink-soft">
                      {d.summary}
                    </p>
                    <blockquote
                      className="mt-5 border-l-2 pl-4 text-[15px] leading-relaxed"
                      style={{ borderColor: DOMAIN_META[d.slug].color }}
                    >
                      {d.thesis}
                    </blockquote>

                    <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line pt-4 text-[11.5px] text-muted">
                      <span>
                        分期 <span className="numeral text-ink">{d.periods.length}</span> 段
                      </span>
                      <span>
                        概念 <span className="numeral text-ink">{d.concepts.length}</span> 个
                      </span>
                      <span>
                        作品 <span className="numeral text-ink">{d.canon.length}</span> 部
                      </span>
                      <span>
                        研究 <span className="numeral text-ink">{list.length}</span> 篇
                      </span>
                      <Link
                        href={`/domains/${d.slug}`}
                        className="ml-auto eyebrow text-ink-soft transition-colors hover:text-ink"
                      >
                        进入门类 →
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
