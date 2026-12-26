import { NextResponse } from "next/server";
import fs from "node:fs";
import { oneRow } from "@/lib/db";
import { getMailConfig } from "@/lib/email";
import { getAiConfig } from "@/lib/ai";
import { getPaymentConfig } from "@/lib/payments";

export const dynamic = "force-dynamic";

/**
 * Liveness and readiness probe for uptime monitors. Never exposes secrets or
 * business data; returns 503 when the database or file storage is unhealthy.
 */
export async function GET() {
  const checks: Record<string, { ok: boolean; detail?: string }> = {};

  const started = Date.now();
  try {
    oneRow<{ ok: number }>("SELECT 1 AS ok");
    checks.database = { ok: true, detail: `${Date.now() - started} ms` };
  } catch (error) {
    checks.database = { ok: false, detail: error instanceof Error ? error.message : "query failed" };
  }

  try {
    const dir = process.env.RN_DATA_DIR || `${process.cwd()}/data`;
    fs.accessSync(`${dir}/uploads`, fs.constants.W_OK);
    checks.storage = { ok: true };
  } catch {
    checks.storage = { ok: false, detail: "upload directory is not writable" };
  }

  const mail = getMailConfig();
  const ai = getAiConfig();
  const payments = getPaymentConfig();
  checks.email = { ok: true, detail: mail.configured ? mail.label : "outbox (not configured)" };

  const healthy = Object.values(checks).every((check) => check.ok);

  return NextResponse.json(
    {
      status: healthy ? "ok" : "degraded",
      service: "researchnest",
      time: new Date().toISOString(),
      uptime_seconds: Math.round(process.uptime()),
      checks,
      integrations: {
        email: mail.configured ? mail.label.toLowerCase() : "outbox",
        ai: ai.configured ? "configured" : "not_configured",
        payments: payments.configured ? "razorpay" : "offline",
      },
    },
    {
      status: healthy ? 200 : 503,
      headers: { "Cache-Control": "no-store" },
    },
  );
}
