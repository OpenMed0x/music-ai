import type { Metadata } from "next";
import { articles } from "@/content/articles";
import { ResearchBrowser } from "@/components/ResearchBrowser";

export const metadata: Metadata = {
  title: "研究文库",
  description:
    "回声研究院研究文库：按门类与体裁筛选的论文、札记与数据报告，附摘要、关键词与参考文献。",
};

export default function ResearchPage() {
  const papers = articles.filter((a) => a.kind === "论文").length;
  const notes = articles.filter((a) => a.kind === "札记").length;

  return (
    <div>
      <header className="border-b border-line">
        <div className="mx-auto max-w-[1240px] px-5 py-12 md:px-8 md:py-14">
          <div className="eyebrow text-muted">研究文库 / Research Library</div>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
            <h1 className="display text-[34px] leading-[1.2] md:text-[46px]">
              把结论写成
              <br className="hidden md:block" />
              可被反驳的句子
            </h1>
            <div className="flex gap-6 text-[11px] text-muted">
              <div>
                <div className="numeral text-[20px] leading-none text-ink">
                  {articles.length}
                </div>
                <div className="mt-1">篇文献</div>
              </div>
              <div>
                <div className="numeral text-[20px] leading-none text-ink">{papers}</div>
                <div className="mt-1">篇论文</div>
              </div>
              <div>
                <div className="numeral text-[20px] leading-none text-ink">{notes}</div>
                <div className="mt-1">篇札记</div>
              </div>
            </div>
          </div>
          <p className="mt-5 max-w-[62ch] text-[13.5px] leading-relaxed text-ink-soft">
            文库按门类与体裁组织。论文给出定义、论证与参考文献；札记篇幅更短，用于提出一个尚未闭合的观察；
            数据条目以可复核的指标为主。所有条目均可通过站内检索（⌘K）跨门类查找。
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-[1240px] px-5 pb-16 md:px-8">
        <ResearchBrowser items={articles} />
      </div>
    </div>
  );
}
