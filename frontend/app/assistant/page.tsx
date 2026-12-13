import type { Metadata } from "next";
import { AssistantConsole } from "@/components/AssistantConsole";
import { agendaStats, listAgenda } from "@/lib/agenda";
import { llmStatus } from "@/lib/llm";
import { chunks } from "@/lib/rag";
import { domains } from "@/content/domains";
import { MetricStrip } from "@/components/ui";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "音乐 AI 助理 · 回声研究院",
  description:
    "基于本地 Qwen 模型的音乐研究助理：只依据本院文献作答，标注证据编号，并对每次回答做自评，把缺口写进研究议程。",
};

export default async function AssistantPage() {
  const [entries, stats, status] = await Promise.all([listAgenda({ limit: 12 }), agendaStats(), llmStatus()]);

  const suggestions = [
    ...domains.flatMap((d) => d.questions.slice(0, 1)),
    "四个门类在评价标准上最本质的差别是什么？",
  ].slice(0, 6);

  return (
    <div className="mx-auto max-w-[1240px] px-5 pb-24 md:px-8">
      <header className="border-b border-ink pb-8 pt-10 md:pt-14">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div className="eyebrow text-muted">AI ASSISTANT / 本地推理</div>
          <div className="eyebrow text-muted">不联网 · 内容不出本机</div>
        </div>
        <h1 className="display mt-4 text-[32px] leading-[1.2] md:text-[46px]">
          把问题写成
          <br className="hidden md:block" />
          可被检索的样子
        </h1>
        <p className="mt-5 max-w-[62ch] text-[15px] leading-[1.95] text-ink-soft">
          助理跑在本机的 Qwen 模型上，接的不是互联网，而是本院
          <span className="numeral"> {chunks.length} </span>
          个内容片段：门类档案、文献分节、谱系节点、年表与词典。
          每个判断都会标出来源编号，答完它还会给自己打分，把答不好的地方写进研究议程。
        </p>

        <div className="mt-8">
          <MetricStrip
            items={[
              { label: "推理模型", value: status.model, note: status.available ? "本地在线" : "未就绪，降级为检索" },
              { label: "检索片段", value: String(chunks.length), note: "每次召回 6 条" },
              { label: "研究议程", value: `${stats.open} 待办`, note: `共 ${stats.total} 条，${stats.rsi} 条由自评产生` },
              { label: "平均覆盖度", value: String(stats.avgCoverage), note: "自评给出的证据支撑度" },
            ]}
          />
        </div>
      </header>

      <div className="pt-10">
        <AssistantConsole
          initialAgenda={entries}
          initialStatus={{
            available: status.available,
            model: status.model,
            provider: status.provider,
            reason: status.reason ?? null,
          }}
          suggestions={suggestions}
          stats={stats}
        />
      </div>
    </div>
  );
}
