import { Fragment, type ReactNode } from "react";

function inline(text: string, keyPrefix: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={`${keyPrefix}-b${i}`}>{part.slice(2, -2)}</strong>;
    }
    return <Fragment key={`${keyPrefix}-t${i}`}>{part}</Fragment>;
  });
}

export function Prose({
  body,
  className = "",
}: {
  body: string;
  className?: string;
}) {
  const paragraphs = body.split(/\n{2,}/).filter((p) => p.trim().length > 0);
  return (
    <div className={`article-prose ${className}`}>
      {paragraphs.map((p, i) => (
        <p key={i}>{inline(p.trim(), `p${i}`)}</p>
      ))}
    </div>
  );
}

export function ProseInline({ text }: { text: string }) {
  return <>{inline(text, "i")}</>;
}
