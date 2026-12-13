import { NextResponse } from "next/server";
import { ensureGuestId } from "@/lib/identity";
import { reportThread } from "@/lib/plaza";
import { rateLimit } from "@/lib/store";

export const dynamic = "force-dynamic";

/**
 * 举报：本地部署没有人工审核，用「3 个不同访客举报即折叠」的阈值代替。
 * 折叠只影响列表可见性，原文仍留在 .data/plaza.json 里，可人工复核。
 */
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const uid = await ensureGuestId();
  if (!rateLimit(`report:${uid}`, 8, 10 * 60 * 1000)) {
    return NextResponse.json({ error: "举报过于频繁，请稍后再试" }, { status: 429 });
  }

  let payload: Record<string, unknown> = {};
  try {
    payload = (await req.json()) as Record<string, unknown>;
  } catch {
    /* 允许空 body，按 other 处理 */
  }

  const result = await reportThread(id, uid, payload.reason, payload.note);
  if (!result.ok) {
    return NextResponse.json(
      { error: result.error, reports: result.reports, hidden: result.hidden },
      { status: result.status },
    );
  }
  return NextResponse.json({ ok: true, reports: result.reports, hidden: result.hidden });
}
