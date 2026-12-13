import { DOMAIN_META, type DomainSlug } from "@/content/types";

export function Eyebrow({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`eyebrow text-muted ${className}`}>{children}</div>
  );
}

export function DomainTag({
  domain,
  size = "sm",
}: {
  domain: DomainSlug | "cross";
  size?: "sm" | "xs";
}) {
  const meta = DOMAIN_META[domain];
  return (
    <span
      className={`inline-flex items-center gap-1.5 font-sans uppercase tracking-[0.14em] ${
        size === "xs" ? "text-[9.5px]" : "text-[10.5px]"
      }`}
      style={{ color: meta.color }}
    >
      <span
        className="inline-block h-[5px] w-[5px] rounded-full"
        style={{ backgroundColor: meta.color }}
        aria-hidden
      />
      {meta.name}
    </span>
  );
}

export function Rule({ className = "" }: { className?: string }) {
  return <hr className={`border-0 border-t border-line ${className}`} />;
}

export function SectionHead({
  index,
  title,
  aside,
}: {
  index: string;
  title: string;
  aside?: React.ReactNode;
}) {
  return (
    <div className="flex items-end justify-between gap-4 border-b border-ink pb-3">
      <div className="flex items-baseline gap-3">
        <span className="numeral text-[11px] text-muted">{index}</span>
        <h2 className="display text-[20px] md:text-[23px]">{title}</h2>
      </div>
      {aside ? <div className="hidden sm:block shrink-0">{aside}</div> : null}
    </div>
  );
}

export function MetricStrip({
  items,
  cols = 4,
}: {
  items: { label: string; value: string; note?: string }[];
  /** 窄栏里用 2 列，避免四列把说明文字挤成竖条 */
  cols?: 2 | 3 | 4;
}) {
  return (
    <dl
      className={`grid grid-cols-2 gap-px bg-line border border-line ${
        cols === 4 ? "md:grid-cols-4" : cols === 3 ? "md:grid-cols-3" : ""
      }`}
    >
      {items.map((m) => (
        <div key={m.label} className="bg-surface p-4 md:p-5">
          <dt className="eyebrow text-muted">{m.label}</dt>
          <dd className="numeral mt-2 text-[19px] leading-tight">{m.value}</dd>
          {m.note ? (
            <dd className="mt-1 text-[12px] leading-relaxed text-muted">{m.note}</dd>
          ) : null}
        </div>
      ))}
    </dl>
  );
}
