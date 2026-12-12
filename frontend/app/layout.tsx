import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: {
    default: "回声研究院 · 古典 / 爵士 / 流行 / 创新音乐研究智库",
    template: "%s · 回声研究院",
  },
  description:
    "回声研究院是一家专注音乐研究的独立智库，覆盖古典音乐、爵士音乐、流行音乐与创新音乐四个门类，提供研究论文、流派谱系、跨世纪年表与术语词典。",
  keywords: [
    "音乐研究",
    "古典音乐",
    "爵士音乐",
    "流行音乐",
    "创新音乐",
    "音乐智库",
    "音乐史",
    "声音研究",
  ],
  authors: [{ name: "回声研究院 ECHO Institute" }],
  openGraph: {
    title: "回声研究院 · 音乐研究智库",
    description: "古典、爵士、流行与创新音乐的研究、谱系与年表。",
    type: "website",
    locale: "zh_CN",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen bg-paper text-ink antialiased">
        <div className="page-shell flex min-h-screen flex-col">
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
