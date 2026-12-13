import { NextResponse } from "next/server";
import { ensureGuestId } from "@/lib/identity";
import { deleteSession, getSession } from "@/lib/assistant-store";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const uid = await ensureGuestId();
  const session = await getSession(id, uid);
  if (!session) return NextResponse.json({ error: "会话不存在" }, { status: 404 });
  return NextResponse.json({ session });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const uid = await ensureGuestId();
  const ok = await deleteSession(id, uid);
  if (!ok) return NextResponse.json({ error: "会话不存在" }, { status: 404 });
  return NextResponse.json({ ok: true, id });
}
