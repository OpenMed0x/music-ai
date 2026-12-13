import { NextResponse } from "next/server";
import { getThread } from "@/lib/plaza";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const thread = await getThread(id);
  if (!thread) return NextResponse.json({ error: "帖子不存在" }, { status: 404 });
  return NextResponse.json({ thread });
}
