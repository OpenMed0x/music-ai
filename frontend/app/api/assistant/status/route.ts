import { NextResponse } from "next/server";
import { llmStatus } from "@/lib/llm";

export const dynamic = "force-dynamic";

export async function GET() {
  const status = await llmStatus(true);
  return NextResponse.json({
    available: status.available,
    model: status.model,
    provider: status.provider,
    base: status.base,
    models: status.models.slice(0, 20),
    reason: status.reason ?? null,
  });
}
