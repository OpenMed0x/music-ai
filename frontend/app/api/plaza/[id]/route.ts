import { NextResponse } from "next/server";
import { ensureGuestId } from "@/lib/identity";
import { deleteThread, EDIT_WINDOW_MS, getThread, updateThread } from "@/lib/plaza";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const thread = await getThread(id);
  if (!thread) return NextResponse.json({ error: "帖子不存在" }, { status: 404 });
  return NextResponse.json({ thread, editWindowMs: EDIT_WINDOW_MS });
}

/** 修改标题/正文/门类：仅作者本人，且在原帖发布（或上次修改）后 30 分钟内 */
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const uid = await ensureGuestId();

  let payload: Record<string, unknown>;
  try {
    payload = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "请求格式不正确" }, { status: 400 });
  }

  const result = await updateThread(id, uid, {
    title: payload.title,
    body: payload.body,
    domain: payload.domain,
  });
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json({ thread: result.thread });
}

/** 删除：仅作者本人 */
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const uid = await ensureGuestId();
  const result = await deleteThread(id, uid);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json({ ok: true, id });
}
