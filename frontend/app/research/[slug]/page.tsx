import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { articles, getArticle } from "@/content/articles";
import { DOMAIN_META } from "@/content/types";
import { Prose } from "@/components/Prose";

export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const a = getArticle(slug);
  if (!a) return { title: "未找到文献" };
  return {
    title: a.title,
    description: a.abstract.slice(0, 110),
    keywords: a.keywords,
    openGraph: { title: a.title, description: a.abstract.slice(0, 110) },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const a = getArticle(slug);
  if (!a) notFound();

  const accent = DOMAIN_META[a.domain].color;
  const index = articles.findIndex((x) => x.slug === a.slug);
  const prev = articles[(index - 1 + articles.length) % articles.length];
  const next = articles[(index + 1) % articles.length];
  const sameDomain = articles.filter(
    (x) => x.domain === a.domain && x.slug !== a.slug
  );
  const more = (sameDomain.length > 0 ? sameDomain : articles.filter((x) => x.slug !== a.slug)).slice(0, 3);

  return (
    <article>
      <header className="border-b border-line">
        <div className="mx-auto max-w-[1240px] px-5 py-10 md:px-8 md:py-14">
          <nav className="flex flex-wrap items-center gap-2 text-[11px] text-muted">
            <Link href="/research" className="hover:text-ink">
              研究文库
            </Link>
            <span>/</span>
            {a.domain !== "cross" ? (
              <>
                <Link href={`/domains/${a.domain}`} className="hover:text-ink">
                  {DOMAIN_META[a.domain].name}
                </Link>
                <span>/</span>
              </>
            ) : null}
            <span className="text-ink-soft">{a.kind}</span>
          </nav>

          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <span className="eyebrow text-[9.5px]" style={{ color: accent }}>
              {DOMAIN_META[a.domain].name} · {a.kind}
            </span>
            <span className="numeral text-[10.5px] text-muted">
              第 {String(index + 1).padStart(2, "0")} 号 · {a.date}
            </span>
            <span className="numeral text-[10.5px] text-muted">
              约 {a.reading} 分钟阅读
            </span>
          </div>

          <h1 className="display mt-4 text-balance text-[27px] leading-[1.25] md:text-[42px] md:leading-[1.2]">
            {a.title}
          </h1>
          <p className="mt-3 max-w-[52ch] text-[15px] leading-relaxed text-ink-soft">
            {a.subtitle}
          </p>

          <div className="mt-8 grid gap-8 md:grid-cols-12">
            <div className="md:col-span-7">
              <div className="border-l-2 pl-4" style={{ borderColor: accent }}>
                <div className="eyebrow text-muted">摘要 / Abstract</div>
                <p className="mt-2 text-[13.5px] leading-[1.85] text-ink-soft">
                  {a.abstract}
                </p>
              </div>
            </div>
            <div className="md:col-span-5 md:pl-6">
              <div className="eyebrow text-muted">关键词 / Keywords</div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {a.keywords.map((k) => (
                  <span key={k} className="border border-line bg-surface px-2 py-0.5 text-[11px]">
                    {k}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1240px] px-5 py-10 md:px-8 md:py-14">
        <div className="grid gap-12 md:grid-cols-12 md:gap-14">
          {/* 目录 */}
          <aside className="md:col-span-3">
            <div className="md:sticky md:top-[136px]">
              <div className="eyebrow border-b border-ink pb-2 text-muted">本文目录</div>
              <ol className="mt-3 space-y-2.5">
                {a.sections.map((s, i) => (
                  <li key={s.heading}>
                    <a
                      href={`#s${i}`}
                      className="group flex gap-2 text-[12.5px] leading-snug text-ink-soft hover:text-ink"
                    >
                      <span className="numeral shrink-0 text-[10px] text-muted">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="group-hover:underline underline-offset-4">
                        {s.heading.replace(/^[一二三四五六七八九十]+、/, "")}
                      </span>
                    </a>
                  </li>
                ))}
              </ol>

              <div className="mt-8 border border-line bg-surface p-4">
                <div className="eyebrow text-muted">引用本文</div>
                <p className="mt-2 text-[11.5px] leading-relaxed text-ink-soft">
                  回声研究院（2026）.〈{a.title}〉.《回声研究院研究文库》.
                  <span className="numeral break-all"> /research/{a.slug}</span>
                </p>
                <div className="mt-3 border-t border-line pt-2 text-[10.5px] text-muted">
                  CC BY-NC-SA 4.0 · 非商业引用请保留出处
                </div>
              </div>
            </div>
          </aside>

          {/* 正文 */}
          <div className="md:col-span-9">
            <div className="max-w-[70ch]">
              {a.sections.map((s, i) => (
                <section key={s.heading} id={`s${i}`} className="scroll-mt-40">
                  <h2 className="display mt-2 mb-4 flex items-baseline gap-3 text-[22px] md:text-[25px]">
                    <span className="numeral text-[10.5px] font-normal text-muted">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {s.heading.replace(/^[一二三四五六七八九十]+、/, "")}
                  </h2>
                  <Prose body={s.body} className={i === 0 ? "[&>p:first-child]:!text-[18.5px] [&>p:first-child]:!text-ink-soft" : ""} />
                  {i < a.sections.length - 1 ? (
                    <hr className="my-9 border-0 border-t border-line" />
                  ) : null}
                </section>
              ))}

              {a.footnote ? (
                <div className="mt-10 border border-line bg-paper-deep/50 p-4">
                  <div className="eyebrow text-muted">附注</div>
                  <p className="mt-2 text-[12.5px] leading-relaxed text-ink-soft">
                    {a.footnote}
                  </p>
                </div>
              ) : null}

              <div className="mt-10 border-t border-ink pt-5">
                <div className="eyebrow text-muted">参考文献 / References</div>
                <ol className="mt-3 space-y-2">
                  {a.references.map((r, i) => (
                    <li key={r} className="flex gap-2.5 text-[12.5px] leading-relaxed text-ink-soft">
                      <span className="numeral shrink-0 text-[10px] text-muted">
                        [{i + 1}]
                      </span>
                      <span>{r}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            {/* 前后篇 */}
            <div className="mt-12 grid gap-4 border-t border-line pt-6 sm:grid-cols-2">
              <Link href={`/research/${prev.slug}`} className="group border border-line p-4 transition-colors hover:border-line-strong">
                <div className="eyebrow text-muted">上一篇</div>
                <div className="mt-1.5 text-[14px] group-hover:underline underline-offset-4">
                  ← {prev.title}
                </div>
              </Link>
              <Link href={`/research/${next.slug}`} className="group border border-line p-4 text-right transition-colors hover:border-line-strong">
                <div className="eyebrow text-muted">下一篇</div>
                <div className="mt-1.5 text-[14px] group-hover:underline underline-offset-4">
                  {next.title} →
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* 延伸阅读 */}
      <section className="border-t border-line bg-paper-deep/30">
        <div className="mx-auto max-w-[1240px] px-5 py-12 md:px-8">
          <div className="flex items-end justify-between border-b border-ink pb-3">
            <h2 className="display text-[20px]">延伸阅读</h2>
            <Link href="/research" className="eyebrow text-muted hover:text-ink">
              全部文献 →
            </Link>
          </div>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {more.map((m) => (
              <Link
                key={m.slug}
                href={`/research/${m.slug}`}
                className="card-lift group border border-line bg-surface p-5"
              >
                <div className="eyebrow text-[9px]" style={{ color: DOMAIN_META[m.domain].color }}>
                  {DOMAIN_META[m.domain].name} · {m.kind}
                </div>
                <h3 className="display mt-2.5 text-[17px] group-hover:underline underline-offset-4">
                  {m.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-[12.5px] leading-relaxed text-ink-soft">
                  {m.abstract}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </article>
  );
}
