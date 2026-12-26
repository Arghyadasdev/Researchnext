import type { Metadata } from "next";
import Link from "next/link";
import { Activity, Download, Sparkles, User } from "lucide-react";
import { listActivity, activityCount } from "@/lib/queries";
import { formatDateTime } from "@/lib/format";

export const metadata: Metadata = { title: "Activity" };
export const dynamic = "force-dynamic";

const GROUPS: Array<{ key: string; label: string }> = [
  { key: "all", label: "All activity" },
  { key: "enquiry", label: "Enquiries" },
  { key: "project", label: "Projects" },
  { key: "paper", label: "Manuscripts" },
  { key: "proposal", label: "Proposals" },
  { key: "invoice", label: "Invoices" },
  { key: "client", label: "Client portal" },
  { key: "ai", label: "AI tools" },
  { key: "auth", label: "Sign-ins & security" },
  { key: "team", label: "Team" },
  { key: "settings", label: "Settings" },
  { key: "data", label: "Exports & backups" },
];

const TONES: Record<string, string> = {
  enquiry: "teal",
  project: "navy",
  paper: "violet",
  proposal: "amber",
  invoice: "amber",
  client: "teal",
  ai: "violet",
  auth: "slate",
  team: "navy",
  settings: "slate",
  data: "slate",
};

function groupOf(action: string): string {
  return action.split(".")[0] || "other";
}

export default async function AdminActivityPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const sp = await searchParams;
  const rawGroup = typeof sp.group === "string" ? sp.group : "all";
  const group = GROUPS.some((item) => item.key === rawGroup) ? rawGroup : "all";
  const all = listActivity(400);
  const rows = group === "all" ? all : all.filter((row) => groupOf(row.action) === group);
  const total = activityCount();

  return (
    <>
      <div className="admin-page-head">
        <div>
          <p className="admin-crumb">Workspace / Activity</p>
          <h1>Team activity log</h1>
          <p className="admin-page-sub">
            A record of what the team and your clients have done: enquiries, projects, billing, portal responses, and
            account changes.
          </p>
        </div>
        <div className="admin-head-actions">
          <a href="/api/admin/export?type=activity" className="abtn abtn--secondary">
            <Download size={14} aria-hidden="true" /> Export CSV
          </a>
        </div>
      </div>

      <div className="admin-tabs" role="navigation" aria-label="Filter activity by area">
        {GROUPS.map((item) => (
          <Link
            key={item.key}
            href={item.key === "all" ? "/admin/activity" : `/admin/activity?group=${item.key}`}
            className={`admin-tab ${group === item.key ? "is-active" : ""}`}
          >
            {item.label}
          </Link>
        ))}
      </div>

      <section className="acard">
        <div className="acard-head">
          <div>
            <h2><Activity size={17} aria-hidden="true" /> {group === "all" ? "Latest activity" : GROUPS.find((g) => g.key === group)?.label}</h2>
            <p>
              Showing {rows.length} of {total} recorded {total === 1 ? "event" : "events"}
              {group !== "all" ? " in this area (most recent 400 shown)" : " (most recent 400 shown)"}.
            </p>
          </div>
        </div>
        {rows.length === 0 ? (
          <div className="aempty aempty--compact">
            <span className="aempty-icon"><Activity size={20} aria-hidden="true" /></span>
            <h3>No activity here yet</h3>
            <p>Actions taken in the workspace will be listed here as they happen.</p>
          </div>
        ) : (
          <ol className="activity-list">
            {rows.map((row) => {
              const area = groupOf(row.action);
              const isClient = area === "client";
              const isAi = area === "ai";
              return (
                <li key={row.id} className="activity-item">
                  <span className={`activity-icon activity-icon--${TONES[area] ?? "slate"}`} aria-hidden="true">
                    {isAi ? <Sparkles size={14} /> : isClient ? <User size={14} /> : <Activity size={14} />}
                  </span>
                  <div className="activity-copy">
                    <p>{row.summary}</p>
                    <small>
                      <strong>{row.admin_name}</strong>
                      <span className="activity-action">{row.action}</span>
                      <span>{formatDateTime(row.created_at)}</span>
                    </small>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <p className="admin-footnote">
        Activity records are written automatically for team sign-ins, record changes, emails triggered by actions, AI
        drafts, exports, and client responses made through private portal links.
      </p>
    </>
  );
}
