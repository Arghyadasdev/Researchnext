import { NextResponse } from "next/server";
import { logActivity } from "@/lib/activity";
import { getAdmin, isOwner } from "@/lib/auth";
import { allRows } from "@/lib/db";

export const dynamic = "force-dynamic";

const BACKUP_TABLES = [
  "enquiries",
  "projects",
  "papers",
  "milestones",
  "paper_versions",
  "messages",
  "notes",
  "files",
  "emails",
  "proposals",
  "invoices",
  "approvals",
  "activities",
  "settings",
] as const;

/**
 * Owner-only logical backup of the SQLite workspace. Admin accounts, password
 * hashes, sessions and the stored AI API key are deliberately excluded so the
 * exported file can be archived safely.
 */
export async function GET() {
  const admin = await getAdmin();
  if (!admin) {
    return NextResponse.json({ ok: false, error: "Sign in to download a backup." }, { status: 401 });
  }
  if (!isOwner(admin)) {
    return NextResponse.json({ ok: false, error: "Only workspace owners can download a backup." }, { status: 403 });
  }

  const tables: Record<string, unknown[]> = {};
  for (const table of BACKUP_TABLES) {
    tables[table] = allRows<Record<string, unknown>>(`SELECT * FROM ${table} ORDER BY rowid ASC`);
  }
  for (const row of tables.settings as Array<{ key: string; value: string }>) {
    if (row.key === "ai_api_key") row.value = "[redacted]";
  }

  const stamp = new Date().toISOString().slice(0, 10);
  logActivity({
    adminId: admin.id,
    adminName: admin.name,
    action: "data.backup",
    entityType: "export",
    entityId: null,
    summary: "Downloaded a workspace backup",
  });

  return new NextResponse(
    JSON.stringify(
      {
        app: "ResearchNest",
        backup_version: 1,
        exported_at: new Date().toISOString(),
        note: "Admin accounts, password hashes, sessions and the AI API key are not included in this backup.",
        tables,
      },
      null,
      2,
    ),
    {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="researchnest-backup-${stamp}.json"`,
        "Cache-Control": "no-store",
      },
    },
  );
}
