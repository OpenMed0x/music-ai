import Link from "next/link";
import { domains } from "@/content/domains";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-ink bg-paper-deep/60">
      <div className="mx-auto max-w-[1240px] px-5 md:px-8 py-12">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <div className="display text-[22px]">回声研究院</div>
            <div className="eyebrow mt-1.5 text-muted">
              ECHO INSTITUTE OF MUSIC STUDIES
            </div>
            <p className="mt-4 max-w-[32ch] text-[13px] leading-relaxed text-ink-soft">
              独立音乐研究机构。以史料、分析与实验三条路径，研究音乐如何被创作、被记录、被分发与被聆听。
            </p>
            <p className="mt-4 text-[11px] text-muted">
              本站内容采用 CC BY-NC-SA 4.0 许可，转载请注明出处与链接。
            </p>
          </div>

          <div>
            <div className="eyebrow mb-3 text-muted">研究门类</div>
            <ul className="space-y-2 text-[13px]">
              {domains.map((d) => (
                <li key={d.slug}>
                  <Link
                    href={`/domains/${d.slug}`}
                    className="text-ink-soft transition-colors hover:text-ink hover:underline underline-offset-4"
                  >
                    {d.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="eyebrow mb-3 text-muted">研究工具</div>
            <ul className="space-y-2 text-[13px]">
              {[
                { href: "/research", label: "研究文库" },
                { href: "/atlas", label: "流派谱系图" },
                { href: "/timeline", label: "跨世纪年表" },
                { href: "/glossary", label: "术语词典" },
                { href: "/assistant", label: "音乐 AI 助理" },
                { href: "/plaza", label: "讨论广场" },
                { href: "/lab", label: "创新音乐 Lab" },
              ].map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-ink-soft transition-colors hover:text-ink hover:underline underline-offset-4"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="eyebrow mb-3 text-muted">本院</div>
            <ul className="space-y-2 text-[13px]">
              <li>
                <Link href="/about" className="text-ink-soft hover:text-ink hover:underline underline-offset-4">
                  使命与方法
                </Link>
              </li>
              <li>
                <Link href="/about#citation" className="text-ink-soft hover:text-ink hover:underline underline-offset-4">
                  引用规范
                </Link>
              </li>
              <li>
                <Link href="/about#contact" className="text-ink-soft hover:text-ink hover:underline underline-offset-4">
                  联系与合作
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-line pt-4 text-[10.5px] text-muted sm:flex-row sm:items-center sm:justify-between">
          <span className="eyebrow">© 2026 ECHO INSTITUTE · 非营利研究项目</span>
          <span className="numeral">
            古典 · 爵士 · 流行 · 创新 —— 四种制度，一种问题
          </span>
        </div>
      </div>
    </footer>
  );
}
