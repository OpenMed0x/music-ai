import { NextResponse } from "next/server";
import { ensureGuestId } from "@/lib/identity";
import { listSessions } from "@/lib/assistant-store";

export const dynamic = "force-dynamic";

/** 当前访客的助理会话列表：只按 cookie 归属，不跨设备同步 */
export async function GET(req: Request) {
  const uid = await ensureGuestId();
  const limit = Number(new URL(req.url).searchParams.get("limit") ?? 8);
  const sessions = await listSessions(uid, Number.isFinite(limit) ? limit : 8);
  return NextResponse.json({ sessions });
}
