import { NextResponse } from "next/server";
import { CheckHealthUseCase } from "@/application/health/check-health.use-case";
import { PostgresPing } from "@/infrastructure/db/postgres-ping";
import { SystemClock } from "@/lib/clock";

export const dynamic = "force-dynamic";

export async function GET() {
  const report = await new CheckHealthUseCase(new PostgresPing(), new SystemClock()).execute();
  return NextResponse.json(report, { status: report.status === "ok" ? 200 : 503 });
}
