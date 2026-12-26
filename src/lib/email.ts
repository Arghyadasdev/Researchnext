import {
  CONTACT_EMAIL,
  SITE_URL,
  enquiryStageLabel,
  formatDate,
  formatDateTime,
  formatINR,
  paperStageLabel,
  serviceLabel,
} from "./format";
import {
  nowIso,
  oneRow,
  run,
  type EmailRow,
  type EnquiryRow,
  type InvoiceRow,
  type MilestoneRow,
  type PaperRow,
  type ProjectRow,
  type ProposalRow,
} from "./db";

const NAVY = "#0b2238";
const TEAL = "#0f7c82";
const INK = "#12263a";
const MUTED = "#5d6f80";
const BORDER = "#e6e1d6";
const CREAM = "#faf8f3";

export function esc(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function nl2br(value: string): string {
  return esc(value).replace(/\r?\n/g, "<br />");
}

function cleanSubject(subject: string): string {
  return subject.replace(/[\r\n]+/g, " ").trim();
}

function layout(preheader: string, content: string): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>ResearchNest</title>
</head>
<body style="margin:0;padding:0;background:#f2efe8;font-family:'Segoe UI',Helvetica,Arial,sans-serif;color:${INK};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f2efe8;">
  <tr>
    <td align="center" style="padding:32px 12px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:620px;background:#ffffff;border:1px solid ${BORDER};border-radius:18px;overflow:hidden;">
        <tr>
          <td style="background:${NAVY};padding:26px 34px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td style="font-family:Georgia,'Times New Roman',serif;font-size:24px;letter-spacing:-0.3px;color:#ffffff;">
                  Research<span style="font-style:italic;color:#8fd3d1;">Nest</span><span style="color:#e0b06a;">.</span>
                </td>
                <td align="right" style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#9fb2c4;">
                  Research support
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding:36px 34px 30px;">
            ${content}
          </td>
        </tr>
        <tr>
          <td style="padding:22px 34px;background:${CREAM};border-top:1px solid ${BORDER};font-size:12px;line-height:1.7;color:${MUTED};">
            <strong style="color:${INK};">ResearchNest</strong> · From Research Idea to Publication-Ready Work.<br />
            <a href="${esc(SITE_URL)}" style="color:${TEAL};text-decoration:none;">researchnest.co.in</a> ·
            <a href="mailto:${esc(CONTACT_EMAIL)}" style="color:${TEAL};text-decoration:none;">${esc(CONTACT_EMAIL)}</a><br />
            Publication and acceptance decisions are made independently by journals, conference committees, and publishers.
            Please do not send confidential participant data or sensitive personal information over email.
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body>
</html>`;
}

function eyebrow(text: string): string {
  return `<p style="margin:0 0 14px;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:${TEAL};">${esc(text)}</p>`;
}

function heading(text: string): string {
  return `<h1 style="margin:0 0 18px;font-family:Georgia,'Times New Roman',serif;font-size:31px;line-height:1.2;font-weight:500;letter-spacing:-0.4px;color:${NAVY};">${text}</h1>`;
}

function paragraph(html: string): string {
  return `<p style="margin:0 0 16px;font-size:15px;line-height:1.75;color:#33475b;">${html}</p>`;
}

function button(label: string, href: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:10px 0 22px;">
    <tr><td style="background:${TEAL};border-radius:10px;">
      <a href="${esc(href)}" style="display:inline-block;padding:13px 22px;font-size:14px;font-weight:700;color:#ffffff;text-decoration:none;">${esc(label)} →</a>
    </td></tr>
  </table>`;
}

function detailRows(rows: Array<[string, string]>): string {
  const body = rows
    .filter(([, value]) => value && value !== "—")
    .map(
      ([label, value]) => `<tr>
        <td style="padding:9px 0;border-bottom:1px solid #eef0f2;width:38%;vertical-align:top;font-size:12px;font-weight:700;letter-spacing:0.6px;text-transform:uppercase;color:${MUTED};">${esc(label)}</td>
        <td style="padding:9px 0;border-bottom:1px solid #eef0f2;font-size:14px;line-height:1.55;color:${INK};">${value}</td>
      </tr>`,
    )
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 22px;">${body}</table>`;
}

function noteBox(html: string, tone: "cream" | "teal" = "cream"): string {
  const bg = tone === "teal" ? "#eef7f6" : CREAM;
  const border = tone === "teal" ? "#c7e3e1" : BORDER;
  return `<div style="margin:4px 0 22px;padding:18px 20px;background:${bg};border:1px solid ${border};border-radius:12px;font-size:14px;line-height:1.7;color:#33475b;">${html}</div>`;
}

function textLines(lines: string[]): string {
  return lines.join("\n");
}

// ── Templates ───────────────────────────────────────────────────────────────

export function enquiryNotificationEmail(enquiry: EnquiryRow, hasAttachment: boolean) {
  const subject = cleanSubject(`New research enquiry · ${enquiry.reference} · ${enquiry.full_name}`);
  const rows: Array<[string, string]> = [
    ["Reference", `<strong>${esc(enquiry.reference)}</strong>`],
    ["Name", esc(enquiry.full_name)],
    ["Email", `<a href="mailto:${esc(enquiry.email)}" style="color:${TEAL};">${esc(enquiry.email)}</a>`],
    ["Institution", esc(enquiry.institution) || "—"],
    ["Discipline", esc(enquiry.discipline)],
    ["Support needed", esc(serviceLabel(enquiry.service))],
    ["Research stage", esc(enquiryStageLabel(enquiry.stage))],
    ["Topic / title", esc(enquiry.topic)],
    ["Target outlet", esc(enquiry.target_outlet) || "—"],
    ["Expected deadline", enquiry.deadline ? esc(formatDate(enquiry.deadline)) : "—"],
    ["Indicative budget", esc(enquiry.budget) || "—"],
    ["Attachment", hasAttachment ? "Yes — download it from the admin workspace" : "None"],
    ["Received", esc(formatDateTime(enquiry.created_at))],
  ];

  const html = layout(
    `New enquiry from ${enquiry.full_name} (${enquiry.reference})`,
    `${eyebrow("New website enquiry")}
     ${heading("A new research enquiry is in.")}
     ${paragraph(`<strong>${esc(enquiry.full_name)}</strong> is looking for support with a ${esc(serviceLabel(enquiry.service).toLowerCase())}. Review the brief below and reply within one working day.`)}
     ${detailRows(rows)}
     <p style="margin:0 0 8px;font-size:12px;font-weight:700;letter-spacing:0.6px;text-transform:uppercase;color:${MUTED};">Project brief</p>
     ${noteBox(nl2br(enquiry.description))}
     ${button("Open in admin workspace", `${SITE_URL}/admin/enquiries/${enquiry.id}`)}
     ${paragraph(`Replying to this email will respond directly to ${esc(enquiry.full_name)}.`)}`,
  );

  const text = textLines([
    `New research enquiry — ${enquiry.reference}`,
    "",
    `Name: ${enquiry.full_name}`,
    `Email: ${enquiry.email}`,
    `Institution: ${enquiry.institution || "—"}`,
    `Discipline: ${enquiry.discipline}`,
    `Support needed: ${serviceLabel(enquiry.service)}`,
    `Research stage: ${enquiryStageLabel(enquiry.stage)}`,
    `Topic: ${enquiry.topic}`,
    `Target outlet: ${enquiry.target_outlet || "—"}`,
    `Deadline: ${enquiry.deadline ? formatDate(enquiry.deadline) : "—"}`,
    `Budget: ${enquiry.budget || "—"}`,
    `Attachment: ${hasAttachment ? "Yes (see admin workspace)" : "None"}`,
    "",
    "Brief:",
    enquiry.description,
    "",
    `Open in admin workspace: ${SITE_URL}/admin/enquiries/${enquiry.id}`,
  ]);

  return { subject, html, text };
}

export function enquiryAcknowledgementEmail(enquiry: EnquiryRow) {
  const firstName = enquiry.full_name.split(/\s+/)[0] || enquiry.full_name;
  const subject = cleanSubject(`We've received your research enquiry · ${enquiry.reference}`);

  const rows: Array<[string, string]> = [
    ["Reference", `<strong>${esc(enquiry.reference)}</strong>`],
    ["Support requested", esc(serviceLabel(enquiry.service))],
    ["Research stage", esc(enquiryStageLabel(enquiry.stage))],
    ["Topic / title", esc(enquiry.topic)],
    ["Expected deadline", enquiry.deadline ? esc(formatDate(enquiry.deadline)) : "Not specified yet"],
  ];

  const steps = [
    ["01", "We review your brief", "Our team reads the topic, stage, target publication, and timeline you shared."],
    ["02", "Scope & feasibility check", "We identify the support that fits and confirm what is realistic within your timeline."],
    ["03", "A written next step", "If there is a fit, we send a clear scope, deliverables, schedule, and fee proposal."],
  ]
    .map(
      ([num, title, body]) => `<tr>
        <td style="width:42px;vertical-align:top;padding:0 12px 16px 0;font-family:Georgia,serif;font-size:20px;color:${TEAL};">${num}</td>
        <td style="padding:0 0 16px;vertical-align:top;">
          <div style="font-size:14px;font-weight:700;color:${INK};margin-bottom:3px;">${esc(title)}</div>
          <div style="font-size:13.5px;line-height:1.65;color:${MUTED};">${esc(body)}</div>
        </td>
      </tr>`,
    )
    .join("");

  const html = layout(
    `Your enquiry ${enquiry.reference} has been received`,
    `${eyebrow("Enquiry received")}
     ${heading("Thank you — your enquiry is with us.")}
     ${paragraph(`Hi ${esc(firstName)},`)}
     ${paragraph("Thank you for contacting ResearchNest. Your enquiry has been received. Our team will review the information and contact you about scope, feasibility, and next steps.")}
     ${noteBox(`<strong>Your reference number</strong><br /><span style="font-family:Consolas,monospace;font-size:18px;color:${NAVY};">${esc(enquiry.reference)}</span><br />Please quote this reference if you write to us about this project.`, "teal")}
     ${detailRows(rows)}
     <p style="margin:26px 0 14px;font-size:12px;font-weight:700;letter-spacing:0.6px;text-transform:uppercase;color:${MUTED};">What happens next</p>
     <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${steps}</table>
     ${paragraph(`Please do not send confidential participant data or sensitive personal information unless a secure transfer method has been agreed. If you need to add anything, simply reply to this email quoting <strong>${esc(enquiry.reference)}</strong>.`)}
     ${button("Explore ResearchNest", SITE_URL)}`,
  );

  const text = textLines([
    `Hi ${firstName},`,
    "",
    "Thank you for contacting ResearchNest. Your enquiry has been received. Our team will review the information and contact you about scope, feasibility, and next steps.",
    "",
    `Reference: ${enquiry.reference}`,
    `Support requested: ${serviceLabel(enquiry.service)}`,
    `Research stage: ${enquiryStageLabel(enquiry.stage)}`,
    `Topic: ${enquiry.topic}`,
    "",
    "What happens next:",
    "1. We review your brief.",
    "2. We check scope and feasibility.",
    "3. If there is a fit, we send a written scope, deliverables, schedule, and fee proposal.",
    "",
    "Please do not send confidential participant data or sensitive personal information unless a secure transfer method has been agreed.",
    "",
    `ResearchNest · ${SITE_URL}`,
  ]);

  return { subject, html, text };
}

export function projectWelcomeEmail(project: ProjectRow, paper: PaperRow | undefined, milestones: MilestoneRow[]) {
  const firstName = project.client_name.split(/\s+/)[0] || project.client_name;
  const trackerUrl = `${SITE_URL}/track/${project.tracking_token}`;
  const subject = cleanSubject(`Your ResearchNest project is ready · ${project.code}`);
  const visibleMilestones = milestones.filter((m) => m.client_visible);

  const milestoneRows = visibleMilestones.length
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 22px;">
        ${visibleMilestones
          .map(
            (m) => `<tr>
              <td style="padding:9px 0;border-bottom:1px solid #eef0f2;font-size:14px;color:${INK};">${esc(m.title)}</td>
              <td align="right" style="padding:9px 0;border-bottom:1px solid #eef0f2;font-size:13px;color:${MUTED};white-space:nowrap;">${m.due_date ? esc(formatDate(m.due_date)) : "To be scheduled"}</td>
            </tr>`,
          )
          .join("")}
      </table>`
    : "";

  const rows: Array<[string, string]> = [
    ["Project code", `<strong>${esc(project.code)}</strong>`],
    ["Project", esc(project.title)],
    ["Support", esc(serviceLabel(project.service))],
    ["Target completion", project.due_date ? esc(formatDate(project.due_date)) : "To be confirmed"],
  ];
  if (paper) {
    rows.push(["Manuscript", `${esc(paper.title)}${paper.target_outlet ? ` · ${esc(paper.target_outlet)}` : ""}`]);
  }

  const html = layout(
    `Track your project ${project.code} online`,
    `${eyebrow("Project workspace")}
     ${heading("Your research project has a home.")}
     ${paragraph(`Hi ${esc(firstName)},`)}
     ${paragraph(`We have set up a private project workspace for <strong>${esc(project.title)}</strong>. You can use it to follow milestones, see the current manuscript stage, and download files we share with you.`)}
     ${detailRows(rows)}
     ${visibleMilestones.length ? `<p style="margin:0 0 8px;font-size:12px;font-weight:700;letter-spacing:0.6px;text-transform:uppercase;color:${MUTED};">Planned milestones</p>${milestoneRows}` : ""}
     ${button("Open your project tracker", trackerUrl)}
     ${noteBox("This tracker link is private to you — please do not forward it. The tracker shows project progress and shared files only; we will never ask for passwords or payment details through it.")}`,
  );

  const text = textLines([
    `Hi ${firstName},`,
    "",
    `Your ResearchNest project workspace is ready.`,
    `Project code: ${project.code}`,
    `Project: ${project.title}`,
    `Support: ${serviceLabel(project.service)}`,
    `Target completion: ${project.due_date ? formatDate(project.due_date) : "To be confirmed"}`,
    "",
    ...(visibleMilestones.length
      ? ["Planned milestones:", ...visibleMilestones.map((m) => `- ${m.title} (${m.due_date ? formatDate(m.due_date) : "to be scheduled"})`), ""]
      : []),
    `Open your private tracker: ${trackerUrl}`,
    "",
    "Please keep this link private. We will never ask for passwords or payment details through the tracker.",
  ]);

  return { subject, html, text };
}

export function projectUpdateEmail(project: ProjectRow, message: string) {
  const firstName = project.client_name.split(/\s+/)[0] || project.client_name;
  const trackerUrl = `${SITE_URL}/track/${project.tracking_token}`;
  const subject = cleanSubject(`Project update · ${project.code} · ${project.title}`);

  const html = layout(
    `An update on ${project.code}`,
    `${eyebrow(`Project update · ${project.code}`)}
     ${heading("A note from your research team.")}
     ${paragraph(`Hi ${esc(firstName)},`)}
     ${paragraph(`Here is the latest update on <strong>${esc(project.title)}</strong>:`)}
     ${noteBox(nl2br(message), "teal")}
     ${button("View your project tracker", trackerUrl)}
     ${paragraph("You can reply to this email if you have questions or would like to discuss the next step.")}`,
  );

  const text = textLines([
    `Hi ${firstName},`,
    "",
    `Update on ${project.code} — ${project.title}:`,
    "",
    message,
    "",
    `View your project tracker: ${trackerUrl}`,
  ]);

  return { subject, html, text };
}

export function paperVersionEmail(project: ProjectRow, paper: PaperRow, label: string, notes: string) {
  const firstName = project.client_name.split(/\s+/)[0] || project.client_name;
  const trackerUrl = `${SITE_URL}/track/${project.tracking_token}`;
  const subject = cleanSubject(`New manuscript version shared · ${paper.title}`);

  const html = layout(
    `${label} is ready to review`,
    `${eyebrow(`Manuscript update · ${project.code}`)}
     ${heading("A new version is ready for your review.")}
     ${paragraph(`Hi ${esc(firstName)},`)}
     ${paragraph(`We have added a new version of <strong>${esc(paper.title)}</strong> to your private project tracker.`)}
     ${detailRows([
       ["Version", `<strong>${esc(label)}</strong>`],
       ["Current stage", esc(paperStageLabel(paper.stage))],
       ...(notes ? ([["Notes", nl2br(notes)]] as Array<[string, string]>) : []),
     ])}
     ${button("Review the new version", trackerUrl)}
     ${paragraph("After reviewing, reply to this email with any edits, questions, or approval so we can keep the work moving.")}`,
  );

  const text = textLines([
    `Hi ${firstName},`,
    "",
    `A new version of "${paper.title}" is ready for your review: ${label}`,
    notes ? `Notes: ${notes}` : "",
    "",
    `Review it in your private tracker: ${trackerUrl}`,
  ]);

  return { subject, html, text };
}

export function paperStageEmail(project: ProjectRow, paper: PaperRow) {
  const firstName = project.client_name.split(/\s+/)[0] || project.client_name;
  const trackerUrl = `${SITE_URL}/track/${project.tracking_token}`;
  const stage = paperStageLabel(paper.stage);
  const subject = cleanSubject(`Manuscript milestone · ${paper.title} is now "${stage}"`);

  const html = layout(
    `${paper.title} has moved to ${stage}`,
    `${eyebrow(`Manuscript milestone · ${project.code}`)}
     ${heading("Your manuscript has moved forward.")}
     ${paragraph(`Hi ${esc(firstName)},`)}
     ${paragraph(`The manuscript <strong>${esc(paper.title)}</strong> has moved to a new stage in our workflow.`)}
     ${detailRows([
       ["New stage", `<strong>${esc(stage)}</strong>`],
       ["Target outlet", esc(paper.target_outlet) || "To be confirmed"],
       ["Target date", paper.due_date ? esc(formatDate(paper.due_date)) : "To be confirmed"],
     ])}
     ${button("View progress in your tracker", trackerUrl)}`,
  );

  const text = textLines([
    `Hi ${firstName},`,
    "",
    `"${paper.title}" has moved to a new stage: ${stage}`,
    paper.target_outlet ? `Target outlet: ${paper.target_outlet}` : "",
    paper.due_date ? `Target date: ${formatDate(paper.due_date)}` : "",
    "",
    `View progress: ${trackerUrl}`,
  ]);

  return { subject, html, text };
}

// ── Delivery ────────────────────────────────────────────────────────────────

export type EmailProvider = "resend" | "smtp" | "outbox";

export interface MailConfig {
  provider: EmailProvider;
  configured: boolean;
  label: string;
  from: string;
}

export function getMailConfig(): MailConfig {
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const smtpHost = process.env.SMTP_HOST?.trim();
  const configuredFrom = process.env.MAIL_FROM?.trim();

  if (resendKey) {
    return {
      provider: "resend",
      configured: true,
      label: "Resend",
      from: configuredFrom || "ResearchNest <onboarding@resend.dev>",
    };
  }
  if (smtpHost) {
    return {
      provider: "smtp",
      configured: true,
      label: "SMTP",
      from: configuredFrom || "ResearchNest <no-reply@researchnest.co.in>",
    };
  }
  return {
    provider: "outbox",
    configured: false,
    label: "Outbox (demo mode)",
    from: "ResearchNest <outbox@researchnest.local>",
  };
}

export interface OutgoingEmail {
  to: string;
  toName?: string;
  subject: string;
  html: string;
  text: string;
  kind: string;
  replyTo?: string;
  enquiryId?: number | null;
  projectId?: number | null;
}

export interface SendResult {
  ok: boolean;
  id: number;
  status: "sent" | "logged" | "failed";
  provider: EmailProvider;
  error?: string;
}

export async function sendEmail(message: OutgoingEmail): Promise<SendResult> {
  const config = getMailConfig();
  const subject = cleanSubject(message.subject);
  const initialStatus = config.provider === "outbox" ? "logged" : "queued";

  const inserted = run(
    `INSERT INTO emails (to_email, to_name, subject, html, text, status, provider, provider_id, error, kind, enquiry_id, project_id, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, '', '', ?, ?, ?, ?)`,
    message.to,
    message.toName || "",
    subject,
    message.html,
    message.text,
    initialStatus,
    config.provider,
    message.kind,
    message.enquiryId ?? null,
    message.projectId ?? null,
    nowIso(),
  );
  const id = inserted.lastId;

  if (config.provider === "outbox") {
    return { ok: true, id, status: "logged", provider: "outbox" };
  }

  try {
    let providerId = "";

    if (config.provider === "resend") {
      const apiKey = process.env.RESEND_API_KEY!.trim();
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: config.from,
          to: [message.to],
          subject,
          html: message.html,
          text: message.text,
          ...(message.replyTo ? { reply_to: message.replyTo } : {}),
        }),
        signal: AbortSignal.timeout(15_000),
      });
      const payload = (await response.json().catch(() => null)) as { id?: string; message?: string; error?: string } | null;
      if (!response.ok) {
        throw new Error(payload?.message || payload?.error || `Resend responded with ${response.status}`);
      }
      providerId = payload?.id || "";
    } else {
      const nodemailer = (await import("nodemailer")).default;
      const port = Number(process.env.SMTP_PORT || 587);
      const user = process.env.SMTP_USER?.trim();
      const pass = process.env.SMTP_PASS || "";
      const transport = nodemailer.createTransport({
        host: process.env.SMTP_HOST!.trim(),
        port,
        secure: process.env.SMTP_SECURE === "true" || port === 465,
        auth: user ? { user, pass } : undefined,
        connectionTimeout: 15_000,
        greetingTimeout: 15_000,
        socketTimeout: 20_000,
      });
      const info = await transport.sendMail({
        from: config.from,
        to: message.toName ? `${message.toName} <${message.to}>` : message.to,
        subject,
        html: message.html,
        text: message.text,
        replyTo: message.replyTo,
      });
      providerId = info.messageId || "";
    }

    run(
      "UPDATE emails SET status = 'sent', provider_id = ?, error = '' WHERE id = ?",
      providerId,
      id,
    );
    return { ok: true, id, status: "sent", provider: config.provider };
  } catch (error) {
    const detail = error instanceof Error ? error.message : "Unknown email delivery error";
    console.error("[email] delivery failed:", detail);
    run("UPDATE emails SET status = 'failed', error = ? WHERE id = ?", detail.slice(0, 500), id);
    return { ok: false, id, status: "failed", provider: config.provider, error: detail };
  }
}

export interface EnquiryEmailSummary {
  acknowledgement: "sent" | "logged" | "failed";
  notified: boolean;
}

/** Sends both the internal notification and the acknowledgement. Never throws. */
export async function sendEnquiryEmails(enquiry: EnquiryRow, hasAttachment: boolean): Promise<EnquiryEmailSummary> {
  const notifyTo = (process.env.ENQUIRY_NOTIFICATION_EMAIL || CONTACT_EMAIL).trim();
  const cc = (process.env.ENQUIRY_CC_EMAILS || "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);

  const notification = enquiryNotificationEmail(enquiry, hasAttachment);
  const recipients = Array.from(new Set([notifyTo, ...cc]));
  let notified = false;
  for (const recipient of recipients) {
    const result = await sendEmail({
      to: recipient,
      toName: "ResearchNest Team",
      subject: notification.subject,
      html: notification.html,
      text: notification.text,
      kind: "enquiry_admin",
      replyTo: enquiry.email,
      enquiryId: enquiry.id,
    });
    if (result.ok) notified = true;
  }

  const acknowledgement = enquiryAcknowledgementEmail(enquiry);
  const ack = await sendEmail({
    to: enquiry.email,
    toName: enquiry.full_name,
    subject: acknowledgement.subject,
    html: acknowledgement.html,
    text: acknowledgement.text,
    kind: "enquiry_ack",
    replyTo: notifyTo,
    enquiryId: enquiry.id,
  });

  return {
    acknowledgement: ack.status === "sent" ? "sent" : ack.status === "logged" ? "logged" : "failed",
    notified,
  };
}

export function getEmailRow(id: number): EmailRow | undefined {
  return oneRow<EmailRow>("SELECT * FROM emails WHERE id = ?", id);
}

// ── Proposals, invoices & portal activity ───────────────────────────────────

function portalUrl(project: ProjectRow): string {
  return `${SITE_URL}/track/${project.tracking_token}`;
}

function listLines(value: string): string[] {
  return value
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-•*\d.)\s]+/, "").trim())
    .filter(Boolean);
}

function bulletTable(items: string[]): string {
  if (!items.length) return "";
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 20px;">${items
    .map(
      (item) => `<tr>
        <td style="width:22px;vertical-align:top;padding:4px 0;color:${TEAL};font-size:13px;">&#10003;</td>
        <td style="padding:4px 0;font-size:14px;line-height:1.6;color:${INK};">${esc(item)}</td>
      </tr>`,
    )
    .join("")}</table>`;
}

export function proposalEmail(project: ProjectRow, proposal: ProposalRow) {
  const firstName = project.client_name.split(/\s+/)[0] || project.client_name;
  const url = portalUrl(project);
  const subject = cleanSubject(`Proposal ${proposal.number} for ${project.title}`);
  const deliverables = listLines(proposal.deliverables);

  const rows: Array<[string, string]> = [
    ["Proposal", `<strong>${esc(proposal.number)}</strong>`],
    ["Project", esc(project.title)],
    ["Fee", `<strong>${esc(formatINR(proposal.amount))}</strong>${proposal.tax_note ? ` <span style="color:${MUTED};">(${esc(proposal.tax_note)})</span>` : ""}`],
    ...(proposal.valid_until ? ([["Valid until", esc(formatDate(proposal.valid_until))]] as Array<[string, string]>) : []),
  ];

  const html = layout(
    `Review proposal ${proposal.number} in your portal`,
    `${eyebrow(`Proposal · ${project.code}`)}
     ${heading("Your written scope and fee proposal is ready.")}
     ${paragraph(`Hi ${esc(firstName)},`)}
     ${paragraph(`Thank you for discussing <strong>${esc(project.title)}</strong>. We have prepared a written proposal for your review. It sets out the scope, deliverables, fee, and validity so you know exactly what is included before any work begins.`)}
     ${detailRows(rows)}
     ${
       proposal.scope
         ? `<p style="margin:0 0 8px;font-size:12px;font-weight:700;letter-spacing:0.6px;text-transform:uppercase;color:${MUTED};">Scope of work</p>${noteBox(nl2br(proposal.scope))}`
         : ""
     }
     ${deliverables.length ? `<p style="margin:0 0 6px;font-size:12px;font-weight:700;letter-spacing:0.6px;text-transform:uppercase;color:${MUTED};">Deliverables</p>${bulletTable(deliverables)}` : ""}
     ${proposal.notes ? noteBox(nl2br(proposal.notes), "teal") : ""}
     ${button("Review and respond in your portal", url)}
     ${paragraph("You can accept the proposal or ask for changes directly in your private project portal. No payment is collected through this email.")}`,
  );

  const text = textLines([
    `Hi ${firstName},`,
    "",
    `Proposal ${proposal.number} for "${project.title}" is ready for your review.`,
    `Fee: ${formatINR(proposal.amount)}${proposal.tax_note ? ` (${proposal.tax_note})` : ""}`,
    proposal.valid_until ? `Valid until: ${formatDate(proposal.valid_until)}` : "",
    "",
    "Scope of work:",
    proposal.scope,
    ...(deliverables.length ? ["", "Deliverables:", ...deliverables.map((item) => `- ${item}`)] : []),
    ...(proposal.notes ? ["", proposal.notes] : []),
    "",
    `Review and respond in your portal: ${url}`,
  ]);

  return { subject, html, text };
}

export function invoiceEmail(project: ProjectRow, invoice: InvoiceRow, payOnline: boolean) {
  const firstName = project.client_name.split(/\s+/)[0] || project.client_name;
  const url = portalUrl(project);
  const subject = cleanSubject(`Invoice ${invoice.number} · ${project.title}`);

  const rows: Array<[string, string]> = [
    ["Invoice", `<strong>${esc(invoice.number)}</strong>`],
    ["Project", esc(project.title)],
    ["Amount due", `<strong>${esc(formatINR(invoice.amount))}</strong>${invoice.tax_note ? ` <span style="color:${MUTED};">(${esc(invoice.tax_note)})</span>` : ""}`],
    ["Due date", invoice.due_date ? esc(formatDate(invoice.due_date)) : "On receipt"],
    ["Description", invoice.description ? nl2br(invoice.description) : esc(invoice.title)],
  ];

  const html = layout(
    `Invoice ${invoice.number} is available in your portal`,
    `${eyebrow(`Invoice · ${project.code}`)}
     ${heading("An invoice is ready in your portal.")}
     ${paragraph(`Hi ${esc(firstName)},`)}
     ${paragraph(`Please find the details of invoice <strong>${esc(invoice.number)}</strong> for <strong>${esc(project.title)}</strong> below.`)}
     ${detailRows(rows)}
     ${button(payOnline ? "View invoice and pay online" : "View invoice in your portal", url)}
     ${
       payOnline
         ? paragraph("You can pay securely by UPI, card, or netbanking from the invoice in your portal.")
         : paragraph("Your portal shows the invoice and payment instructions. If you have already paid, please share the transaction reference so we can mark it as settled.")
     }
     ${paragraph("This email is a payment request only for the work described in your agreed scope. It is not a receipt.")}`,
  );

  const text = textLines([
    `Hi ${firstName},`,
    "",
    `Invoice ${invoice.number} for "${project.title}" is ready.`,
    `Amount due: ${formatINR(invoice.amount)}${invoice.tax_note ? ` (${invoice.tax_note})` : ""}`,
    `Due date: ${invoice.due_date ? formatDate(invoice.due_date) : "On receipt"}`,
    "",
    invoice.description || invoice.title,
    "",
    `View it in your portal: ${url}`,
    payOnline ? "You can pay securely online from the invoice in your portal." : "",
  ]);

  return { subject, html, text };
}

export function paymentReceiptEmail(project: ProjectRow, invoice: InvoiceRow) {
  const firstName = project.client_name.split(/\s+/)[0] || project.client_name;
  const subject = cleanSubject(`Payment received · Invoice ${invoice.number}`);
  const rows: Array<[string, string]> = [
    ["Invoice", `<strong>${esc(invoice.number)}</strong>`],
    ["Project", esc(project.title)],
    ["Amount received", `<strong>${esc(formatINR(invoice.amount))}</strong>`],
    ["Payment mode", esc(invoice.payment_method.replace(/_/g, " "))],
    ["Reference", esc(invoice.payment_reference)],
    ["Recorded on", esc(formatDateTime(invoice.paid_at))],
  ];

  const html = layout(
    `Payment received for invoice ${invoice.number}`,
    `${eyebrow(`Payment receipt · ${project.code}`)}
     ${heading("Thank you — your payment has been recorded.")}
     ${paragraph(`Hi ${esc(firstName)},`)}
     ${paragraph(`We have recorded the payment for invoice <strong>${esc(invoice.number)}</strong>. Here are the details for your records.`)}
     ${detailRows(rows)}
     ${button("Open your project portal", portalUrl(project))}
     ${paragraph("If anything above looks incorrect, reply to this email and we will check it for you.")}`,
  );

  const text = textLines([
    `Hi ${firstName},`,
    "",
    `We have recorded your payment for invoice ${invoice.number} (${project.title}).`,
    `Amount received: ${formatINR(invoice.amount)}`,
    `Payment mode: ${invoice.payment_method.replace(/_/g, " ")}`,
    `Reference: ${invoice.payment_reference}`,
    "",
    `Open your project portal: ${portalUrl(project)}`,
  ]);

  return { subject, html, text };
}

/**
 * Notification to the ResearchNest team when a client does something in the
 * portal: sends a message, approves or requests changes, or responds to a
 * proposal. `rows` are plain [label, value] pairs.
 */
export function clientActionNotificationEmail(input: {
  title: string;
  intro: string;
  project: ProjectRow;
  rows: Array<[string, string]>;
  quote?: string;
  clientName: string;
}) {
  const { project } = input;
  const subject = cleanSubject(`Client activity · ${project.code} · ${input.title}`);
  const html = layout(
    `${input.title} — ${project.code}`,
    `${eyebrow(`Client portal · ${project.code}`)}
     ${heading(input.title)}
     ${paragraph(input.intro)}
     ${detailRows(input.rows.map(([label, value]) => [label, esc(value)] as [string, string]))}
     ${input.quote ? noteBox(nl2br(input.quote), "teal") : ""}
     ${button("Open in admin workspace", `${SITE_URL}/admin/projects/${project.id}`)}
     ${paragraph("You are receiving this because you are on the ResearchNest team notification list.")}`,
  );
  const text = textLines([
    `${input.title} — ${project.code}`,
    "",
    input.intro,
    "",
    ...input.rows.map(([label, value]) => `${label}: ${value}`),
    ...(input.quote ? ["", input.quote] : []),
    "",
    `Open in admin workspace: ${SITE_URL}/admin/projects/${project.id}`,
  ]);
  return { subject, html, text };
}
