import type { Metadata } from "next";
import { timeline } from "@/content/timeline";
import { TimelineExplorer } from "@/components/TimelineExplorer";

export const metadata: Metadata = {
  title: "跨世纪年表",
  description:
    "从 900 年纽姆谱到 2025 年生成式音频：古典、爵士、流行与创新音乐的技术与制度事件年表。",
};

export default function TimelinePage() {
  return (
    <div>
      <header className="border-b border-line">
        <div className="mx-auto max-w-[1240px] px-5 py-12 md:px-8 md:py-14">
          <div className="eyebrow text-muted">跨世纪年表 / Timeline</div>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
            <h1 className="display text-[34px] leading-[1.2] md:text-[46px]">
              把四个门类
              <br className="hidden md:block" />
              放进同一条时间轴
            </h1>
            <div className="numeral text-[11px] text-muted">
              {timeline.length} 条事件 · 900 — 2025
            </div>
          </div>
          <p className="mt-5 max-w-[62ch] text-[13.5px] leading-relaxed text-ink-soft">
            年表只收录「改变了可能性边界」的事件：技术装置的出现、制度规则的变更、语法断裂的现场。
            作品首演仅在它能证明结构变化时入选。按门类筛选，可以看到四条线并不同步——
            当古典音乐正在处理调性危机时，爵士才刚要开始录音。
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-[1240px] px-5 pb-20 md:px-8">
        <TimelineExplorer />
      </div>
    </div>
  );
}
