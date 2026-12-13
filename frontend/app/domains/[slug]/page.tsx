import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { domains, getDomain } from "@/content/domains";
import { articles } from "@/content/articles";
import { DOMAIN_META } from "@/content/types";

export function generateStaticParams() {
  return domains.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const d = getDomain(slug);
  if (!d) return { title: "未找到门类" };
  return {
    title: `${d.name}研究`,
    description: `${d.tagline}：${d.summary.slice(0, 70)}…`,
  };
}

export default async function DomainPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const d = getDomain(slug);
  if (!d) notFound();

  const accent = DOMAIN_META[d.slug].color;
  const idx = domains.findIndex((x) => x.slug === d.slug);
  const prev = domains[(idx - 1 + domains.length) % domains.length];
  const next = domains[(idx + 1) % domains.length];
  const related = articles.filter((a) => a.domain === d.slug);

  return (
    <div>
      {/* 门类刊头 */}
      <header className="border-b border-line bg-surface/60">
        <div className="mx-auto max-w-[1240px] px-5 py-10 md:px-8 md:py-14">
          <nav className="flex items-center gap-2 text-[11px] text-muted">
            <Link href="/domains" className="hover:text-ink">
              四大门类
            </Link>
            <span>/</span>
            <span className="text-ink-soft">{d.name}</span>
          </nav>

          <div className="mt-7 grid gap-8 md:grid-cols-12 md:gap-12">
            <div className="md:col-span-7">
              <div className="flex items-baseline gap-3">
                <span className="numeral text-[12px]" style={{ color: accent }}>
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span className="eyebrow text-muted">{d.en}</span>
              </div>
              <h1 className="display mt-3 text-[40px] leading-[1.1] md:text-[60px]">
                {d.name}
              </h1>
              <p className="mt-3 text-[15px] text-ink-soft">{d.tagline}</p>
              <p className="lead-in mt-6 max-w-[52ch]">{d.summary}</p>
            </div>

            <div className="md:col-span-5">
              <dl className="grid grid-cols-2 gap-px border border-line bg-line">
                {d.metrics.map((m) => (
                  <div key={m.label} className="bg-paper p-4">
                    <dt className="eyebrow text-muted">{m.label}</dt>
                    <dd className="numeral mt-1.5 text-[17px] leading-tight">
                      {m.value}
                    </dd>
                    <dd className="mt-1 text-[11px] leading-snug text-muted">
                      {m.note}
                    </dd>
                  </div>
                ))}
              </dl>
              <div
                className="mt-4 border-l-2 pl-4 text-[14px] leading-relaxed text-ink-soft"
                style={{ borderColor: accent }}
              >
                <span className="eyebrow mr-2 text-muted">核心论点</span>
                {d.thesis}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* 分期 */}
      <section className="border-b border-line">
        <div className="mx-auto max-w-[1240px] px-5 py-12 md:px-8 md:py-14">
          <div className="flex items-end justify-between border-b border-ink pb-3">
            <div className="flex items-baseline gap-3">
              <span className="numeral text-[11px] text-muted">01</span>
              <h2 className="display text-[21px] md:text-[24px]">分期与转折</h2>
            </div>
            <span className="eyebrow hidden text-muted sm:block">
              {d.periods.length} 个阶段 · 按语法变化划分
            </span>
          </div>

          <ol className="mt-2">
            {d.periods.map((p, i) => (
              <li
                key={p.name}
                className="grid gap-2 border-b border-line py-5 md:grid-cols-12 md:gap-8 md:py-6"
              >
                <div className="md:col-span-3">
                  <div className="flex items-baseline gap-3">
                    <span className="numeral text-[10.5px] text-muted">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <div className="display text-[17px]">{p.name}</div>
                      <div className="numeral mt-1 text-[11px] text-muted">
                        {p.range}
                      </div>
                    </div>
                  </div>
                </div>
                <p className="md:col-span-9 text-[14.5px] leading-[1.85] text-ink-soft">
                  {p.desc}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 核心概念 */}
      <section className="border-b border-line bg-paper-deep/30">
        <div className="mx-auto max-w-[1240px] px-5 py-12 md:px-8 md:py-14">
          <div className="flex items-end justify-between border-b border-ink pb-3">
            <div className="flex items-baseline gap-3">
              <span className="numeral text-[11px] text-muted">02</span>
              <h2 className="display text-[21px] md:text-[24px]">核心概念</h2>
            </div>
            <Link href="/glossary" className="eyebrow text-muted hover:text-ink">
              全部术语 →
            </Link>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {d.concepts.map((c) => (
              <div key={c.name} className="border border-line bg-surface p-5">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="display text-[17px]">{c.name}</h3>
                  <span className="eyebrow text-[9px] text-muted">{c.en}</span>
                </div>
                <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">
                  {c.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 代表作品 */}
      <section className="border-b border-line">
        <div className="mx-auto max-w-[1240px] px-5 py-12 md:px-8 md:py-14">
          <div className="flex items-end justify-between border-b border-ink pb-3">
            <div className="flex items-baseline gap-3">
              <span className="numeral text-[11px] text-muted">03</span>
              <h2 className="display text-[21px] md:text-[24px]">关键作品</h2>
            </div>
            <span className="eyebrow hidden text-muted sm:block">
              作为机制证据，而非榜单
            </span>
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="data-table min-w-[680px]">
              <thead>
                <tr>
                  <th className="w-[42px]">#</th>
                  <th>作品</th>
                  <th className="w-[150px]">作者</th>
                  <th className="w-[110px]">年份</th>
                  <th>为什么在此</th>
                </tr>
              </thead>
              <tbody>
                {d.canon.map((w, i) => (
                  <tr key={w.title + w.year}>
                    <td className="numeral text-[11px] text-muted">
                      {String(i + 1).padStart(2, "0")}
                    </td>
                    <td className="text-[14.5px]">{w.title}</td>
                    <td className="text-[13.5px] text-ink-soft">{w.creator}</td>
                    <td className="numeral text-[12.5px] text-muted">{w.year}</td>
                    <td className="text-[13px] text-ink-soft">{w.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 听赏路径 */}
      <section className="border-b border-line">
        <div className="mx-auto max-w-[1240px] px-5 py-12 md:px-8 md:py-14">
          <div className="flex items-end justify-between border-b border-ink pb-3">
            <div className="flex items-baseline gap-3">
              <span className="numeral text-[11px] text-muted">04</span>
              <h2 className="display text-[21px] md:text-[24px]">听赏路径</h2>
            </div>
            <span className="eyebrow hidden text-muted sm:block">
              按目标而非按难度排列
            </span>
          </div>

          <div className="mt-7 grid gap-6 md:grid-cols-3">
            {d.listen.map((path) => (
              <div key={path.title} className="border border-line bg-surface p-5">
                <div className="eyebrow text-muted">Path</div>
                <h3 className="display mt-2 text-[19px]">{path.title}</h3>
                <p className="mt-1.5 text-[11.5px] text-muted">{path.audience}</p>
                <ol className="mt-4 space-y-4">
                  {path.steps.map((s, i) => (
                    <li key={s.work} className="flex gap-3">
                      <span
                        className="numeral mt-0.5 shrink-0 text-[10px]"
                        style={{ color: accent }}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <div>
                        <div className="text-[13.5px]">{s.work}</div>
                        <div className="mt-1 text-[12px] leading-relaxed text-muted">
                          {s.why}
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 开放问题 + 相关研究 */}
      <section>
        <div className="mx-auto max-w-[1240px] px-5 py-12 md:px-8 md:py-16">
          <div className="grid gap-12 md:grid-cols-12 md:gap-14">
            <div className="md:col-span-5">
              <div className="flex items-baseline gap-3 border-b border-ink pb-3">
                <span className="numeral text-[11px] text-muted">05</span>
                <h2 className="display text-[21px] md:text-[24px]">开放问题</h2>
              </div>
              <ul className="mt-5 space-y-5">
                {d.questions.map((q, i) => (
                  <li key={q} className="flex gap-3">
                    <span className="numeral shrink-0 text-[11px]" style={{ color: accent }}>
                      Q{i + 1}
                    </span>
                    <p className="text-[14px] leading-[1.8] text-ink-soft">{q}</p>
                  </li>
                ))}
              </ul>
              <p className="mt-6 border-t border-line pt-4 text-[11.5px] leading-relaxed text-muted">
                这些问题是本院当前选题的开放接口。若你有史料、数据或反驳意见，欢迎联系编辑部。
              </p>
            </div>

            <div className="md:col-span-7">
              <div className="flex items-end justify-between border-b border-ink pb-3">
                <div className="flex items-baseline gap-3">
                  <span className="numeral text-[11px] text-muted">06</span>
                  <h2 className="display text-[21px] md:text-[24px]">相关研究</h2>
                </div>
                <Link href="/research" className="eyebrow text-muted hover:text-ink">
                  文库 →
                </Link>
              </div>
              <ul>
                {related.length === 0 ? (
                  <li className="py-4 text-[13px] text-muted">
                    该门类的专题论文正在编写中。
                  </li>
                ) : (
                  related.map((a) => (
                    <li key={a.slug} className="border-b border-line">
                      <Link href={`/research/${a.slug}`} className="group block py-4">
                        <div className="flex flex-wrap items-center gap-x-3 text-[10px] text-muted">
                          <span className="eyebrow">{a.kind}</span>
                          <span className="numeral">{a.date}</span>
                          <span className="numeral">{a.reading} 分钟</span>
                        </div>
                        <h3 className="display mt-1.5 text-[18px] decoration-1 underline-offset-4 group-hover:underline">
                          {a.title}
                        </h3>
                        <p className="mt-1 text-[12.5px] text-muted">{a.subtitle}</p>
                      </Link>
                    </li>
                  ))
                )}
              </ul>

              {d.slug === "innovation" ? (
                <div className="mt-8 border border-ink bg-surface p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="eyebrow" style={{ color: accent }}>
                      LAB / 实验场
                    </div>
                    <span className="numeral text-[10.5px] text-muted">4 站 · 3 站在运行</span>
                  </div>
                  <h3 className="display mt-2 text-[18px]">创新音乐 Lab</h3>
                  <p className="mt-2 text-[12.5px] leading-[1.9] text-ink-soft">
                    本门类的判断靠能跑起来的工程，不靠转述。第一站是把「歌词 + 曲风」渲染成多轨歌曲的生成流水线
                    （已归档，推理环节当时是占位，这一点写在档案里）；其余三站做证据溯源、自评闭环与 MCP 接口。
                  </p>
                  <Link
                    href="/lab"
                    className="mt-3 inline-block text-[12.5px] underline decoration-line-strong underline-offset-4 hover:decoration-ink"
                  >
                    进去看每站做通了什么 →
                  </Link>
                </div>
              ) : null}

              <div className="mt-8 flex items-center justify-between border-t border-line pt-4">
                <Link href={`/domains/${prev.slug}`} className="group text-[12.5px]">
                  <span className="eyebrow block text-muted">上一门类</span>
                  <span className="mt-1 block group-hover:underline underline-offset-4">
                    ← {prev.name}
                  </span>
                </Link>
                <Link
                  href={`/domains/${next.slug}`}
                  className="group text-right text-[12.5px]"
                >
                  <span className="eyebrow block text-muted">下一门类</span>
                  <span className="mt-1 block group-hover:underline underline-offset-4">
                    {next.name} →
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
