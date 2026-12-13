import type { Metadata } from "next";
import Link from "next/link";
import { genres } from "@/content/atlas";
import { eras } from "@/content/timeline";
import { domains } from "@/content/domains";
import { DOMAIN_META } from "@/content/types";
import { AtlasGraph } from "@/components/AtlasGraph";

export const metadata: Metadata = {
  title: "流派谱系图",
  description:
    "从格里高利圣咏到生成式音频的流派继承关系图，按六个纪元排布，可交互查看父级与后继。",
};

export default function AtlasPage() {
  return (
    <div>
      <header className="border-b border-line">
        <div className="mx-auto max-w-[1240px] px-5 py-12 md:px-8 md:py-14">
          <div className="eyebrow text-muted">流派谱系 / Genre Atlas</div>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
            <h1 className="display text-[34px] leading-[1.2] md:text-[46px]">
              流派不是标签，
              <br className="hidden md:block" />
              是继承关系
            </h1>
            <div className="numeral text-[11px] text-muted">
              {genres.length} 个节点 · {eras.length} 个纪元 · {eras[0].range.split(" — ")[0]} — 至今
            </div>
          </div>
          <p className="mt-5 max-w-[62ch] text-[13.5px] leading-relaxed text-ink-soft">
            这张图不按「并列风格」排布，而按「谁从谁那里获得了什么」排布。
            连线表示可论证的继承：体裁形式、技术装置或组织方式的转移。
            同一时代的节点未必互相影响，跨纪元的连线才是谱系的主干。
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-[1240px] px-5 py-10 md:px-8">
        <AtlasGraph />

        <div className="mt-12 border-t border-ink pt-4">
          <div className="flex items-end justify-between">
            <h2 className="display text-[22px]">节点索引</h2>
            <span className="eyebrow text-muted">按门类分组</span>
          </div>

          <div className="mt-6 grid gap-8 md:grid-cols-2">
            {domains.map((d) => {
              const items = genres.filter((g) => g.domain === d.slug);
              return (
                <div key={d.slug}>
                  <div
                    className="flex items-baseline justify-between border-b pb-2"
                    style={{ borderColor: DOMAIN_META[d.slug].color }}
                  >
                    <h3 className="display text-[18px]">{d.name}</h3>
                    <span className="numeral text-[10.5px] text-muted">
                      {items.length} 个
                    </span>
                  </div>
                  <ul>
                    {items.map((g) => (
                      <li
                        key={g.id}
                        id={g.id}
                        className="scroll-mt-40 border-b border-line/70 py-2.5"
                      >
                        <div className="flex items-baseline justify-between gap-3">
                          <span className="text-[13.5px]">{g.name}</span>
                          <span className="numeral shrink-0 text-[9.5px] text-muted">
                            {eras[g.era].range}
                          </span>
                        </div>
                        <div className="eyebrow mt-0.5 text-[8.5px] text-muted">
                          {g.en}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-10 border border-line bg-paper-deep/40 p-5">
          <div className="eyebrow text-muted">编图说明</div>
          <p className="mt-2 max-w-[80ch] text-[12.5px] leading-relaxed text-ink-soft">
            谱系图刻意排除了「近似」与「同期」关系：两个流派风格相似但无技术或人员传承，则不连线。
            节点收录标准是「在某一门类内部形成了一个可被后继者继承的装置」——因此先锋个案（如单件作品式的实验）
            不入图，只入年表。索引中的门类归属按主要实践领域划分，跨界节点取其主要制度归属。
          </p>
        </div>
      </div>
    </div>
  );
}
