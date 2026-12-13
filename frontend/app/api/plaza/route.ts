import { NextResponse } from "next/server";
import { ensureGuestId } from "@/lib/identity";
import { createThread, isDomain, listThreads } from "@/lib/plaza";
import { rateLimit } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const domainParam = url.searchParams.get("domain");
  const sort = url.searchParams.get("sort") === "hot" ? "hot" : "new";
  const domain = domainParam && isDomain(domainParam) ? domainParam : "all";
  const threads = await listThreads({ domain, sort });
  return NextResponse.json({ threads });
}

export async function POST(req: Request) {
  const uid = await ensureGuestId();
  if (!rateLimit(`thread:${uid}`, 5, 10 * 60 * 1000)) {
    return NextResponse.json({ error: "发帖过于频繁，请稍后再试" }, { status: 429 });
  }

  let payload: Record<string, unknown>;
  try {
    payload = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "请求格式不正确" }, { status: 400 });
  }

  try {
    const thread = await createThread({
      title: payload.title,
      body: payload.body,
      domain: payload.domain,
      authorName: payload.authorName,
      authorId: uid,
    });
    return NextResponse.json({ thread }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "发帖失败";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
