import { nowIso, run, type ActivityRow } from "./db";

/** Records an auditable team action. Never throws — logging must not break a request. */
export function logActivity(input: {
  adminId?: number | null;
  adminName: string;
  action: string;
  entityType: string;
  entityId?: number | null;
  summary: string;
  meta?: Record<string, unknown>;
}): void {
  try {
    run(
      `INSERT INTO activities (admin_id, admin_name, action, entity_type, entity_id, summary, meta, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      input.adminId ?? null,
      input.adminName,
      input.action,
      input.entityType,
      input.entityId ?? null,
      input.summary,
      input.meta ? JSON.stringify(input.meta) : "",
      nowIso(),
    );
  } catch (error) {
    console.error("[activity] failed to log:", error);
  }
}

/** Logs an action performed by the client through their private portal link. */
export function logClientActivity(input: {
  action: string;
  entityType: string;
  entityId?: number | null;
  summary: string;
  actor: string;
}): void {
  logActivity({
    adminId: null,
    adminName: input.actor || "Client",
    action: input.action,
    entityType: input.entityType,
    entityId: input.entityId ?? null,
    summary: input.summary,
  });
}

export interface ActivityWithMeta extends ActivityRow {}

export const ACTIVITY_ICONS: Record<string, string> = {
  "enquiry.": "inbox",
  "project.": "project",
  "paper.": "paper",
  "proposal.": "file",
  "invoice.": "wallet",
  "client.": "message",
  "auth.": "shield",
  "team.": "users",
  "settings.": "settings",
};
