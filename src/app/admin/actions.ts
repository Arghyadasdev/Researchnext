"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { ActionState } from "@/lib/action-state";
import { logActivity } from "@/lib/activity";
import {
  clearLoginFailures,
  countOwners,
  createAdmin,
  createSession,
  deleteAdminAccount,
  destroySession,
  disableTotp,
  enableTotp,
  ensureSeedAdmin,
  findAdminByEmail,
  getAdmin,
  getAdminById,
  getSessionTokenHash,
  isOwner,
  loginBlocked,
  recordLoginFailure,
  setTotpPending,
  updateAdminPassword,
  updateAdminRole,
  verifyPassword,
} from "@/lib/auth";
import {
  AI_SYSTEM_PROMPT,
  aiComplete,
  clientUpdatePrompt,
  enquiryBriefPrompt,
  enquiryReplyPrompt,
  paperAbstractPrompt,
  paperReviewerPrompt,
} from "@/lib/ai";
import { oneRow, nowIso, run, type EnquiryRow, type InvoiceRow, type PaperRow, type ProjectRow, type ProposalRow } from "@/lib/db";
import {
  invoiceEmail,
  paperStageEmail,
  paymentReceiptEmail,
  projectUpdateEmail,
  projectWelcomeEmail,
  proposalEmail,
  sendEmail,
} from "@/lib/email";
import {
  addDays,
  enquiryStageLabel,
  formatINR,
  paperStageLabel,
  paperTypeLabel,
  paymentMethodLabel,
  serviceLabel,
  toDateInput,
  type EnquiryStage,
  type PaperStage,
  type PaperType,
  type ServiceKey,
} from "@/lib/format";
import { newId, newToken } from "@/lib/ids";
import { getPaymentConfig } from "@/lib/payments";
import { getEnquiry, getInvoice, getPaper, getProject, getProjectMilestones, getProjectPapers, getProposal } from "@/lib/queries";
import { deleteSetting, setSetting } from "@/lib/settings";
import { generateTotpSecret, verifyTotp } from "@/lib/totp";
import { getFileRow, removeStoredFile } from "@/lib/uploads";
import {
  changePasswordSchema,
  firstError,
  invoiceSchema,
  markPaidSchema,
  messageSchema,
  milestoneSchema,
  noteSchema,
  paperSchema,
  paperStageSchema,
  passwordSchema,
  projectSchema,
  proposalSchema,
  teamMemberSchema,
} from "@/lib/validation";

// ── helpers ────────────────────────────────────────────────────────────────

function formObject(formData: FormData): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string") result[key] = value;
  }
  return result;
}

async function requireAdminOrRedirect() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

function refreshProject(projectId: number) {
  const project = getProject(projectId);
  revalidatePath("/admin");
  revalidatePath("/admin/projects");
  revalidatePath(`/admin/projects/${projectId}`);
  revalidatePath("/admin/papers");
  if (project) revalidatePath(`/track/${project.tracking_token}`);
}

function refreshPaper(paperId: number) {
  const paper = oneRow<PaperRow>("SELECT * FROM papers WHERE id = ?", paperId);
  revalidatePath("/admin");
  revalidatePath("/admin/papers");
  revalidatePath(`/admin/papers/${paperId}`);
  if (paper) refreshProject(paper.project_id);
}

const ENQUIRY_TO_PAPER_STAGE: Record<EnquiryStage, PaperStage> = {
  idea: "idea",
  proposal: "proposal",
  data_collection: "data_collection",
  analysis: "analysis",
  draft: "drafting",
  revision: "revision",
};

const SERVICE_TO_PAPER_TYPE: Record<ServiceKey, PaperType> = {
  journal: "journal",
  book: "book_chapter",
  conference: "conference",
  other: "other",
};

function buildDefaultMilestones(startDate: string, dueDate: string): Array<{
  title: string;
  description: string;
  dueDate: string;
}> {
  const today = new Date(`${toDateInput(new Date())}T00:00:00Z`);
  const start = startDate ? new Date(`${startDate}T00:00:00Z`) : today;
  let due = dueDate ? new Date(`${dueDate}T00:00:00Z`) : addDays(start, 45);
  if (Number.isNaN(start.getTime())) {
    return [];
  }
  if (Number.isNaN(due.getTime()) || due.getTime() <= start.getTime()) {
    due = addDays(start, 45);
  }
  const span = Math.max(1, Math.round((due.getTime() - start.getTime()) / 86_400_000));
  const dueAt = (fraction: number) => toDateInput(addDays(start, Math.max(1, Math.min(span, Math.round(span * fraction)))));

  return [
    {
      title: "Scope & proposal confirmed",
      description: "Review the agreed scope, deliverables, timeline, and review rounds, and confirm the project brief.",
      dueDate: dueAt(0.1),
    },
    {
      title: "Research development & first draft",
      description: "Work through the agreed research and drafting milestones, with the researcher reviewing key outputs.",
      dueDate: dueAt(0.45),
    },
    {
      title: "Quality, compliance & formatting review",
      description: "Check structure, language, references, reporting requirements, and target-publication formatting.",
      dueDate: dueAt(0.8),
    },
    {
      title: "Final files & handover",
      description: "Deliver the agreed final files and a handover summary, ready for the researcher's final approval.",
      dueDate: dueAt(1),
    },
  ];
}

function insertMilestones(projectId: number, milestones: Array<{ title: string; description: string; dueDate: string }>) {
  const now = nowIso();
  milestones.forEach((milestone, index) => {
    run(
      `INSERT INTO milestones (project_id, title, description, due_date, status, client_visible, sort_order, completed_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, 'pending', 1, ?, NULL, ?, ?)`,
      projectId,
      milestone.title,
      milestone.description,
      milestone.dueDate,
      index + 1,
      now,
      now,
    );
  });
}

function createProjectRecord(input: z.infer<typeof projectSchema> & { enquiryId?: number | null }): number {
  const now = nowIso();
  const tempCode = `TMP-${newId()}`;
  const token = newToken(24);
  const inserted = run(
    `INSERT INTO projects
      (code, title, client_name, client_email, institution, discipline, service, status, budget, start_date, due_date, summary, enquiry_id, tracking_token, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    tempCode,
    input.title,
    input.clientName,
    input.clientEmail,
    input.institution,
    input.discipline,
    input.service,
    input.status,
    input.budget,
    input.startDate,
    input.dueDate,
    input.summary,
    input.enquiryId ?? null,
    token,
    now,
    now,
  );
  const id = inserted.lastId;
  const year = new Date().getFullYear();
  const code = `RNP-${year}-${String(id).padStart(4, "0")}`;
  run("UPDATE projects SET code = ? WHERE id = ?", code, id);
  return id;
}

type PaperRecordInput = z.infer<typeof paperSchema> & { projectId: number };

function createPaperRecord(input: Omit<PaperRecordInput, "abstract" | "keywords" | "reviewerComments"> & Partial<Pick<PaperRecordInput, "abstract" | "keywords" | "reviewerComments">>): number {
  const now = nowIso();
  const inserted = run(
    `INSERT INTO papers (project_id, title, paper_type, target_outlet, stage, status, word_count, due_date, notes, abstract, keywords, reviewer_comments, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    input.projectId,
    input.title,
    input.paperType,
    input.targetOutlet,
    input.stage,
    input.status,
    input.wordCount,
    input.dueDate,
    input.notes,
    input.abstract ?? "",
    input.keywords ?? "",
    input.reviewerComments ?? "",
    now,
    now,
  );
  run("UPDATE projects SET updated_at = ? WHERE id = ?", now, input.projectId);
  return inserted.lastId;
}

async function sendWelcomeIfRequested(projectId: number, shouldSend: boolean): Promise<string> {
  if (!shouldSend) return "";
  const project = getProject(projectId);
  if (!project) return "";
  const paper = getProjectPapers(projectId)[0];
  const milestones = getProjectMilestones(projectId);
  const email = projectWelcomeEmail(project, paper, milestones);
  const result = await sendEmail({
    to: project.client_email,
    toName: project.client_name,
    subject: email.subject,
    html: email.html,
    text: email.text,
    kind: "project_welcome",
    projectId,
    replyTo: process.env.ENQUIRY_NOTIFICATION_EMAIL || undefined,
  });
  if (!result.ok) return " The welcome email could not be delivered — check Outbox for details.";
  return result.status === "logged" ? " Welcome email is ready in the Outbox (email provider not configured)." : " Welcome email sent.";
}

// ── auth ───────────────────────────────────────────────────────────────────

export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  if (!email || !password) {
    return { ok: false, error: "Enter your email address and password." };
  }

  ensureSeedAdmin();

  const headerList = await headers();
  const ip = headerList.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const limiterKey = `${email}|${ip}`;

  if (loginBlocked(limiterKey)) {
    return { ok: false, error: "Too many sign-in attempts. Please wait a few minutes and try again." };
  }

  const admin = findAdminByEmail(email);
  if (!admin || !verifyPassword(password, admin.password_hash)) {
    recordLoginFailure(limiterKey);
    if (admin?.totp_enabled) {
      return { ok: false, requires2fa: true, error: "Those details don't match an account. Please check and try again." };
    }
    return { ok: false, error: "Those details don't match an account. Please check and try again." };
  }

  if (admin.totp_enabled) {
    const code = String(formData.get("code") || "").trim();
    if (!code) {
      return {
        ok: false,
        requires2fa: true,
        error: "Two-factor authentication is on for this account. Enter the 6-digit code from your authenticator app.",
      };
    }
    if (!verifyTotp(admin.totp_secret, code)) {
      recordLoginFailure(limiterKey);
      return {
        ok: false,
        requires2fa: true,
        error: "That authenticator code isn't valid. Check your app for the current 6-digit code and try again.",
      };
    }
  }

  clearLoginFailures(limiterKey);
  await createSession(admin.id);
  logActivity({
    adminId: admin.id,
    adminName: admin.name,
    action: "auth.login",
    entityType: "admin",
    entityId: admin.id,
    summary: `${admin.name} signed in`,
  });
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect("/admin/login");
}

// ── enquiries ──────────────────────────────────────────────────────────────

export async function updateEnquiryStatusAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdminOrRedirect();
  const id = Number(formData.get("enquiryId"));
  const status = String(formData.get("status") || "");
  if (!Number.isFinite(id) || !["new", "reviewing", "contacted", "archived"].includes(status)) {
    return { ok: false, error: "Select a valid status." };
  }
  const enquiry = oneRow<EnquiryRow>("SELECT * FROM enquiries WHERE id = ?", id);
  if (!enquiry) return { ok: false, error: "Enquiry not found." };
  if (enquiry.status === "converted") {
    return { ok: false, error: "Converted enquiries keep their status. Update the project instead." };
  }
  run("UPDATE enquiries SET status = ?, updated_at = ? WHERE id = ?", status, nowIso(), id);
  logActivity({
    adminId: admin.id,
    adminName: admin.name,
    action: "enquiry.status",
    entityType: "enquiry",
    entityId: id,
    summary: `Enquiry ${enquiry.reference} marked ${status}`,
  });
  revalidatePath("/admin");
  revalidatePath("/admin/enquiries");
  revalidatePath(`/admin/enquiries/${id}`);
  revalidatePath("/admin/activity");
  return { ok: true, message: "Enquiry status updated." };
}

/** Bulk pipeline update for selected enquiries. Converted enquiries are never changed. */
export async function bulkUpdateEnquiriesAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdminOrRedirect();
  const ids = formData
    .getAll("ids")
    .map((value) => Number(value))
    .filter((value) => Number.isFinite(value) && value > 0);
  const status = String(formData.get("status") || "");
  if (!["reviewing", "contacted", "archived"].includes(status)) {
    return { ok: false, error: "Choose the status to apply." };
  }
  if (ids.length === 0) {
    return { ok: false, error: "Select at least one enquiry first." };
  }

  const now = nowIso();
  let changed = 0;
  for (const id of ids) {
    const result = run(
      "UPDATE enquiries SET status = ?, updated_at = ? WHERE id = ? AND status != 'converted'",
      status,
      now,
      id,
    );
    changed += result.changes;
  }
  const skipped = ids.length - changed;
  logActivity({
    adminId: admin.id,
    adminName: admin.name,
    action: "enquiry.bulk_status",
    entityType: "enquiry",
    entityId: null,
    summary: `Updated ${changed} ${changed === 1 ? "enquiry" : "enquiries"} to ${status}${skipped ? ` (${skipped} skipped)` : ""}`,
  });
  revalidatePath("/admin");
  revalidatePath("/admin/enquiries");
  revalidatePath("/admin/activity");
  if (changed === 0) {
    return { ok: false, error: "Nothing changed — converted enquiries keep their status." };
  }
  return {
    ok: true,
    message: `${changed} ${changed === 1 ? "enquiry" : "enquiries"} marked ${status}${skipped ? `. ${skipped} converted ${skipped === 1 ? "enquiry was" : "enquiries were"} skipped.` : "."}`,
  };
}

export async function addNoteAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdminOrRedirect();
  const parsed = noteSchema.safeParse(formObject(formData));
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const { body, enquiryId, projectId, paperId } = parsed.data;
  if (!enquiryId && !projectId && !paperId) return { ok: false, error: "Nothing to attach this note to." };

  run(
    "INSERT INTO notes (enquiry_id, project_id, paper_id, author, body, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    enquiryId ?? null,
    projectId ?? null,
    paperId ?? null,
    admin.name,
    body,
    nowIso(),
  );

  if (enquiryId) {
    revalidatePath(`/admin/enquiries/${enquiryId}`);
  }
  if (projectId) {
    refreshProject(projectId);
  }
  if (paperId) {
    refreshPaper(paperId);
  }
  return { ok: true, message: "Note added." };
}

export async function addEnquiryNoteAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  // Kept as a named alias so enquiry-specific imports stay readable.
  return addNoteAction(_prev, formData);
}

export async function convertEnquiryAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdminOrRedirect();
  const raw = formObject(formData);
  const enquiryId = Number(raw.enquiryId);
  if (!Number.isFinite(enquiryId)) return { ok: false, error: "Enquiry not found." };
  const enquiry = oneRow<EnquiryRow>("SELECT * FROM enquiries WHERE id = ?", enquiryId);
  if (!enquiry) return { ok: false, error: "Enquiry not found." };
  if (enquiry.status === "converted") {
    const existing = oneRow<ProjectRow>("SELECT * FROM projects WHERE enquiry_id = ? ORDER BY id DESC LIMIT 1", enquiryId);
    if (existing) redirect(`/admin/projects/${existing.id}`);
    return { ok: false, error: "This enquiry has already been converted." };
  }

  const parsed = projectSchema.safeParse({
    title: raw.title,
    clientName: raw.clientName,
    clientEmail: raw.clientEmail,
    institution: raw.institution || "",
    discipline: raw.discipline || "",
    service: raw.service,
    status: raw.status || "discovery",
    budget: raw.budget || "",
    startDate: raw.startDate || "",
    dueDate: raw.dueDate || "",
    summary: raw.summary || "",
  });
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const input = parsed.data;

  const projectId = createProjectRecord({ ...input, enquiryId });
  const paperStage = ENQUIRY_TO_PAPER_STAGE[(enquiry.stage as EnquiryStage) ?? "idea"] ?? "idea";
  createPaperRecord({
    projectId,
    title: input.title,
    paperType: SERVICE_TO_PAPER_TYPE[input.service],
    targetOutlet: enquiry.target_outlet,
    stage: paperStage,
    status: "active",
    wordCount: 0,
    dueDate: input.dueDate,
    notes: "",
  });
  insertMilestones(projectId, buildDefaultMilestones(input.startDate, input.dueDate));
  run("UPDATE enquiries SET status = 'converted', updated_at = ? WHERE id = ?", nowIso(), enquiryId);
  run(
    "INSERT INTO notes (enquiry_id, project_id, paper_id, author, body, created_at) VALUES (?, ?, NULL, ?, ?, ?)",
    enquiryId,
    projectId,
    "ResearchNest",
    `Enquiry converted into a project and manuscript workspace.`,
    nowIso(),
  );

  logActivity({
    adminId: admin.id,
    adminName: admin.name,
    action: "enquiry.convert",
    entityType: "project",
    entityId: projectId,
    summary: `Converted enquiry ${enquiry.reference} into project`,
  });
  const warning = await sendWelcomeIfRequested(projectId, raw.sendWelcome === "on");
  const outcome = warning.includes("could not") ? "?email=failed" : "";
  revalidatePath("/admin");
  revalidatePath("/admin/enquiries");
  revalidatePath(`/admin/enquiries/${enquiryId}`);
  revalidatePath("/admin/projects");
  revalidatePath("/admin/activity");
  redirect(`/admin/projects/${projectId}?created=1${outcome ? `&email=${warning.includes("could not") ? "failed" : "sent"}` : ""}`);
}

// ── projects ───────────────────────────────────────────────────────────────

export async function createProjectAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdminOrRedirect();
  const raw = formObject(formData);
  const parsed = projectSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const input = parsed.data;

  const projectId = createProjectRecord(input);
  const stage = (raw.paperStage as PaperStage) || ENQUIRY_TO_PAPER_STAGE.idea;
  createPaperRecord({
    projectId,
    title: raw.paperTitle?.trim() || input.title,
    paperType: SERVICE_TO_PAPER_TYPE[input.service],
    targetOutlet: raw.targetOutlet?.trim() || "",
    stage,
    status: "active",
    wordCount: 0,
    dueDate: input.dueDate,
    notes: "",
  });
  insertMilestones(projectId, buildDefaultMilestones(input.startDate, input.dueDate));
  logActivity({
    adminId: admin.id,
    adminName: admin.name,
    action: "project.create",
    entityType: "project",
    entityId: projectId,
    summary: `Created project for ${input.clientName} — ${input.title}`,
  });
  await sendWelcomeIfRequested(projectId, raw.sendWelcome === "on");

  revalidatePath("/admin");
  revalidatePath("/admin/projects");
  revalidatePath("/admin/activity");
  redirect(`/admin/projects/${projectId}?created=1`);
}

export async function updateProjectAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdminOrRedirect();
  const raw = formObject(formData);
  const projectId = Number(raw.projectId);
  if (!Number.isFinite(projectId)) return { ok: false, error: "Project not found." };
  const parsed = projectSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const input = parsed.data;

  const existing = getProject(projectId);
  if (!existing) return { ok: false, error: "Project not found." };

  run(
    `UPDATE projects SET title = ?, client_name = ?, client_email = ?, institution = ?, discipline = ?, service = ?, status = ?,
       budget = ?, start_date = ?, due_date = ?, summary = ?, updated_at = ? WHERE id = ?`,
    input.title,
    input.clientName,
    input.clientEmail,
    input.institution,
    input.discipline,
    input.service,
    input.status,
    input.budget,
    input.startDate,
    input.dueDate,
    input.summary,
    nowIso(),
    projectId,
  );
  logActivity({
    adminId: admin.id,
    adminName: admin.name,
    action: "project.update",
    entityType: "project",
    entityId: projectId,
    summary: `Updated project details for ${input.title}`,
  });
  refreshProject(projectId);
  return { ok: true, message: "Project details saved." };
}

export async function addMilestoneAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdminOrRedirect();
  const parsed = milestoneSchema.safeParse(formObject(formData));
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const m = parsed.data;
  const project = getProject(m.projectId);
  if (!project) return { ok: false, error: "Project not found." };
  const max = oneRow<{ m: number | null }>("SELECT MAX(sort_order) AS m FROM milestones WHERE project_id = ?", m.projectId)?.m ?? 0;
  const now = nowIso();
  run(
    `INSERT INTO milestones (project_id, title, description, due_date, status, client_visible, sort_order, completed_at, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    m.projectId,
    m.title,
    m.description,
    m.dueDate,
    m.status,
    m.clientVisible === "on" ? 1 : 0,
    max + 1,
    m.status === "completed" ? now : null,
    now,
    now,
  );
  logActivity({
    adminId: admin.id,
    adminName: admin.name,
    action: "project.milestone_add",
    entityType: "project",
    entityId: m.projectId,
    summary: `Added milestone "${m.title}" to ${project.code}`,
  });
  refreshProject(m.projectId);
  return { ok: true, message: "Milestone added." };
}

export async function updateMilestoneAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdminOrRedirect();
  const raw = formObject(formData);
  const milestoneId = Number(raw.milestoneId);
  if (!Number.isFinite(milestoneId)) return { ok: false, error: "Milestone not found." };
  const existing = oneRow<{ id: number; project_id: number; status: string; completed_at: string | null }>(
    "SELECT id, project_id, status, completed_at FROM milestones WHERE id = ?",
    milestoneId,
  );
  if (!existing) return { ok: false, error: "Milestone not found." };
  const parsed = milestoneSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const m = parsed.data;
  const now = nowIso();
  const completedAt = m.status === "completed" ? existing.completed_at || now : null;
  run(
    `UPDATE milestones SET title = ?, description = ?, due_date = ?, status = ?, client_visible = ?, completed_at = ?, updated_at = ? WHERE id = ?`,
    m.title,
    m.description,
    m.dueDate,
    m.status,
    m.clientVisible === "on" ? 1 : 0,
    completedAt,
    now,
    milestoneId,
  );
  refreshProject(existing.project_id);
  return { ok: true, message: "Milestone updated." };
}

export async function setMilestoneStatusAction(formData: FormData): Promise<void> {
  await requireAdminOrRedirect();
  const milestoneId = Number(formData.get("milestoneId"));
  const status = String(formData.get("status") || "");
  if (!Number.isFinite(milestoneId) || !["pending", "in_progress", "completed"].includes(status)) return;
  const existing = oneRow<{ project_id: number; completed_at: string | null }>(
    "SELECT project_id, completed_at FROM milestones WHERE id = ?",
    milestoneId,
  );
  if (!existing) return;
  const now = nowIso();
  run(
    "UPDATE milestones SET status = ?, completed_at = ?, updated_at = ? WHERE id = ?",
    status,
    status === "completed" ? existing.completed_at || now : null,
    now,
    milestoneId,
  );
  refreshProject(existing.project_id);
}

export async function deleteMilestoneAction(formData: FormData): Promise<void> {
  await requireAdminOrRedirect();
  const milestoneId = Number(formData.get("milestoneId"));
  if (!Number.isFinite(milestoneId)) return;
  const existing = oneRow<{ project_id: number }>("SELECT project_id FROM milestones WHERE id = ?", milestoneId);
  if (!existing) return;
  run("DELETE FROM milestones WHERE id = ?", milestoneId);
  refreshProject(existing.project_id);
}

export async function addMessageAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdminOrRedirect();
  const parsed = messageSchema.safeParse(formObject(formData));
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const { projectId, body, emailClient } = parsed.data;
  const project = getProject(projectId);
  if (!project) return { ok: false, error: "Project not found." };

  const shouldEmail = emailClient === "on";
  run(
    "INSERT INTO messages (project_id, body, email_client, created_by, created_at) VALUES (?, ?, ?, ?, ?)",
    projectId,
    body,
    shouldEmail ? 1 : 0,
    admin.name,
    nowIso(),
  );
  run("UPDATE projects SET updated_at = ? WHERE id = ?", nowIso(), projectId);
  refreshProject(projectId);

  if (!shouldEmail) {
    return { ok: true, message: "Update posted to the client tracker." };
  }

  const email = projectUpdateEmail(project, body);
  const result = await sendEmail({
    to: project.client_email,
    toName: project.client_name,
    subject: email.subject,
    html: email.html,
    text: email.text,
    kind: "project_update",
    projectId,
    replyTo: process.env.ENQUIRY_NOTIFICATION_EMAIL || undefined,
  });
  if (!result.ok) {
    return { ok: true, message: "Update posted to the tracker, but the email could not be delivered. Check Outbox for details." };
  }
  return {
    ok: true,
    message: result.status === "logged" ? "Update posted. Email is ready in the Outbox (provider not configured)." : "Update posted and emailed to the client.",
  };
}

// ── papers ─────────────────────────────────────────────────────────────────

export async function createPaperAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdminOrRedirect();
  const raw = formObject(formData);
  const projectId = Number(raw.projectId);
  if (!Number.isFinite(projectId)) return { ok: false, error: "Project not found." };
  if (!getProject(projectId)) return { ok: false, error: "Project not found." };
  const parsed = paperSchema.safeParse({ ...raw, dueDate: raw.dueDate || "" });
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };

  const paperId = createPaperRecord({ ...parsed.data, projectId });
  refreshProject(projectId);
  refreshPaper(paperId);
  return { ok: true, message: "Manuscript added to this project." };
}

export async function updatePaperAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdminOrRedirect();
  const raw = formObject(formData);
  const paperId = Number(raw.paperId);
  if (!Number.isFinite(paperId)) return { ok: false, error: "Manuscript not found." };
  const existing = oneRow<PaperRow>("SELECT * FROM papers WHERE id = ?", paperId);
  if (!existing) return { ok: false, error: "Manuscript not found." };
  const parsed = paperSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const p = parsed.data;

  run(
    `UPDATE papers SET title = ?, paper_type = ?, target_outlet = ?, stage = ?, status = ?, word_count = ?, due_date = ?, notes = ?, updated_at = ? WHERE id = ?`,
    p.title,
    p.paperType,
    p.targetOutlet,
    p.stage,
    p.status,
    p.wordCount,
    p.dueDate,
    p.notes,
    nowIso(),
    paperId,
  );
  refreshPaper(paperId);
  return { ok: true, message: "Manuscript details saved." };
}

export async function updatePaperStageAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdminOrRedirect();
  const raw = formObject(formData);
  const parsed = paperStageSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const input = parsed.data;

  const existing = getProjectWithPaper(input.paperId);
  if (!existing) return { ok: false, error: "Manuscript not found." };
  const { paper, project } = existing;

  run(
    "UPDATE papers SET stage = ?, status = ?, word_count = ?, due_date = ?, updated_at = ? WHERE id = ?",
    input.stage,
    input.status,
    input.wordCount,
    input.dueDate,
    nowIso(),
    input.paperId,
  );
  run("UPDATE projects SET updated_at = ? WHERE id = ?", nowIso(), project.id);
  refreshPaper(input.paperId);

  if (input.notify !== "on") {
    return { ok: true, message: "Manuscript progress updated." };
  }
  const updatedPaper: PaperRow = {
    ...paper,
    stage: input.stage,
    status: input.status,
    word_count: input.wordCount,
    due_date: input.dueDate,
  };
  const email = paperStageEmail(project, updatedPaper);
  const result = await sendEmail({
    to: project.client_email,
    toName: project.client_name,
    subject: email.subject,
    html: email.html,
    text: email.text,
    kind: "stage_update",
    projectId: project.id,
    replyTo: process.env.ENQUIRY_NOTIFICATION_EMAIL || undefined,
  });
  if (!result.ok) {
    return { ok: true, message: "Progress saved, but the client email could not be delivered. Check Outbox for details." };
  }
  return {
    ok: true,
    message: result.status === "logged" ? "Progress saved. Client email is ready in the Outbox." : "Progress saved and the client has been notified.",
  };
}

function getProjectWithPaper(paperId: number): { paper: PaperRow; project: ProjectRow } | undefined {
  const paper = oneRow<PaperRow>("SELECT * FROM papers WHERE id = ?", paperId);
  if (!paper) return undefined;
  const project = oneRow<ProjectRow>("SELECT * FROM projects WHERE id = ?", paper.project_id);
  if (!project) return undefined;
  return { paper, project };
}

export async function deletePaperVersionAction(formData: FormData): Promise<void> {
  await requireAdminOrRedirect();
  const versionId = Number(formData.get("versionId"));
  if (!Number.isFinite(versionId)) return;
  const version = oneRow<{ id: number; paper_id: number; file_id: number }>(
    "SELECT id, paper_id, file_id FROM paper_versions WHERE id = ?",
    versionId,
  );
  if (!version) return;
  const file = getFileRow(version.file_id);
  run("DELETE FROM paper_versions WHERE id = ?", versionId);
  run("DELETE FROM files WHERE id = ?", version.file_id);
  if (file) removeStoredFile(file);
  refreshPaper(version.paper_id);
}

// ── shared helpers for proposals, invoices & team ────────────────────────────

function nextDocumentNumber(prefix: "PROP" | "INV", table: "proposals" | "invoices"): string {
  const year = new Date().getFullYear();
  const base = Number(oneRow<{ m: number | null }>(`SELECT MAX(id) AS m FROM ${table}`)?.m ?? 0);
  for (let n = base + 1; n < base + 1000; n += 1) {
    const candidate = `${prefix}-${year}-${String(n).padStart(4, "0")}`;
    const exists = oneRow<{ id: number }>(`SELECT id FROM ${table} WHERE number = ?`, candidate);
    if (!exists) return candidate;
  }
  return `${prefix}-${year}-${Date.now().toString(36).toUpperCase()}`;
}

async function deliverProjectEmail(
  project: ProjectRow,
  email: { subject: string; html: string; text: string },
  kind: string,
): Promise<{ ok: boolean; note: string }> {
  const result = await sendEmail({
    to: project.client_email,
    toName: project.client_name,
    subject: email.subject,
    html: email.html,
    text: email.text,
    kind,
    projectId: project.id,
    replyTo: process.env.ENQUIRY_NOTIFICATION_EMAIL || undefined,
  });
  if (!result.ok) {
    return { ok: false, note: " The email could not be delivered — check Outbox for details." };
  }
  if (result.status === "logged") {
    return { ok: true, note: " Email is ready in the Outbox (email provider not configured)." };
  }
  return { ok: true, note: " The client has been emailed." };
}

function refreshAccounting(projectId?: number) {
  revalidatePath("/admin");
  revalidatePath("/admin/activity");
  if (projectId) refreshProject(projectId);
}

// ── proposals ───────────────────────────────────────────────────────────────

export async function createProposalAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdminOrRedirect();
  const parsed = proposalSchema.safeParse(formObject(formData));
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const input = parsed.data;
  const project = getProject(input.projectId);
  if (!project) return { ok: false, error: "Project not found." };

  const now = nowIso();
  const number = nextDocumentNumber("PROP", "proposals");
  run(
    `INSERT INTO proposals (project_id, number, title, scope, deliverables, amount, tax_note, valid_until, notes, status, created_by, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'draft', ?, ?, ?)`,
    project.id,
    number,
    input.title,
    input.scope,
    input.deliverables,
    input.amount,
    input.taxNote,
    input.validUntil,
    input.notes,
    admin.name,
    now,
    now,
  );
  logActivity({
    adminId: admin.id,
    adminName: admin.name,
    action: "proposal.create",
    entityType: "proposal",
    entityId: project.id,
    summary: `Drafted proposal ${number} (${formatINR(input.amount)}) for ${project.code}`,
  });
  refreshAccounting(project.id);
  return { ok: true, message: `Proposal ${number} saved as a draft. Review it, then send it to the client.` };
}

export async function updateProposalAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdminOrRedirect();
  const raw = formObject(formData);
  const proposalId = Number(raw.proposalId);
  if (!Number.isFinite(proposalId)) return { ok: false, error: "Proposal not found." };
  const existing = getProposal(proposalId);
  if (!existing) return { ok: false, error: "Proposal not found." };
  if (existing.status !== "draft") {
    return { ok: false, error: "Only draft proposals can be edited. Create a new version if the scope has changed." };
  }
  const parsed = proposalSchema.safeParse({ ...raw, projectId: existing.project_id });
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const input = parsed.data;
  run(
    `UPDATE proposals SET title = ?, scope = ?, deliverables = ?, amount = ?, tax_note = ?, valid_until = ?, notes = ?, updated_at = ? WHERE id = ?`,
    input.title,
    input.scope,
    input.deliverables,
    input.amount,
    input.taxNote,
    input.validUntil,
    input.notes,
    nowIso(),
    proposalId,
  );
  logActivity({
    adminId: admin.id,
    adminName: admin.name,
    action: "proposal.update",
    entityType: "proposal",
    entityId: existing.project_id,
    summary: `Updated draft proposal ${existing.number}`,
  });
  refreshAccounting(existing.project_id);
  return { ok: true, message: `Proposal ${existing.number} saved.` };
}

export async function sendProposalAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdminOrRedirect();
  const proposalId = Number(formData.get("proposalId"));
  const proposal = Number.isFinite(proposalId) ? getProposal(proposalId) : undefined;
  if (!proposal) return { ok: false, error: "Proposal not found." };
  if (!["draft", "sent"].includes(proposal.status)) {
    return { ok: false, error: "This proposal has already been accepted or closed." };
  }
  const project = getProject(proposal.project_id);
  if (!project) return { ok: false, error: "Project not found." };
  const now = nowIso();
  run("UPDATE proposals SET status = 'sent', sent_at = ?, updated_at = ? WHERE id = ?", now, now, proposal.id);
  const updated: ProposalRow = { ...proposal, status: "sent", sent_at: now, updated_at: now };
  const email = proposalEmail(project, updated);
  const delivery = await deliverProjectEmail(project, email, "proposal");
  logActivity({
    adminId: admin.id,
    adminName: admin.name,
    action: "proposal.send",
    entityType: "proposal",
    entityId: project.id,
    summary: `Sent proposal ${proposal.number} to ${project.client_name}${delivery.ok ? "" : " (email failed)"}`,
  });
  refreshAccounting(project.id);
  if (!delivery.ok) {
    return {
      ok: true,
      message: `Proposal ${proposal.number} is now visible in the client portal, but the email could not be delivered. Check Outbox for details.`,
    };
  }
  return { ok: true, message: `Proposal ${proposal.number} sent.${delivery.note}` };
}

export async function deleteProposalAction(formData: FormData): Promise<void> {
  const admin = await requireAdminOrRedirect();
  const proposalId = Number(formData.get("proposalId"));
  if (!Number.isFinite(proposalId)) return;
  const proposal = getProposal(proposalId);
  if (!proposal) return;
  if (!["draft", "declined", "expired"].includes(proposal.status)) return;
  run("DELETE FROM proposals WHERE id = ?", proposalId);
  logActivity({
    adminId: admin.id,
    adminName: admin.name,
    action: "proposal.delete",
    entityType: "proposal",
    entityId: proposal.project_id,
    summary: `Deleted proposal ${proposal.number}`,
  });
  refreshAccounting(proposal.project_id);
}

// ── invoices ────────────────────────────────────────────────────────────────

export async function createInvoiceAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdminOrRedirect();
  const raw = formObject(formData);
  const parsed = invoiceSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const input = parsed.data;
  const project = getProject(input.projectId);
  if (!project) return { ok: false, error: "Project not found." };
  const proposalId = Number(raw.proposalId);
  const proposal = Number.isFinite(proposalId) && proposalId > 0 ? getProposal(proposalId) : undefined;
  const number = nextDocumentNumber("INV", "invoices");
  const now = nowIso();
  run(
    `INSERT INTO invoices (project_id, proposal_id, number, title, description, amount, tax_note, due_date, status, created_by, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'draft', ?, ?, ?)`,
    project.id,
    proposal && proposal.project_id === project.id ? proposal.id : null,
    number,
    input.title,
    input.description,
    input.amount,
    input.taxNote,
    input.dueDate || toDateInput(addDays(new Date(), 7)),
    admin.name,
    now,
    now,
  );
  logActivity({
    adminId: admin.id,
    adminName: admin.name,
    action: "invoice.create",
    entityType: "invoice",
    entityId: project.id,
    summary: `Drafted invoice ${number} (${formatINR(input.amount)}) for ${project.code}`,
  });
  refreshAccounting(project.id);
  return { ok: true, message: `Invoice ${number} saved as a draft. Issue it when you are ready to request payment.` };
}

export async function updateInvoiceAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdminOrRedirect();
  const raw = formObject(formData);
  const invoiceId = Number(raw.invoiceId);
  if (!Number.isFinite(invoiceId)) return { ok: false, error: "Invoice not found." };
  const existing = getInvoice(invoiceId);
  if (!existing) return { ok: false, error: "Invoice not found." };
  if (existing.status !== "draft") {
    return { ok: false, error: "Only draft invoices can be edited. Void and re-issue if the amount has changed." };
  }
  const parsed = invoiceSchema.safeParse({ ...raw, projectId: existing.project_id });
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const input = parsed.data;
  run(
    `UPDATE invoices SET title = ?, description = ?, amount = ?, tax_note = ?, due_date = ?, updated_at = ? WHERE id = ?`,
    input.title,
    input.description,
    input.amount,
    input.taxNote,
    input.dueDate || existing.due_date,
    nowIso(),
    invoiceId,
  );
  logActivity({
    adminId: admin.id,
    adminName: admin.name,
    action: "invoice.update",
    entityType: "invoice",
    entityId: existing.project_id,
    summary: `Updated draft invoice ${existing.number}`,
  });
  refreshAccounting(existing.project_id);
  return { ok: true, message: `Invoice ${existing.number} saved.` };
}

export async function issueInvoiceAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdminOrRedirect();
  const invoiceId = Number(formData.get("invoiceId"));
  const invoice = Number.isFinite(invoiceId) ? getInvoice(invoiceId) : undefined;
  if (!invoice) return { ok: false, error: "Invoice not found." };
  if (invoice.status !== "draft") {
    return { ok: false, error: "This invoice has already been issued or closed." };
  }
  const project = getProject(invoice.project_id);
  if (!project) return { ok: false, error: "Project not found." };
  const now = nowIso();
  run("UPDATE invoices SET status = 'issued', issued_at = ?, updated_at = ? WHERE id = ?", now, now, invoice.id);
  const updated: InvoiceRow = { ...invoice, status: "issued", issued_at: now, updated_at: now };
  const payOnline = getPaymentConfig().configured;
  const delivery = await deliverProjectEmail(project, invoiceEmail(project, updated, payOnline), "invoice");
  logActivity({
    adminId: admin.id,
    adminName: admin.name,
    action: "invoice.issue",
    entityType: "invoice",
    entityId: project.id,
    summary: `Issued invoice ${invoice.number} (${formatINR(invoice.amount)}) for ${project.code}`,
  });
  refreshAccounting(project.id);
  if (!delivery.ok) {
    return {
      ok: true,
      message: `Invoice ${invoice.number} is now visible in the client portal, but the email could not be delivered. Check Outbox for details.`,
    };
  }
  return { ok: true, message: `Invoice ${invoice.number} issued.${delivery.note}` };
}

export async function markInvoicePaidAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdminOrRedirect();
  const parsed = markPaidSchema.safeParse(formObject(formData));
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const input = parsed.data;
  const invoice = getInvoice(input.invoiceId);
  if (!invoice) return { ok: false, error: "Invoice not found." };
  if (invoice.status !== "issued") {
    return { ok: false, error: "Only issued, unpaid invoices can be marked as paid." };
  }
  const project = getProject(invoice.project_id);
  if (!project) return { ok: false, error: "Project not found." };
  const now = nowIso();
  run(
    "UPDATE invoices SET status = 'paid', paid_at = ?, payment_method = ?, payment_reference = ?, updated_at = ? WHERE id = ?",
    now,
    input.paymentMethod,
    input.paymentReference,
    now,
    invoice.id,
  );
  const updated: InvoiceRow = {
    ...invoice,
    status: "paid",
    paid_at: now,
    payment_method: input.paymentMethod,
    payment_reference: input.paymentReference,
    updated_at: now,
  };
  const delivery = await deliverProjectEmail(project, paymentReceiptEmail(project, updated), "payment_receipt");
  logActivity({
    adminId: admin.id,
    adminName: admin.name,
    action: "invoice.paid",
    entityType: "invoice",
    entityId: project.id,
    summary: `Marked invoice ${invoice.number} paid via ${paymentMethodLabel(input.paymentMethod)} (${formatINR(invoice.amount)})`,
  });
  refreshAccounting(project.id);
  if (!delivery.ok) {
    return {
      ok: true,
      message: `Payment recorded for invoice ${invoice.number}, but the receipt email could not be delivered. Check Outbox for details.`,
    };
  }
  return { ok: true, message: `Payment recorded for invoice ${invoice.number}.${delivery.note}` };
}

export async function voidInvoiceAction(formData: FormData): Promise<void> {
  const admin = await requireAdminOrRedirect();
  const invoiceId = Number(formData.get("invoiceId"));
  if (!Number.isFinite(invoiceId)) return;
  const invoice = getInvoice(invoiceId);
  if (!invoice || !["draft", "issued"].includes(invoice.status)) return;
  run("UPDATE invoices SET status = 'void', updated_at = ? WHERE id = ?", nowIso(), invoice.id);
  logActivity({
    adminId: admin.id,
    adminName: admin.name,
    action: "invoice.void",
    entityType: "invoice",
    entityId: invoice.project_id,
    summary: `Voided invoice ${invoice.number}`,
  });
  refreshAccounting(invoice.project_id);
}

export async function deleteInvoiceAction(formData: FormData): Promise<void> {
  const admin = await requireAdminOrRedirect();
  const invoiceId = Number(formData.get("invoiceId"));
  if (!Number.isFinite(invoiceId)) return;
  const invoice = getInvoice(invoiceId);
  if (!invoice || !["draft", "void"].includes(invoice.status)) return;
  run("DELETE FROM invoices WHERE id = ?", invoiceId);
  logActivity({
    adminId: admin.id,
    adminName: admin.name,
    action: "invoice.delete",
    entityType: "invoice",
    entityId: invoice.project_id,
    summary: `Deleted invoice ${invoice.number}`,
  });
  refreshAccounting(invoice.project_id);
}

// ── team management (workspace owners only) ──────────────────────────────────

export async function addTeamMemberAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdminOrRedirect();
  if (!isOwner(admin)) return { ok: false, error: "Only workspace owners can add team members." };
  const parsed = teamMemberSchema.safeParse(formObject(formData));
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const input = parsed.data;
  if (findAdminByEmail(input.email)) {
    return { ok: false, error: "A team member with that email address already exists." };
  }
  const id = createAdmin(input);
  logActivity({
    adminId: admin.id,
    adminName: admin.name,
    action: "team.add",
    entityType: "admin",
    entityId: id,
    summary: `Added ${input.name} as ${input.role}`,
  });
  revalidatePath("/admin/team");
  revalidatePath("/admin/activity");
  return {
    ok: true,
    message: `${input.name} can now sign in as ${input.role === "owner" ? "an owner" : "a manager"}. Share the password securely — they can change it in Settings.`,
  };
}

export async function updateTeamMemberRoleAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdminOrRedirect();
  if (!isOwner(admin)) return { ok: false, error: "Only workspace owners can change roles." };
  const raw = formObject(formData);
  const targetId = Number(raw.memberId);
  const role = raw.role === "owner" || raw.role === "manager" ? raw.role : null;
  if (!Number.isFinite(targetId) || !role) return { ok: false, error: "Choose a valid role." };
  const target = getAdminById(targetId);
  if (!target) return { ok: false, error: "Team member not found." };
  if (target.id === admin.id) return { ok: false, error: "You cannot change your own role. Ask another owner to do it." };
  if (target.role === "owner" && role === "manager" && countOwners() <= 1) {
    return { ok: false, error: "The workspace needs at least one owner." };
  }
  updateAdminRole(target.id, role);
  logActivity({
    adminId: admin.id,
    adminName: admin.name,
    action: "team.role",
    entityType: "admin",
    entityId: target.id,
    summary: `Changed ${target.name}'s role to ${role}`,
  });
  revalidatePath("/admin/team");
  revalidatePath("/admin/activity");
  return { ok: true, message: `${target.name} is now ${role === "owner" ? "an owner" : "a manager"}.` };
}

export async function removeTeamMemberAction(formData: FormData): Promise<void> {
  const admin = await requireAdminOrRedirect();
  if (!isOwner(admin)) return;
  const targetId = Number(formData.get("memberId"));
  if (!Number.isFinite(targetId) || targetId === admin.id) return;
  const target = getAdminById(targetId);
  if (!target) return;
  if (target.role === "owner" && countOwners() <= 1) return;
  deleteAdminAccount(target.id);
  logActivity({
    adminId: admin.id,
    adminName: admin.name,
    action: "team.remove",
    entityType: "admin",
    entityId: null,
    summary: `Removed team member ${target.name}`,
  });
  revalidatePath("/admin/team");
  revalidatePath("/admin/activity");
}

export async function resetMemberPasswordAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdminOrRedirect();
  if (!isOwner(admin)) return { ok: false, error: "Only workspace owners can reset passwords." };
  const raw = formObject(formData);
  const targetId = Number(raw.memberId);
  const target = Number.isFinite(targetId) ? getAdminById(targetId) : undefined;
  if (!target) return { ok: false, error: "Team member not found." };
  const parsed = passwordSchema.safeParse(raw.newPassword);
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  updateAdminPassword(target.id, parsed.data);
  logActivity({
    adminId: admin.id,
    adminName: admin.name,
    action: "team.password_reset",
    entityType: "admin",
    entityId: target.id,
    summary: `Reset the password for ${target.name}`,
  });
  revalidatePath("/admin/team");
  revalidatePath("/admin/activity");
  return { ok: true, message: `Password reset for ${target.name}. Their existing sessions have been signed out.` };
}

// ── account security (self-service) ─────────────────────────────────────────

export async function changePasswordAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdminOrRedirect();
  const parsed = changePasswordSchema.safeParse(formObject(formData));
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const row = getAdminById(admin.id);
  if (!row) return { ok: false, error: "Account not found." };
  if (!verifyPassword(parsed.data.currentPassword, row.password_hash)) {
    return { ok: false, error: "Your current password is not correct." };
  }
  const keepHash = (await getSessionTokenHash()) ?? undefined;
  updateAdminPassword(admin.id, parsed.data.newPassword, keepHash);
  logActivity({
    adminId: admin.id,
    adminName: admin.name,
    action: "auth.password_change",
    entityType: "admin",
    entityId: admin.id,
    summary: `${admin.name} changed their password`,
  });
  revalidatePath("/admin/activity");
  return { ok: true, message: "Password updated. Your other sessions have been signed out." };
}

export async function startTotpSetupAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdminOrRedirect();
  const row = getAdminById(admin.id);
  if (!row) return { ok: false, error: "Account not found." };
  if (row.totp_enabled) return { ok: false, error: "Two-factor authentication is already on for your account." };
  const secret = generateTotpSecret();
  setTotpPending(admin.id, secret);
  revalidatePath("/admin/settings");
  return {
    ok: true,
    message: "Setup key created. Add it to your authenticator app, then enter the 6-digit code to switch 2FA on.",
  };
}

export async function cancelTotpSetupAction(formData: FormData): Promise<void> {
  const admin = await requireAdminOrRedirect();
  const row = getAdminById(admin.id);
  if (row && !row.totp_enabled) disableTotp(admin.id);
  revalidatePath("/admin/settings");
}

export async function enableTotpAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdminOrRedirect();
  const row = getAdminById(admin.id);
  if (!row) return { ok: false, error: "Account not found." };
  if (row.totp_enabled) return { ok: false, error: "Two-factor authentication is already on." };
  if (!row.totp_secret) return { ok: false, error: "Start the setup first so we can generate a key." };
  const code = String(formData.get("code") || "").trim();
  if (!verifyTotp(row.totp_secret, code)) {
    return { ok: false, error: "That code isn't valid. Check that your authenticator app has the new key and try the current 6-digit code." };
  }
  enableTotp(admin.id);
  logActivity({
    adminId: admin.id,
    adminName: admin.name,
    action: "auth.2fa_enabled",
    entityType: "admin",
    entityId: admin.id,
    summary: `${admin.name} turned on two-factor authentication`,
  });
  revalidatePath("/admin/settings");
  revalidatePath("/admin/activity");
  return { ok: true, message: "Two-factor authentication is now on. You will be asked for a code each time you sign in." };
}

export async function disableTotpAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdminOrRedirect();
  const row = getAdminById(admin.id);
  if (!row) return { ok: false, error: "Account not found." };
  if (!row.totp_enabled) return { ok: false, error: "Two-factor authentication is not on." };
  const password = String(formData.get("password") || "");
  if (!verifyPassword(password, row.password_hash)) {
    return { ok: false, error: "Enter your current password to turn off two-factor authentication." };
  }
  disableTotp(admin.id);
  logActivity({
    adminId: admin.id,
    adminName: admin.name,
    action: "auth.2fa_disabled",
    entityType: "admin",
    entityId: admin.id,
    summary: `${admin.name} turned off two-factor authentication`,
  });
  revalidatePath("/admin/settings");
  revalidatePath("/admin/activity");
  return { ok: true, message: "Two-factor authentication is off for your account." };
}

// ── settings ────────────────────────────────────────────────────────────────

export async function saveAiSettingsAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdminOrRedirect();
  if (!isOwner(admin)) return { ok: false, error: "Only workspace owners can change AI settings." };
  const baseUrl = String(formData.get("baseUrl") || "").trim().replace(/\/+$/, "");
  const model = String(formData.get("model") || "").trim();
  const apiKey = String(formData.get("apiKey") || "").trim();
  const clearKey = formData.get("clearKey") === "on";

  if (baseUrl) {
    let valid = false;
    try {
      const url = new URL(baseUrl);
      valid = url.protocol === "https:" || url.protocol === "http:";
    } catch {
      valid = false;
    }
    if (!valid) return { ok: false, error: "Enter a valid API base URL (for example https://api.openai.com/v1)." };
  }
  if (model.length > 80) return { ok: false, error: "The model name is too long." };
  if (apiKey && apiKey.length > 300) return { ok: false, error: "The API key is too long." };

  if (baseUrl) setSetting("ai_base_url", baseUrl);
  else deleteSetting("ai_base_url");
  if (model) setSetting("ai_model", model);
  else deleteSetting("ai_model");
  if (clearKey) deleteSetting("ai_api_key");
  else if (apiKey) setSetting("ai_api_key", apiKey);

  logActivity({
    adminId: admin.id,
    adminName: admin.name,
    action: "settings.ai",
    entityType: "settings",
    entityId: null,
    summary: `Updated AI assistant settings${apiKey ? " (new API key saved)" : ""}${clearKey ? " (saved key removed)" : ""}`,
  });
  revalidatePath("/admin/settings");
  revalidatePath("/admin/activity");
  return { ok: true, message: "AI assistant settings saved. Keys are stored on the server and never shown on screen." };
}

// ── AI-assisted research tools ───────────────────────────────────────────────

export async function aiEnquiryBriefAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdminOrRedirect();
  const enquiryId = Number(formData.get("enquiryId"));
  const enquiry = Number.isFinite(enquiryId) ? getEnquiry(enquiryId) : undefined;
  if (!enquiry) return { ok: false, error: "Enquiry not found." };
  if (enquiry.description.trim().length < 20) {
    return { ok: false, error: "The enquiry description is too short to summarise. Add the client's brief first." };
  }
  const result = await aiComplete({
    system: AI_SYSTEM_PROMPT,
    prompt: enquiryBriefPrompt({
      reference: enquiry.reference,
      full_name: enquiry.full_name,
      email: enquiry.email,
      institution: enquiry.institution,
      discipline: enquiry.discipline,
      service: serviceLabel(enquiry.service),
      topic: enquiry.topic,
      stage: enquiryStageLabel(enquiry.stage),
      target_outlet: enquiry.target_outlet,
      deadline: enquiry.deadline,
      budget: enquiry.budget,
      description: enquiry.description,
    }),
    maxTokens: 700,
    temperature: 0.3,
  });
  if (!result.ok) return { ok: false, error: result.error };
  logActivity({
    adminId: admin.id,
    adminName: admin.name,
    action: "ai.enquiry_brief",
    entityType: "enquiry",
    entityId: enquiry.id,
    summary: `Generated an AI scope brief for ${enquiry.reference}`,
  });
  revalidatePath("/admin/activity");
  return { ok: true, message: "Draft generated. Review and edit before using it — AI output is a starting point, not a final assessment.", output: result.text };
}

export async function aiEnquiryReplyAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdminOrRedirect();
  const enquiryId = Number(formData.get("enquiryId"));
  const enquiry = Number.isFinite(enquiryId) ? getEnquiry(enquiryId) : undefined;
  if (!enquiry) return { ok: false, error: "Enquiry not found." };
  const result = await aiComplete({
    system: AI_SYSTEM_PROMPT,
    prompt: enquiryReplyPrompt({
      reference: enquiry.reference,
      full_name: enquiry.full_name,
      service: serviceLabel(enquiry.service),
      topic: enquiry.topic,
      stage: enquiryStageLabel(enquiry.stage),
      target_outlet: enquiry.target_outlet,
      deadline: enquiry.deadline,
      description: enquiry.description,
      institution: enquiry.institution,
    }),
    maxTokens: 550,
    temperature: 0.5,
  });
  if (!result.ok) return { ok: false, error: result.error };
  logActivity({
    adminId: admin.id,
    adminName: admin.name,
    action: "ai.enquiry_reply",
    entityType: "enquiry",
    entityId: enquiry.id,
    summary: `Generated an AI reply draft for ${enquiry.reference}`,
  });
  revalidatePath("/admin/activity");
  return { ok: true, message: "Reply draft generated. Edit it to add specifics before sending.", output: result.text };
}

export async function aiPaperAbstractAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdminOrRedirect();
  const paperId = Number(formData.get("paperId"));
  const paper = Number.isFinite(paperId) ? getPaper(paperId) : undefined;
  if (!paper) return { ok: false, error: "Manuscript not found." };
  const result = await aiComplete({
    system: AI_SYSTEM_PROMPT,
    prompt: paperAbstractPrompt({
      title: paper.title,
      paper_type: paperTypeLabel(paper.paper_type),
      target_outlet: paper.target_outlet,
      stage: paperStageLabel(paper.stage),
      abstract: paper.abstract,
      keywords: paper.keywords,
      notes: paper.notes,
    }),
    maxTokens: 800,
    temperature: 0.45,
  });
  if (!result.ok) return { ok: false, error: result.error };
  logActivity({
    adminId: admin.id,
    adminName: admin.name,
    action: "ai.paper_abstract",
    entityType: "paper",
    entityId: paper.id,
    summary: `Generated title & abstract suggestions for "${paper.title}"`,
  });
  revalidatePath("/admin/activity");
  return { ok: true, message: "Suggestions generated. Save the abstract in the manuscript details after the researcher reviews it.", output: result.text };
}

export async function aiPaperReviewerAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdminOrRedirect();
  const paperId = Number(formData.get("paperId"));
  const paper = Number.isFinite(paperId) ? getPaper(paperId) : undefined;
  if (!paper) return { ok: false, error: "Manuscript not found." };
  const comments = String(formData.get("comments") || "").trim();
  if (comments.length < 20) {
    return { ok: false, error: "Paste the reviewer or editor comments first (at least 20 characters)." };
  }
  if (comments.length > 12000) return { ok: false, error: "Reviewer comments are too long. Trim them to the key points." };
  const result = await aiComplete({
    system: AI_SYSTEM_PROMPT,
    prompt: paperReviewerPrompt(
      { title: paper.title, target_outlet: paper.target_outlet, stage: paperStageLabel(paper.stage) },
      comments,
    ),
    maxTokens: 1100,
    temperature: 0.3,
  });
  if (!result.ok) return { ok: false, error: result.error };
  logActivity({
    adminId: admin.id,
    adminName: admin.name,
    action: "ai.reviewer_response",
    entityType: "paper",
    entityId: paper.id,
    summary: `Drafted a reviewer response for "${paper.title}"`,
  });
  revalidatePath("/admin/activity");
  return { ok: true, message: "Response draft generated. Check every [To confirm] placeholder with the researcher.", output: result.text };
}

export async function aiClientUpdateAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await requireAdminOrRedirect();
  const projectId = Number(formData.get("projectId"));
  const project = Number.isFinite(projectId) ? getProject(projectId) : undefined;
  if (!project) return { ok: false, error: "Project not found." };
  const notes = String(formData.get("notes") || "").trim();
  if (notes.length < 15) return { ok: false, error: "Add a few rough notes about what happened first." };
  if (notes.length > 3000) return { ok: false, error: "Those notes are too long. Keep them to the key points." };
  const result = await aiComplete({
    system: AI_SYSTEM_PROMPT,
    prompt: clientUpdatePrompt(
      { code: project.code, title: project.title, client_name: project.client_name, service: serviceLabel(project.service) },
      notes,
    ),
    maxTokens: 350,
    temperature: 0.5,
  });
  if (!result.ok) return { ok: false, error: result.error };
  logActivity({
    adminId: admin.id,
    adminName: admin.name,
    action: "ai.client_update",
    entityType: "project",
    entityId: project.id,
    summary: `Drafted a client update for ${project.code}`,
  });
  revalidatePath("/admin/activity");
  return { ok: true, message: "Update drafted. Paste it into the client update box, adjust as needed, and choose whether to email the client.", output: result.text };
}
