import type { Metadata } from "next";
import Link from "next/link";
import { labs, labRules } from "@/content/labs";
import { MetricStrip } from "@/components/ui";

export const metadata: Metadata = {
  title: "创新音乐 Lab · 回声研究院",
  description:
    "本院创新音乐门类的实验场：AI 音乐制作的生成流水线、可溯源的研究助理、自评闭环与 MCP 接口。每个实验都标明哪些环节真的跑通了、哪些当时是占位。",
};

const STATUS_COLOR: Record<string, string> = {
  在运行: "var(--accent-innovation)",
  已归档: "var(--muted)",
  规划中: "var(--accent-jazz)",
};

const running = labs.filter((l) => l.status === "在运行").length;

export default function LabPage() {
  return (
    <div className="mx-auto max-w-[1240px] px-5 pb-24 md:px-8">
      <header className="border-b border-ink pb-8 pt-10 md:pt-14">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div className="eyebrow text-muted">INNOVATION LAB / 创新音乐实验室</div>
          <div className="numeral flex items-center gap-4 text-[11px] text-muted">
            <span>{labs.length} 个实验站</span>
            <span>{running} 站在运行</span>
            <span>1 站归档</span>
          </div>
        </div>

        <h1 className="display mt-4 text-[32px] leading-[1.2] md:text-[46px]">
          把音乐做成
          <br className="hidden md:block" />
          可复现的实验
        </h1>
        <p className="mt-5 max-w-[64ch] text-[15px] leading-[1.95] text-ink-soft">
          创新音乐门类的判断不靠转述文献支撑，而靠能跑起来的工程。这里是本院做实验的地方：
          第一站是把「歌词 + 曲风」渲染成多轨歌曲的生成流水线，此后三站分别解决证据溯源、自评闭环与对外接口。
          每一站都写清楚 <span className="text-ink">做通了什么</span> 与{" "}
          <span className="text-ink">当时是占位的是什么</span>——归档不等于粉饰。
        </p>

        <nav aria-label="实验站索引" className="mt-7 flex flex-wrap gap-2">
          {labs.map((lab) => (
            <a
              key={lab.id}
              href={`#${lab.id}`}
              className="group flex items-center gap-2 border border-line px-3 py-1.5 text-[12px] text-ink-soft transition-colors hover:border-ink hover:text-ink"
            >
              <span className="numeral text-[10px] text-muted">{lab.code}</span>
              <span>{lab.name}</span>
              <span
                className="inline-block h-[5px] w-[5px] rounded-full"
                style={{ backgroundColor: STATUS_COLOR[lab.status] }}
                aria-hidden
              />
            </a>
          ))}
        </nav>
      </header>

      {/* 实验守则 */}
      <section className="border-b border-line py-10 md:py-12">
        <div className="grid gap-8 md:grid-cols-3 md:gap-10">
          {labRules.map((r, i) => (
            <div key={r.title}>
              <div className="flex items-baseline gap-2.5">
                <span className="numeral text-[11px] text-muted">0{i + 1}</span>
                <h2 className="display text-[16px]">{r.title}</h2>
              </div>
              <p className="mt-2.5 text-[13px] leading-[1.85] text-ink-soft">{r.body}</p>
            </div>
          ))}
        </div>
      </section>

      {labs.map((lab, idx) => (
        <section
          key={lab.id}
          id={lab.id}
          className="scroll-mt-[132px] border-b border-line py-12 md:py-16"
        >
          {/* 站头 */}
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
            <div className="flex items-baseline gap-3">
              <span className="numeral text-[11px] text-muted">{lab.code}</span>
              <span className="text-line-strong">/</span>
              <span className="eyebrow" style={{ color: STATUS_COLOR[lab.status] }}>
                {lab.status}
              </span>
              <span className="numeral text-[10.5px] text-muted">{lab.period}</span>
            </div>
            <span className="eyebrow text-muted">
              0{idx + 1} / 0{labs.length}
            </span>
          </div>

          <h2 className="display mt-3 text-[25px] leading-[1.35] text-balance md:text-[34px]">
            {lab.name}
          </h2>
          <div className="eyebrow mt-2 text-muted">{lab.en}</div>

          <p
            className="display mt-6 max-w-[30ch] border-l-2 pl-4 text-[17px] leading-[1.6] md:text-[19px]"
            style={{ borderColor: STATUS_COLOR[lab.status] }}
          >
            {lab.thesis}
          </p>

          <div className="mt-6 grid gap-10 md:mt-8 md:grid-cols-12 md:gap-12">
            <div className="min-w-0 md:col-span-7">
              <p className="text-[14.5px] leading-[1.95] text-ink-soft">{lab.summary}</p>

              <div className="mt-6 flex flex-wrap gap-1.5">
                {lab.stack.map((s) => (
                  <span
                    key={s}
                    className="border border-line px-2 py-1 text-[11px] text-ink-soft"
                  >
                    {s}
                  </span>
                ))}
              </div>

              {lab.artifacts?.length ? (
                <div className="mt-7 border-t border-line pt-4">
                  <div className="eyebrow text-muted">留档</div>
                  <ul className="mt-2.5 space-y-2">
                    {lab.artifacts.map((a) => {
                      const inner = (
                        <>
                          <span className="text-[12.5px] underline decoration-line-strong underline-offset-4">
                            {a.label}
                          </span>
                          <span className="text-[11.5px] text-muted">— {a.note}</span>
                        </>
                      );
                      return (
                        <li key={a.label} className="text-ink-soft">
                          {a.external ? (
                            <a
                              href={a.href}
                              target="_blank"
                              rel="noreferrer"
                              className="hover:text-ink"
                            >
                              {inner}
                            </a>
                          ) : (
                            <Link href={a.href} className="hover:text-ink">
                              {inner}
                            </Link>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : null}
            </div>

            <div className="min-w-0 md:col-span-5">
              <MetricStrip items={lab.metrics} cols={2} />
            </div>
          </div>

          {/* 流水线 */}
          <div className="mt-10 md:mt-12">
            <div className="flex items-end justify-between border-b border-ink pb-2.5">
              <h3 className="display text-[17px] md:text-[19px]">链路</h3>
              <span className="eyebrow text-muted">实线为真跑通 · 空心为占位</span>
            </div>
            <ol className="mt-1 grid gap-px border border-line bg-line md:grid-cols-3">
              {lab.steps.map((step, i) => (
                <li key={step.label} className="min-w-0 bg-surface p-4 md:p-5">
                  <div className="flex items-center gap-2">
                    <span
                      className="inline-block h-[7px] w-[7px] rounded-full"
                      style={{
                        backgroundColor: step.real ? "var(--ink)" : "transparent",
                        border: step.real ? "none" : "1.2px solid var(--accent-pop)",
                      }}
                      aria-hidden
                    />
                    <span className="numeral text-[10.5px] text-muted">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="text-[13.5px] text-ink">{step.label}</span>
                    {!step.real ? (
                      <span className="eyebrow ml-auto text-[9px]" style={{ color: "var(--accent-pop)" }}>
                        占位
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-2 text-[12.5px] leading-[1.8] text-ink-soft">{step.detail}</p>
                </li>
              ))}
            </ol>
          </div>

          {/* 真做 / 占位 */}
          <div className="mt-10 grid gap-8 md:mt-12 md:grid-cols-2 md:gap-10">
            <div className="min-w-0">
              <div className="flex items-baseline justify-between border-b border-ink pb-2.5">
                <h3 className="display text-[17px]">做通了</h3>
                <span className="numeral text-[11px] text-muted">{lab.built.length}</span>
              </div>
              <ul className="divide-y divide-line">
                {lab.built.map((b) => (
                  <li key={b} className="flex gap-2.5 py-3 text-[13px] leading-[1.8] text-ink-soft">
                    <span className="mt-[7px] inline-block h-[4px] w-[4px] shrink-0 rounded-full bg-ink" aria-hidden />
                    <span className="min-w-0">{b}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="min-w-0">
              <div className="flex items-baseline justify-between border-b border-ink pb-2.5">
                <h3 className="display text-[17px]">当时是占位</h3>
                <span className="numeral text-[11px] text-muted">{lab.stubbed.length}</span>
              </div>
              <ul className="divide-y divide-line">
                {lab.stubbed.map((s) => (
                  <li key={s} className="flex gap-2.5 py-3 text-[13px] leading-[1.8] text-muted">
                    <span
                      className="mt-[6px] inline-block h-[5px] w-[5px] shrink-0 rounded-full border"
                      style={{ borderColor: "var(--accent-pop)" }}
                      aria-hidden
                    />
                    <span className="min-w-0">{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 结论 */}
          <div className="mt-10 md:mt-12">
            <div className="flex items-end justify-between border-b border-ink pb-2.5">
              <h3 className="display text-[17px] md:text-[19px]">这一站留下的结论</h3>
              <span className="eyebrow hidden text-muted sm:block">写给下一站</span>
            </div>
            <ol className="mt-4 grid gap-5 md:grid-cols-2 md:gap-x-10">
              {lab.lessons.map((l, i) => (
                <li key={l} className="flex gap-3">
                  <span className="numeral shrink-0 text-[11px] text-muted">L{i + 1}</span>
                  <p className="min-w-0 text-[13.5px] leading-[1.9] text-ink-soft">{l}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ))}

      {/* 复现 */}
      <section className="py-12 md:py-16">
        <div className="flex items-baseline justify-between border-b border-ink pb-3">
          <h2 className="display text-[21px] md:text-[24px]">怎么自己跑一遍</h2>
          <span className="eyebrow text-muted">REPRODUCE</span>
        </div>

        <div className="mt-6 grid gap-8 md:grid-cols-2 md:gap-12">
          <div className="min-w-0">
            <div className="eyebrow text-muted">站点与助理</div>
            <pre className="mt-2.5 overflow-x-auto border border-line bg-surface p-3.5 text-[12px] leading-[1.9] text-ink-soft">
              <code>{`cd frontend
npm install
npm run dev      # http://localhost:3000
# 可选：本地推理
ollama serve
ollama pull qwen3.5`}</code>
            </pre>
            <p className="mt-2.5 text-[11.5px] leading-relaxed text-muted">
              推理服务不在线也能跑：助理会降级成检索式作答，并在答案上方注明原因。
            </p>
          </div>

          <div className="min-w-0">
            <div className="eyebrow text-muted">MCP 接口</div>
            <pre className="mt-2.5 overflow-x-auto border border-line bg-surface p-3.5 text-[12px] leading-[1.9] text-ink-soft">
              <code>{`cd mcp
npm install
npm test             # 冒烟：握手 + 11 个工具
npm start            # stdio
npm run start:http   # Streamable HTTP`}</code>
            </pre>
            <p className="mt-2.5 text-[11.5px] leading-relaxed text-muted">
              需要 Node 22.18 以上（直接 import .ts 类型剥离）。HTTP 模式默认只绑 127.0.0.1。
            </p>
          </div>
        </div>

        <div className="mt-8 border border-line bg-surface p-5">
          <div className="eyebrow text-muted">归档说明 · LAB-01</div>
          <p className="mt-2 text-[12.5px] leading-[1.9] text-ink-soft">
            那一站交付的 93MB 音频是公开样片，不是生成结果，已随归档清理，不留在仓库里充数。
            源码（<span className="numeral">legacy/yue-backend</span>）完整保留：流水线怎么搭的，就是这一站唯一的价值。
            若要把推论模型真正接上，替换点是 <span className="numeral">tasks.py</span> 里的推理函数，其余四层不需要改。
          </p>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line pt-4">
          <Link href="/domains/innovation" className="eyebrow text-ink-soft hover:text-ink">
            ← 回到创新音乐门类
          </Link>
          <Link href="/assistant" className="eyebrow text-ink-soft hover:text-ink">
            LAB-02/03 · 去问助理
          </Link>
          <Link href="/plaza" className="eyebrow text-ink-soft hover:text-ink">
            在广场质疑这些结论
          </Link>
        </div>
      </section>
    </div>
  );
}
