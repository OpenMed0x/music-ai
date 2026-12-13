import type { Metadata } from "next";
import { PlazaBoard } from "@/components/PlazaBoard";
import { listThreads, PAGE_SIZE, plazaStats } from "@/lib/plaza";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "音乐讨论广场 · 回声研究院",
  description:
    "把命题摆上桌：四个门类的听众、乐手与研究者在此互相反驳。帖子按门类归档，赞同的是命题值得讨论，不是同意结论。",
};

export default async function PlazaPage() {
  const [firstPage, stats] = await Promise.all([listThreads({ limit: PAGE_SIZE }), plazaStats()]);

  return (
    <div className="mx-auto max-w-[1240px] px-5 pb-24 md:px-8">
      <header className="border-b border-ink pb-8 pt-10 md:pt-14">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div className="eyebrow text-muted">DISCUSSION / 广场</div>
          <div className="numeral flex items-center gap-4 text-[11px] text-muted">
            <span>{stats.threads} 命题</span>
            <span>{stats.replies} 回应</span>
            <span>{stats.authors} 位发言者</span>
          </div>
        </div>
        <h1 className="display mt-4 text-[32px] leading-[1.2] md:text-[46px]">
          把命题摆上桌，
          <br className="hidden md:block" />
          等人来反驳
        </h1>
        <p className="mt-5 max-w-[62ch] text-[15px] leading-[1.95] text-ink-soft">
          这里不收集「好听/难听」的感想，只收可被反驳的判断：说出你的立场、给出依据、指出你希望被挑战的地方。
          发帖无需注册，署名只存在你自己的浏览器里；自己的帖子 30 分钟内可改，随时可删。
        </p>
      </header>

      <PlazaBoard initialPage={firstPage} />
    </div>
  );
}
