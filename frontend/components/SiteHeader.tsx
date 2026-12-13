"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SearchDialog } from "./SearchDialog";

const NAV = [
  { href: "/domains", label: "四大门类", en: "Domains" },
  { href: "/research", label: "研究文库", en: "Research" },
  { href: "/atlas", label: "流派谱系", en: "Atlas" },
  { href: "/timeline", label: "跨世纪年表", en: "Timeline" },
  { href: "/glossary", label: "术语词典", en: "Glossary" },
  { href: "/assistant", label: "音乐助理", en: "Assistant" },
  { href: "/plaza", label: "讨论广场", en: "Plaza" },
  { href: "/lab", label: "实验室", en: "Lab" },
  { href: "/about", label: "关于本院", en: "About" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
      if (e.key === "/" && !(e.target instanceof HTMLInputElement)) {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(href + "/");

  return (
    <>
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[90] focus:bg-ink focus:px-3 focus:py-1.5 focus:text-paper"
      >
        跳至正文
      </a>
      <header className="sticky top-0 z-50 border-b border-ink bg-paper/97 backdrop-blur-[6px]">
        <div className="mx-auto max-w-[1240px] px-5 md:px-8">
          {/* 刊头信息条 */}
          <div className="flex h-9 items-center justify-between gap-4 border-b border-line text-muted">
            <div className="eyebrow truncate">
              ECHO INSTITUTE
              <span className="mx-2 text-line-strong">/</span>
              <span className="text-ink-soft">音乐研究智库</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="eyebrow hidden text-muted md:inline">
                第 07 期 · 2026 冬季
              </span>
              <button
                onClick={() => setOpen(true)}
                className="eyebrow flex items-center gap-1.5 text-ink-soft transition-colors hover:text-ink"
                aria-label="打开站内检索"
              >
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden>
                  <circle cx="7" cy="7" r="4.6" stroke="currentColor" strokeWidth="1.2" />
                  <path d="M10.6 10.6 L14 14" stroke="currentColor" strokeWidth="1.2" />
                </svg>
                检索
                <span className="numeral hidden border border-line px-1 text-[9px] sm:inline">
                  ⌘K
                </span>
              </button>
            </div>
          </div>

          {/* 刊名与导航 */}
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3 py-3.5">
            <Link href="/" className="group shrink-0">
              <div className="flex items-baseline gap-2.5">
                <span className="display text-[27px] md:text-[31px]">回声研究院</span>
                <span className="hidden text-[10.5px] uppercase tracking-[0.28em] text-muted sm:inline">
                  ECHO
                </span>
              </div>
              <div className="eyebrow mt-1 text-[9px] text-muted">
                Institute of Music Studies · Est. 2026
              </div>
            </Link>

            <nav aria-label="主导航" className="-mb-1 w-full overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:w-auto">
              <ul className="flex items-center gap-3 sm:gap-6">
                {NAV.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <li key={item.href} className="shrink-0">
                      <Link
                        href={item.href}
                        className={`group relative block pb-1.5 text-[11.5px] transition-colors sm:text-[13.5px] ${
                          active ? "text-ink" : "text-ink-soft hover:text-ink"
                        }`}
                      >
                        {item.label}
                        <span
                          className={`absolute bottom-0 left-0 h-[1.5px] bg-ink transition-all duration-300 ${
                            active ? "w-full" : "w-0 group-hover:w-full"
                          }`}
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>
        </div>
      </header>

      <SearchDialog open={open} onClose={() => setOpen(false)} />
    </>
  );
}
