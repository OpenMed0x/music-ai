import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-[1240px] px-5 py-24 md:px-8 md:py-32">
      <div className="eyebrow text-muted">404 / Not Found</div>
      <h1 className="display mt-4 text-[36px] leading-[1.15] md:text-[46px]">
        这一页没有收录。
      </h1>
      <p className="mt-4 max-w-[52ch] text-[14px] leading-relaxed text-ink-soft">
        可能链接已失效，或该条目仍在编写。可以回到首页，也可以从研究文库重新进入。
      </p>
      <div className="mt-8 flex flex-wrap gap-4">
        <Link
          href="/"
          className="border border-ink bg-ink px-4 py-2 text-[12.5px] text-paper transition-colors hover:bg-transparent hover:text-ink"
        >
          回到首页
        </Link>
        <Link
          href="/research"
          className="border border-line px-4 py-2 text-[12.5px] text-ink-soft transition-colors hover:border-ink hover:text-ink"
        >
          研究文库
        </Link>
      </div>
    </div>
  );
}
