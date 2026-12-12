import type { Metadata } from "next";
import Link from "next/link";
import { terms } from "@/content/glossary";
import { GlossaryExplorer } from "@/components/GlossaryExplorer";

export const metadata: Metadata = {
  title: "术语词典",
  description:
    "古典、爵士、流行与创新音乐的中英对照术语词典，含通用概念，共 50 余条。",
};

export default function GlossaryPage() {
  return (
    <div>
      <header className="border-b border-line">
        <div className="mx-auto max-w-[1240px] px-5 py-12 md:px-8 md:py-14">
          <div className="eyebrow text-muted">术语词典 / Glossary</div>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
            <h1 className="display text-[34px] leading-[1.2] md:text-[46px]">
              先统一词，
              <br className="hidden md:block" />
              再讨论音乐
            </h1>
            <div className="numeral text-[11px] text-muted">{terms.length} 个条目</div>
          </div>
          <p className="mt-5 max-w-[62ch] text-[13.5px] leading-relaxed text-ink-soft">
            同一概念在不同门类里常被赋予不同名称：古典称「织体」，爵士称「声部配置」，流行称「编曲层次」。
            词典给出统一的英文对应与门类归属，用于跨门类比较时对齐语义。
            释义刻意简短，只保留可操作的定义。
          </p>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[11.5px] text-muted">
            <span>通用 {terms.filter((t) => t.domain === "general").length}</span>
            <Link href="/domains/classical" className="hover:text-ink">
              古典 {terms.filter((t) => t.domain === "classical").length}
            </Link>
            <Link href="/domains/jazz" className="hover:text-ink">
              爵士 {terms.filter((t) => t.domain === "jazz").length}
            </Link>
            <Link href="/domains/pop" className="hover:text-ink">
              流行 {terms.filter((t) => t.domain === "pop").length}
            </Link>
            <Link href="/domains/innovation" className="hover:text-ink">
              创新 {terms.filter((t) => t.domain === "innovation").length}
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1240px] px-5 pb-20 md:px-8">
        <GlossaryExplorer />
      </div>
    </div>
  );
}
