import { NextResponse } from "next/server";
import { ensureGuestId } from "@/lib/identity";
import { toggleLike } from "@/lib/plaza";
import { rateLimit } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const uid = await ensureGuestId();
  if (!rateLimit(`like:${uid}:${id}`, 30, 60 * 1000)) {
    return NextResponse.json({ error: "操作过于频繁" }, { status: 429 });
  }

  let replyId: string | undefined;
  try {
    const payload = (await req.json()) as { replyId?: string };
    replyId = typeof payload.replyId === "string" ? payload.replyId : undefined;
  } catch {
    replyId = undefined;
  }

  const result = await toggleLike(id, uid, replyId);
  if (!result) return NextResponse.json({ error: "目标不存在" }, { status: 404 });
  return NextResponse.json(result);
}
