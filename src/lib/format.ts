export const SERVICE_KEYS = ["journal", "book", "conference", "other"] as const;
export type ServiceKey = (typeof SERVICE_KEYS)[number];

export const SERVICE_LABELS: Record<ServiceKey, string> = {
  journal: "Journal Paper",
  book: "Book Chapter",
  conference: "Conference Paper",
  other: "Other / Not sure yet",
};

export const ENQUIRY_STAGES = [
  "idea",
  "proposal",
  "data_collection",
  "analysis",
  "draft",
  "revision",
] as const;
export type EnquiryStage = (typeof ENQUIRY_STAGES)[number];

export const ENQUIRY_STAGE_LABELS: Record<EnquiryStage, string> = {
  idea: "Research idea",
  proposal: "Proposal / synopsis",
  data_collection: "Data collection",
  analysis: "Analysis",
  draft: "Full draft ready",
  revision: "Revision / reviewer comments",
};

export const ENQUIRY_STATUSES = ["new", "reviewing", "contacted", "converted", "archived"] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export const ENQUIRY_STATUS_LABELS: Record<EnquiryStatus, string> = {
  new: "New",
  reviewing: "Reviewing",
  contacted: "Contacted",
  converted: "Converted",
  archived: "Archived",
};

export const BUDGET_OPTIONS = [
  "Not sure yet",
  "₹15,000 – ₹30,000",
  "₹30,000 – ₹60,000",
  "₹60,000 – ₹1,00,000",
  "₹1,00,000+",
] as const;

export const PROJECT_STATUSES = [
  "discovery",
  "proposal",
  "active",
  "review",
  "delivered",
  "on_hold",
] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  discovery: "Discovery",
  proposal: "Proposal sent",
  active: "In progress",
  review: "In review",
  delivered: "Delivered",
  on_hold: "On hold",
};

export const PAPER_TYPES = ["journal", "book_chapter", "conference", "review", "other"] as const;
export type PaperType = (typeof PAPER_TYPES)[number];

export const PAPER_TYPE_LABELS: Record<PaperType, string> = {
  journal: "Journal paper",
  book_chapter: "Book chapter",
  conference: "Conference paper",
  review: "Review / synthesis",
  other: "Other manuscript",
};

export const PAPER_STAGES = [
  "idea",
  "proposal",
  "data_collection",
  "analysis",
  "drafting",
  "revision",
  "submission_ready",
  "submitted",
] as const;
export type PaperStage = (typeof PAPER_STAGES)[number];

export const PAPER_STAGE_LABELS: Record<PaperStage, string> = {
  idea: "Idea & scope",
  proposal: "Proposal & outline",
  data_collection: "Data & evidence",
  analysis: "Analysis & results",
  drafting: "Manuscript drafting",
  revision: "Review & revision",
  submission_ready: "Submission-ready",
  submitted: "Submitted",
};

export const PAPER_STATUSES = ["active", "on_hold", "completed"] as const;
export type PaperStatus = (typeof PAPER_STATUSES)[number];

export const PAPER_STATUS_LABELS: Record<PaperStatus, string> = {
  active: "Active",
  on_hold: "On hold",
  completed: "Completed",
};

export const MILESTONE_STATUSES = ["pending", "in_progress", "completed"] as const;
export type MilestoneStatus = (typeof MILESTONE_STATUSES)[number];

export const MILESTONE_STATUS_LABELS: Record<MilestoneStatus, string> = {
  pending: "Pending",
  in_progress: "In progress",
  completed: "Completed",
};

export function serviceLabel(key: string): string {
  return SERVICE_LABELS[key as ServiceKey] ?? key;
}

export function enquiryStageLabel(key: string): string {
  return ENQUIRY_STAGE_LABELS[key as EnquiryStage] ?? key;
}

export function enquiryStatusLabel(key: string): string {
  return ENQUIRY_STATUS_LABELS[key as EnquiryStatus] ?? key;
}

export function projectStatusLabel(key: string): string {
  return PROJECT_STATUS_LABELS[key as ProjectStatus] ?? key;
}

export function paperTypeLabel(key: string): string {
  return PAPER_TYPE_LABELS[key as PaperType] ?? key;
}

export function paperStageLabel(key: string): string {
  return PAPER_STAGE_LABELS[key as PaperStage] ?? key;
}

export function paperStatusLabel(key: string): string {
  return PAPER_STATUS_LABELS[key as PaperStatus] ?? key;
}

export function milestoneStatusLabel(key: string): string {
  return MILESTONE_STATUS_LABELS[key as MilestoneStatus] ?? key;
}

const DATE_FMT = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const DATETIME_FMT = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Asia/Kolkata",
});

/** Formats a YYYY-MM-DD date (or any parseable date) as "26 Dec 2026". */
export function formatDate(value?: string | null): string {
  if (!value) return "—";
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00Z`) : new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return DATE_FMT.format(date);
}

/** Formats an ISO timestamp in India Standard Time. */
export function formatDateTime(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return DATETIME_FMT.format(date);
}

/** Returns YYYY-MM-DD for a Date, using UTC. */
export function toDateInput(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}

export function daysFromToday(date: string): number {
  const target = new Date(`${date}T00:00:00Z`).getTime();
  const now = new Date();
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return Math.round((target - today) / (24 * 60 * 60 * 1000));
}

export function formatDueDate(date?: string | null): string {
  if (!date) return "No due date";
  const diff = daysFromToday(date);
  if (diff === 0) return "Due today";
  if (diff === 1) return "Due tomorrow";
  if (diff === -1) return "1 day overdue";
  if (diff < 0) return `${Math.abs(diff)} days overdue`;
  return `Due ${formatDate(date)}`;
}

export function formatBytes(bytes: number): string {
  if (!bytes) return "0 KB";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const HONORIFIC = /^(dr|prof|mr|mrs|ms|miss|mx|sir|dame|madam|rev|fr|eng|capt|col|lt|gen|adv|hon)\.?$/i;

/** A natural short name for greetings: "Dr. Meera Iyer" -> "Dr. Iyer", "Sofia Marino" -> "Sofia". */
export function greetingName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "there";
  if (parts.length >= 2 && HONORIFIC.test(parts[0])) return `${parts[0]} ${parts[parts.length - 1]}`;
  return parts[0];
}

export function initials(name: string): string {
  const parts = name.split(/\s+/).filter(Boolean);
  const meaningful = parts.length > 1 ? parts.filter((part) => !HONORIFIC.test(part)) : parts;
  const source = meaningful.length ? meaningful : parts;
  const picked = source.length > 2 ? [source[0], source[source.length - 1]] : source;
  return picked
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function percent(completed: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((completed / total) * 100);
}

export function stageIndex(stage: string): number {
  const i = (PAPER_STAGES as readonly string[]).indexOf(stage);
  return i < 0 ? 0 : i;
}

export function truncate(text: string, length = 140): string {
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length > length ? `${clean.slice(0, length - 1)}…` : clean;
}

export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "contact@researchnest.co.in";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

// ── Team roles ──────────────────────────────────────────────────────────────

export const ADMIN_ROLES = ["owner", "manager"] as const;
export type AdminRole = (typeof ADMIN_ROLES)[number];

export const ADMIN_ROLE_LABELS: Record<AdminRole, string> = {
  owner: "Owner",
  manager: "Manager",
};

export function adminRoleLabel(role: string): string {
  return ADMIN_ROLE_LABELS[role as AdminRole] ?? role;
}

// ── Proposals & invoices ────────────────────────────────────────────────────

export const PROPOSAL_STATUSES = ["draft", "sent", "accepted", "declined", "expired"] as const;
export type ProposalStatus = (typeof PROPOSAL_STATUSES)[number];

export const PROPOSAL_STATUS_LABELS: Record<ProposalStatus, string> = {
  draft: "Draft",
  sent: "Awaiting response",
  accepted: "Accepted",
  declined: "Declined",
  expired: "Expired",
};

export const INVOICE_STATUSES = ["draft", "issued", "paid", "void"] as const;
export type InvoiceStatus = (typeof INVOICE_STATUSES)[number];

export const INVOICE_STATUS_LABELS: Record<InvoiceStatus, string> = {
  draft: "Draft",
  issued: "Payment due",
  paid: "Paid",
  void: "Void",
};

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  bank_transfer: "Bank transfer",
  upi: "UPI",
  cash: "Cash",
  cheque: "Cheque",
  razorpay: "Razorpay (online)",
  other: "Other",
};

export function proposalStatusLabel(status: string): string {
  return PROPOSAL_STATUS_LABELS[status as ProposalStatus] ?? status;
}

export function invoiceStatusLabel(status: string): string {
  return INVOICE_STATUS_LABELS[status as InvoiceStatus] ?? status;
}

export function paymentMethodLabel(method: string): string {
  return PAYMENT_METHOD_LABELS[method] ?? method;
}

const INR_FMT = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const INR_FMT_EXACT = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Formats whole rupees as "₹30,000" (Indian digit grouping). */
export function formatINR(amount: number, exact = false): string {
  const value = Number.isFinite(amount) ? amount : 0;
  return exact ? INR_FMT_EXACT.format(value) : INR_FMT.format(value);
}

/** Formats a count as a percentage with a guard for zero totals. */
export function rate(part: number, total: number): number {
  if (!total) return 0;
  return Math.round((part / total) * 100);
}

/** Returns the Monday (UTC) of the week containing the given date. */
export function startOfWeek(date: Date): Date {
  const copy = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = copy.getUTCDay(); // 0 = Sunday
  const diff = day === 0 ? -6 : 1 - day;
  return addDays(copy, diff);
}
