import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Inbox,
  Mail,
  MailCheck,
  Send,
  Server,
  Settings2,
  X,
} from "lucide-react";
import { EMAIL_STATUS_LABELS, EMAIL_STATUS_TONES, StatusBadge } from "@/components/ui/StatusBadge";
import { getMailConfig } from "@/lib/email";
import { formatDateTime, truncate } from "@/lib/format";
import { listOutbox } from "@/lib/queries";

export const metadata: Metadata = { title: "Outbox" };
export const dynamic = "force-dynamic";

const EMAIL_KIND_LABELS: Record<string, string> = {
  enquiry_admin: "Team notification",
  enquiry_ack: "Client acknowledgement",
  project_welcome: "Project welcome",
  project_update: "Client update",
  paper_version: "File shared",
  stage_update: "Stage update",
  general: "General",
};

const STATUSES = ["sent", "logged", "queued", "failed"] as const;

const KIND_TONES: Record<string, string> = {
  enquiry_admin: "navy",
  enquiry_ack: "teal",
  project_welcome: "violet",
  project_update: "teal",
  paper_version: "gold",
  stage_update: "amber",
  general: "neutral",
};

export default async function AdminOutboxPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const rawStatus = typeof params.status === "string" ? params.status : "all";
  const status = (STATUSES as readonly string[]).includes(rawStatus) ? rawStatus : "all";

  const mail = getMailConfig();
  const allEmails = listOutbox(200);
  const counts: Record<string, number> = { all: allEmails.length, sent: 0, logged: 0, queued: 0, failed: 0 };
  for (const email of allEmails) {
    counts[email.status] = (counts[email.status] ?? 0) + 1;
  }
  const emails = status === "all" ? allEmails : allEmails.filter((email) => email.status === status);

  const buildHref = (nextStatus: string) => (nextStatus === "all" ? "/admin/outbox" : `/admin/outbox?status=${nextStatus}`);

  return (
    <>
      <div className="admin-page-head">
        <div>
          <p className="admin-crumb">Workspace / Outbox</p>
          <h1>Email outbox</h1>
          <p className="admin-page-sub">
            Every notification, acknowledgement, and client update sent by ResearchNest — with delivery status and a full
            preview of each message.
          </p>
        </div>
      </div>

      {mail.configured ? (
        <div className="admin-banner admin-banner--success">
          <Server size={18} aria-hidden="true" />
          <div>
            <strong>Live email delivery is active via {mail.label}.</strong>
            <p>
              Sending as <code>{mail.from}</code>. Every message is logged here with its provider ID or error details.
            </p>
          </div>
        </div>
      ) : (
        <div className="admin-banner admin-banner--info">
          <Settings2 size={18} aria-hidden="true" />
          <div>
            <strong>Outbox mode is active — messages are recorded here but not delivered.</strong>
            <p>
              To send real email, add <code>RESEND_API_KEY</code> and <code>MAIL_FROM</code> (or SMTP settings) to{" "}
              <code>.env.local</code> and restart the server. Enquiries, acknowledgements, and client updates are all
              captured below exactly as they would be sent.
            </p>
          </div>
        </div>
      )}

      {counts.failed > 0 ? (
        <div className="admin-banner admin-banner--danger">
          <AlertTriangle size={18} aria-hidden="true" />
          <div>
            <strong>{counts.failed} {counts.failed === 1 ? "message" : "messages"} failed to deliver.</strong>
            <p>
              Open the failed entries below to see the provider error. The related enquiries and project records were saved
              regardless.{" "}
              <Link href="/admin/outbox?status=failed" className="admin-banner-link">
                View failed emails
              </Link>
            </p>
          </div>
        </div>
      ) : null}

      <div className="outbox-stats">
        <div className="outbox-stat">
          <span className="stat-icon stat-icon--green"><MailCheck size={19} aria-hidden="true" /></span>
          <div>
            <strong>{counts.sent}</strong>
            <span>Delivered</span>
          </div>
        </div>
        <div className="outbox-stat">
          <span className="stat-icon stat-icon--teal"><Inbox size={19} aria-hidden="true" /></span>
          <div>
            <strong>{counts.logged}</strong>
            <span>Ready in outbox</span>
          </div>
        </div>
        <div className="outbox-stat">
          <span className="stat-icon stat-icon--amber"><Send size={19} aria-hidden="true" /></span>
          <div>
            <strong>{counts.queued}</strong>
            <span>Sending / queued</span>
          </div>
        </div>
        <div className={`outbox-stat ${counts.failed > 0 ? "outbox-stat--alert" : ""}`}>
          <span className="stat-icon stat-icon--red"><AlertTriangle size={19} aria-hidden="true" /></span>
          <div>
            <strong>{counts.failed}</strong>
            <span>Failed</span>
          </div>
        </div>
      </div>

      <div className="admin-tabs" role="navigation" aria-label="Filter emails by status">
        <Link href={buildHref("all")} className={`admin-tab ${status === "all" ? "is-active" : ""}`}>
          All <span>{counts.all ?? 0}</span>
        </Link>
        {STATUSES.map((key) => (
          <Link key={key} href={buildHref(key)} className={`admin-tab ${status === key ? "is-active" : ""}`}>
            {EMAIL_STATUS_LABELS[key]} <span>{counts[key] ?? 0}</span>
          </Link>
        ))}
        {status !== "all" ? (
          <Link href="/admin/outbox" className="admin-tab admin-tab--clear">
            <X size={13} aria-hidden="true" /> Clear filter
          </Link>
        ) : null}
      </div>

      <div className="acard acard--flush">
        {emails.length === 0 ? (
          <div className="aempty aempty--roomy">
            <span className="aempty-icon">
              <Mail size={24} aria-hidden="true" />
            </span>
            <h3>{status === "all" ? "No emails recorded yet" : `No ${EMAIL_STATUS_LABELS[status]?.toLowerCase() ?? status} emails`}</h3>
            <p>
              {status === "all"
                ? "When an enquiry is submitted or a project update is emailed, a copy of the message appears here."
                : "Try a different filter to see other messages in the outbox."}
            </p>
            {status === "all" ? (
              <Link href="/contact" target="_blank" className="abtn abtn--secondary abtn--sm">
                Open contact form
              </Link>
            ) : (
              <Link href="/admin/outbox" className="abtn abtn--secondary abtn--sm">
                View all emails
              </Link>
            )}
          </div>
        ) : (
          <>
            <div className="alist-head outbox-grid">
              <span>Recipient</span>
              <span>Subject &amp; type</span>
              <span>Status</span>
              <span>Created</span>
              <span aria-hidden="true" />
            </div>
            <ul className="alist">
              {emails.map((email) => (
                <li key={email.id}>
                  <Link href={`/admin/outbox/${email.id}`} className="outbox-row outbox-grid">
                    <div className="outbox-to">
                      <strong>{truncate(email.to_name || email.to_email.split("@")[0], 28)}</strong>
                      <small>{truncate(email.to_email, 36)}</small>
                    </div>
                    <div className="outbox-subject">
                      <strong>{truncate(email.subject, 74)}</strong>
                      <span className="admin-tag admin-tag--muted">
                        {EMAIL_KIND_LABELS[email.kind] ?? email.kind}
                      </span>
                    </div>
                    <div className="outbox-status">
                      <StatusBadge
                        label={EMAIL_STATUS_LABELS[email.status] ?? email.status}
                        tone={EMAIL_STATUS_TONES[email.status] ?? "neutral"}
                      />
                      <small>{email.provider === "outbox" ? "Outbox mode" : email.provider}</small>
                    </div>
                    <div className="outbox-created">
                      <span className="cell-primary">{formatDateTime(email.created_at)}</span>
                      <small>{email.enquiry_id ? "Linked to enquiry" : email.project_id ? "Linked to project" : "Standalone"}</small>
                    </div>
                    <span className="row-arrow"><ArrowRight size={16} aria-hidden="true" /></span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      <p className="admin-footnote">
        <CheckCircle2 size={13} aria-hidden="true" /> Email failures never block an enquiry or project update — the record
        is always saved first. Showing up to 200 most recent messages.
      </p>
    </>
  );
}
