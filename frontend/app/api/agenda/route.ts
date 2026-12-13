import { NextResponse } from "next/server";
import { agendaStats, listAgenda, setAgendaStatus } from "@/lib/agenda";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const status = url.searchParams.get("status");
  const entries = await listAgenda({
    status: status === "open" || status === "closed" ? status : undefined,
    limit: Number(url.searchParams.get("limit") ?? 12),
  });
  return NextResponse.json({ entries, stats: await agendaStats() });
}

export async function PATCH(req: Request) {
  let body: { id?: unknown; status?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "请求格式不正确" }, { status: 400 });
  }
  const id = typeof body.id === "string" ? body.id : "";
  const status = body.status === "closed" ? "closed" : body.status === "open" ? "open" : null;
  if (!id || !status) return NextResponse.json({ error: "参数缺失" }, { status: 400 });

  const entry = await setAgendaStatus(id, status);
  if (!entry) return NextResponse.json({ error: "条目不存在" }, { status: 404 });
  return NextResponse.json({ entry });
}
