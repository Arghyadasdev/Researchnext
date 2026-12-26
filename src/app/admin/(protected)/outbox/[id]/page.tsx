import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  AtSign,
  Clock,
  FileText,
  FolderKanban,
  Inbox,
  Mail,
  Send,
  Server,
} from "lucide-react";
import { EMAIL_STATUS_LABELS, EMAIL_STATUS_TONES, StatusBadge } from "@/components/ui/StatusBadge";
import { getEmailRow } from "@/lib/email";
import { formatDateTime } from "@/lib/format";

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

export default async function AdminOutboxDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const emailId = Number(id);
  if (!Number.isFinite(emailId)) notFound();

  const email = getEmailRow(emailId);
  if (!email) notFound();

  return (
    <>
      <div className="admin-page-head">
        <div>
          <p className="admin-crumb">
            <Link href="/admin/outbox">Outbox</Link> / Message #{email.id}
          </p>
          <h1>{email.subject}</h1>
          <p className="admin-page-sub admin-page-sub--meta">
            <StatusBadge label={EMAIL_STATUS_LABELS[email.status] ?? email.status} tone={EMAIL_STATUS_TONES[email.status] ?? "neutral"} />
            <span><AtSign size={14} aria-hidden="true" /> to {email.to_name ? `${email.to_name} <${email.to_email}>` : email.to_email}</span>
            <span><Clock size={14} aria-hidden="true" /> {formatDateTime(email.created_at)}</span>
          </p>
        </div>
        <div className="admin-head-actions">
          <Link href="/admin/outbox" className="abtn abtn--ghost">
            <ArrowLeft size={15} aria-hidden="true" /> Back to outbox
          </Link>
        </div>
      </div>

      {email.status === "failed" ? (
        <div className="admin-banner admin-banner--danger">
          <AlertTriangle size={18} aria-hidden="true" />
          <div>
            <strong>This email could not be delivered.</strong>
            <p>{email.error || "The email provider did not accept this message. Check your provider configuration and try again."}</p>
          </div>
        </div>
      ) : email.status === "logged" ? (
        <div className="admin-banner admin-banner--info">
          <Inbox size={18} aria-hidden="true" />
          <div>
            <strong>Recorded in the outbox — not delivered.</strong>
            <p>
              Outbox mode is active because no email provider is configured. The message below is exactly what would be sent
              once Resend or SMTP is connected in <code>.env.local</code>.
            </p>
          </div>
        </div>
      ) : email.status === "sent" ? (
        <div className="admin-banner admin-banner--success">
          <Send size={18} aria-hidden="true" />
          <div>
            <strong>Delivered via {email.provider}.</strong>
            <p>{email.provider_id ? `Provider message ID: ${email.provider_id}` : "The email provider accepted this message."}</p>
          </div>
        </div>
      ) : null}

      <div className="adetail-grid">
        <div className="adetail-main">
          <section className="acard">
            <div className="acard-head">
              <div>
                <h2><Mail size={17} aria-hidden="true" /> Message preview</h2>
                <p>Rendered from the stored email content.</p>
              </div>
              <span className="admin-count-chip">{EMAIL_KIND_LABELS[email.kind] ?? email.kind}</span>
            </div>
            <div className="acard-body">
              <div className="email-preview-frame-wrap">
                <iframe
                  title={`Email preview: ${email.subject}`}
                  className="email-preview-frame"
                  sandbox=""
                  srcDoc={email.html}
                />
              </div>
              <p className="ahelper">
                For security, the preview runs sandboxed without scripts. Links inside the email are not clickable in this
                preview.
              </p>
            </div>
          </section>

          <section className="acard">
            <div className="acard-head">
              <div>
                <h2><FileText size={17} aria-hidden="true" /> Plain-text version</h2>
                <p>Sent alongside the HTML so every inbox renders it clearly.</p>
              </div>
            </div>
            <div className="acard-body">
              <pre className="email-text">{email.text}</pre>
            </div>
          </section>
        </div>

        <aside className="adetail-aside">
          <section className="acard">
            <div className="acard-head">
              <div>
                <h2>Delivery details</h2>
                <p>Recorded when the message was processed.</p>
              </div>
            </div>
            <div className="acard-body">
              <dl className="kv-list">
                <div><dt>Status</dt><dd>{EMAIL_STATUS_LABELS[email.status] ?? email.status}</dd></div>
                <div><dt>Provider</dt><dd>{email.provider}</dd></div>
                {email.provider_id ? <div><dt>Provider ID</dt><dd className="kv-code">{email.provider_id}</dd></div> : null}
                <div><dt>Type</dt><dd>{EMAIL_KIND_LABELS[email.kind] ?? email.kind}</dd></div>
                <div><dt>Recipient</dt><dd>{email.to_email}</dd></div>
                <div><dt>Created</dt><dd>{formatDateTime(email.created_at)}</dd></div>
              </dl>
              {email.error ? (
                <div className="adelivery-error">
                  <strong><AlertTriangle size={14} aria-hidden="true" /> Provider error</strong>
                  <p>{email.error}</p>
                </div>
              ) : null}
            </div>
          </section>

          {email.enquiry_id || email.project_id ? (
            <section className="acard">
              <div className="acard-head">
                <div>
                  <h2>Related records</h2>
                  <p>Where this email came from.</p>
                </div>
              </div>
              <div className="acard-body">
                <div className="related-record-links">
                  {email.enquiry_id ? (
                    <Link href={`/admin/enquiries/${email.enquiry_id}`} className="related-record-link">
                      <span><Inbox size={16} aria-hidden="true" /></span>
                      <div>
                        <strong>Enquiry #{email.enquiry_id}</strong>
                        <small>Open the enquiry record</small>
                      </div>
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </Link>
                  ) : null}
                  {email.project_id ? (
                    <Link href={`/admin/projects/${email.project_id}`} className="related-record-link">
                      <span><FolderKanban size={16} aria-hidden="true" /></span>
                      <div>
                        <strong>Project #{email.project_id}</strong>
                        <small>Open the project workspace</small>
                      </div>
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </Link>
                  ) : null}
                </div>
              </div>
            </section>
          ) : null}

          <div className="aside-tip aside-tip--soft">
            <Server size={17} aria-hidden="true" />
            <p>
              Emails are stored with their HTML and text bodies so you can audit exactly what a client received, even if
              delivery failed.
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
