import { NextResponse } from "next/server";
import { ensureGuestId } from "@/lib/identity";
import { addReply } from "@/lib/plaza";
import { rateLimit } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const uid = await ensureGuestId();
  if (!rateLimit(`reply:${uid}`, 12, 10 * 60 * 1000)) {
    return NextResponse.json({ error: "回复过于频繁，请稍后再试" }, { status: 429 });
  }

  let payload: Record<string, unknown>;
  try {
    payload = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "请求格式不正确" }, { status: 400 });
  }

  const result = await addReply(id, {
    body: payload.body,
    authorName: payload.authorName,
    authorId: uid,
  });
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
  return NextResponse.json({ ok: true }, { status: 201 });
}
