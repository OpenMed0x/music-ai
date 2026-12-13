import { NextResponse } from "next/server";
import { ensureGuestId } from "@/lib/identity";
import { createThread, isDomain, listThreads, PAGE_SIZE } from "@/lib/plaza";
import { rateLimit } from "@/lib/store";

export const dynamic = "force-dynamic";

/** 分页列表：默认每页 12 条，按 offset 往后翻；返回 total 供前端显示进度 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const domainParam = url.searchParams.get("domain");
  const sort = url.searchParams.get("sort") === "hot" ? "hot" : "new";
  const domain = domainParam && isDomain(domainParam) ? domainParam : "all";
  const pageSize = Number(url.searchParams.get("pageSize") ?? PAGE_SIZE);
  const rawOffset = Number(url.searchParams.get("offset") ?? 0);
  // 兼容 page 参数：?page=2 等价于 offset=(page-1)*pageSize
  const page = Number(url.searchParams.get("page") ?? 0);
  const offset = Number.isFinite(rawOffset) && rawOffset > 0
    ? Math.floor(rawOffset)
    : Number.isFinite(page) && page > 1
      ? Math.floor((page - 1) * pageSize)
      : 0;

  const result = await listThreads({ domain, sort, offset, limit: pageSize });
  return NextResponse.json(result);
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
