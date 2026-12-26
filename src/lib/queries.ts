import {
  allRows,
  oneRow,
  run,
  nowIso,
  type ActivityRow,
  type ApprovalRow,
  type EmailRow,
  type EnquiryRow,
  type InvoiceRow,
  type MessageRow,
  type MilestoneRow,
  type NoteRow,
  type PaperRow,
  type PaperVersionRow,
  type ProjectRow,
  type ProposalRow,
} from "./db";
import {
  PROJECT_STATUSES,
  PROJECT_STATUS_LABELS,
  SERVICE_KEYS,
  SERVICE_LABELS,
  addDays,
  formatDate,
  startOfWeek,
  toDateInput,
} from "./format";

export interface EnquiryListItem {
  id: number;
  reference: string;
  full_name: string;
  email: string;
  institution: string;
  discipline: string;
  service: string;
  topic: string;
  stage: string;
  budget: string;
  deadline: string;
  status: string;
  created_at: string;
  project_id: number | null;
}

export interface ProjectListItem extends ProjectRow {
  total_milestones: number;
  completed_milestones: number;
  paper_count: number;
  paper_title: string | null;
  paper_stage: string | null;
}

export interface MilestoneWithProject extends MilestoneRow {
  project_title: string;
  project_code: string;
}

export interface VersionWithFile extends PaperVersionRow {
  original_name: string;
  mime_type: string;
  size: number;
  paper_title?: string;
}

export interface VisibleMilestone extends MilestoneRow {}

const PROJECT_LIST_SELECT = `
  SELECT p.*,
    (SELECT COUNT(*) FROM milestones m WHERE m.project_id = p.id) AS total_milestones,
    (SELECT COUNT(*) FROM milestones m WHERE m.project_id = p.id AND m.status = 'completed') AS completed_milestones,
    (SELECT COUNT(*) FROM papers pp WHERE pp.project_id = p.id) AS paper_count,
    (SELECT pp.title FROM papers pp WHERE pp.project_id = p.id ORDER BY pp.id LIMIT 1) AS paper_title,
    (SELECT pp.stage FROM papers pp WHERE pp.project_id = p.id ORDER BY pp.id LIMIT 1) AS paper_stage
  FROM projects p
`;

export interface EnquiryFilters {
  status?: string;
  service?: string;
  q?: string;
  /** Inclusive YYYY-MM-DD received-on-or-after date. */
  from?: string;
  /** Inclusive YYYY-MM-DD received-on-or-before date. */
  to?: string;
  sort?: "newest" | "oldest" | "deadline";
}

export function listEnquiries(filters?: EnquiryFilters): EnquiryListItem[] {
  const where: string[] = [];
  const params: Array<string | number | null> = [];

  if (filters?.status && filters.status !== "all") {
    where.push("e.status = ?");
    params.push(filters.status);
  }
  if (filters?.service && filters.service !== "all") {
    where.push("e.service = ?");
    params.push(filters.service);
  }
  if (filters?.q) {
    where.push("(e.reference LIKE ? OR e.full_name LIKE ? OR e.email LIKE ? OR e.topic LIKE ? OR e.discipline LIKE ? OR e.institution LIKE ?)");
    const like = `%${filters.q}%`;
    params.push(like, like, like, like, like, like);
  }
  if (filters?.from) {
    where.push("substr(e.created_at, 1, 10) >= ?");
    params.push(filters.from);
  }
  if (filters?.to) {
    where.push("substr(e.created_at, 1, 10) <= ?");
    params.push(filters.to);
  }

  const orderBy =
    filters?.sort === "oldest"
      ? "e.created_at ASC, e.id ASC"
      : filters?.sort === "deadline"
        ? "CASE WHEN e.deadline = '' THEN 1 ELSE 0 END, e.deadline ASC, e.created_at DESC"
        : "e.created_at DESC, e.id DESC";

  const sql = `
    SELECT e.id, e.reference, e.full_name, e.email, e.institution, e.service, e.topic, e.stage, e.budget,
           e.deadline, e.status, e.created_at,
           (SELECT p.id FROM projects p WHERE p.enquiry_id = e.id ORDER BY p.id LIMIT 1) AS project_id
    FROM enquiries e
    ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
    ORDER BY ${orderBy}
    LIMIT 200
  `;
  return allRows<EnquiryListItem>(sql, ...params);
}

export function enquiryStatusCounts(): Record<string, number> {
  const rows = allRows<{ status: string; count: number }>("SELECT status, COUNT(*) AS count FROM enquiries GROUP BY status");
  const counts: Record<string, number> = { all: 0 };
  for (const row of rows) {
    counts[row.status] = row.count;
    counts.all += row.count;
  }
  return counts;
}

export function getEnquiry(id: number): EnquiryRow | undefined {
  return oneRow<EnquiryRow>("SELECT * FROM enquiries WHERE id = ?", id);
}

export function getEnquiryNoteList(id: number): NoteRow[] {
  return allRows<NoteRow>("SELECT * FROM notes WHERE enquiry_id = ? ORDER BY created_at DESC", id);
}

export function getEnquiryEmails(id: number): EmailRow[] {
  return allRows<EmailRow>("SELECT * FROM emails WHERE enquiry_id = ? ORDER BY created_at DESC", id);
}

export function getProjectForEnquiry(enquiryId: number): ProjectRow | undefined {
  return oneRow<ProjectRow>("SELECT * FROM projects WHERE enquiry_id = ? ORDER BY id DESC LIMIT 1", enquiryId);
}

// ── Projects ────────────────────────────────────────────────────────────────

export function listProjects(filters?: { status?: string; q?: string }): ProjectListItem[] {
  const where: string[] = [];
  const params: Array<string | number | null> = [];

  if (filters?.status && filters.status !== "all") {
    where.push("p.status = ?");
    params.push(filters.status);
  }
  if (filters?.q) {
    where.push("(p.code LIKE ? OR p.title LIKE ? OR p.client_name LIKE ? OR p.client_email LIKE ? OR p.discipline LIKE ?)");
    const like = `%${filters.q}%`;
    params.push(like, like, like, like, like);
  }

  const sql = `${PROJECT_LIST_SELECT} ${where.length ? `WHERE ${where.join(" AND ")}` : ""} ORDER BY p.updated_at DESC LIMIT 200`;
  return allRows<ProjectListItem>(sql, ...params);
}

export function projectStatusCounts(): Record<string, number> {
  const rows = allRows<{ status: string; count: number }>("SELECT status, COUNT(*) AS count FROM projects GROUP BY status");
  const counts: Record<string, number> = { all: 0 };
  for (const row of rows) {
    counts[row.status] = row.count;
    counts.all += row.count;
  }
  return counts;
}

export function getProject(id: number): ProjectRow | undefined {
  return oneRow<ProjectRow>("SELECT * FROM projects WHERE id = ?", id);
}

export function getProjectProgress(id: number): { total: number; completed: number } {
  const row = oneRow<{ total: number; completed: number }>(
    "SELECT COUNT(*) AS total, COALESCE(SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END), 0) AS completed FROM milestones WHERE project_id = ?",
    id,
  );
  return { total: Number(row?.total ?? 0), completed: Number(row?.completed ?? 0) };
}

export function getProjectPapers(projectId: number): PaperRow[] {
  return allRows<PaperRow>("SELECT * FROM papers WHERE project_id = ? ORDER BY id ASC", projectId);
}

export function getProjectMilestones(projectId: number): MilestoneRow[] {
  return allRows<MilestoneRow>(
    "SELECT * FROM milestones WHERE project_id = ? ORDER BY CASE WHEN due_date = '' THEN 1 ELSE 0 END, due_date ASC, sort_order ASC, id ASC",
    projectId,
  );
}

export function getProjectMessages(projectId: number): MessageRow[] {
  return allRows<MessageRow>("SELECT * FROM messages WHERE project_id = ? ORDER BY created_at DESC, id DESC", projectId);
}

/** Client-authored messages the team has not opened yet in the project workspace. */
export function getUnreadClientMessages(projectId: number): MessageRow[] {
  return allRows<MessageRow>(
    "SELECT * FROM messages WHERE project_id = ? AND sender = 'client' AND admin_read_at IS NULL ORDER BY created_at ASC, id ASC",
    projectId,
  );
}

export function markClientMessagesReadByAdmin(projectId: number): void {
  run(
    "UPDATE messages SET admin_read_at = ? WHERE project_id = ? AND sender = 'client' AND admin_read_at IS NULL",
    nowIso(),
    projectId,
  );
}

export function markTeamMessagesSeenByClient(projectId: number): void {
  run(
    "UPDATE messages SET client_read_at = ? WHERE project_id = ? AND sender = 'team' AND client_read_at IS NULL",
    nowIso(),
    projectId,
  );
}

export function getProjectNotes(projectId: number): NoteRow[] {
  return allRows<NoteRow>("SELECT * FROM notes WHERE project_id = ? ORDER BY created_at DESC", projectId);
}

export function getProjectEmails(projectId: number): EmailRow[] {
  return allRows<EmailRow>("SELECT * FROM emails WHERE project_id = ? ORDER BY created_at DESC", projectId);
}

// ── Proposals, invoices & approvals ─────────────────────────────────────────

export function getProposal(id: number): ProposalRow | undefined {
  return oneRow<ProposalRow>("SELECT * FROM proposals WHERE id = ?", id);
}

export function getProjectProposals(projectId: number): ProposalRow[] {
  return allRows<ProposalRow>("SELECT * FROM proposals WHERE project_id = ? ORDER BY created_at DESC, id DESC", projectId);
}

export function getPortalProposals(token: string): ProposalRow[] {
  return allRows<ProposalRow>(
    `SELECT pr.* FROM proposals pr JOIN projects p ON p.id = pr.project_id
      WHERE p.tracking_token = ? AND pr.status IN ('sent', 'accepted', 'declined', 'expired')
      ORDER BY pr.created_at DESC, pr.id DESC`,
    token,
  );
}

export function getInvoice(id: number): InvoiceRow | undefined {
  return oneRow<InvoiceRow>("SELECT * FROM invoices WHERE id = ?", id);
}

export function getProjectInvoices(projectId: number): InvoiceRow[] {
  return allRows<InvoiceRow>("SELECT * FROM invoices WHERE project_id = ? ORDER BY created_at DESC, id DESC", projectId);
}

export function getPortalInvoices(token: string): InvoiceRow[] {
  return allRows<InvoiceRow>(
    `SELECT i.* FROM invoices i JOIN projects p ON p.id = i.project_id
      WHERE p.tracking_token = ? AND i.status IN ('issued', 'paid')
      ORDER BY i.created_at DESC, i.id DESC`,
    token,
  );
}

export function getProjectApprovals(projectId: number): ApprovalRow[] {
  return allRows<ApprovalRow>("SELECT * FROM approvals WHERE project_id = ? ORDER BY created_at DESC, id DESC", projectId);
}

/** Latest approval per target ("milestone:3", "version:7"). */
export function latestApprovalMap(approvals: ApprovalRow[]): Record<string, ApprovalRow> {
  const map: Record<string, ApprovalRow> = {};
  for (const approval of approvals) {
    const key = `${approval.target_type}:${approval.target_id}`;
    if (!map[key]) map[key] = approval;
  }
  return map;
}

export interface FinanceSummary {
  invoiced: number;
  paid: number;
  outstanding: number;
}

export function invoiceSummary(invoices: InvoiceRow[]): FinanceSummary {
  let invoiced = 0;
  let paid = 0;
  let outstanding = 0;
  for (const invoice of invoices) {
    if (invoice.status === "paid") {
      invoiced += invoice.amount;
      paid += invoice.amount;
    } else if (invoice.status === "issued") {
      invoiced += invoice.amount;
      outstanding += invoice.amount;
    }
  }
  return { invoiced, paid, outstanding };
}

// ── Papers ──────────────────────────────────────────────────────────────────

export function getPaperWithProject(paperId: number): { paper: PaperRow; project: ProjectRow } | undefined {
  const paper = getPaper(paperId);
  if (!paper) return undefined;
  const project = getProject(paper.project_id);
  if (!project) return undefined;
  return { paper, project };
}

export function getPaper(paperId: number): PaperRow | undefined {
  return oneRow<PaperRow>("SELECT * FROM papers WHERE id = ?", paperId);
}

export function getPaperVersions(paperId: number): VersionWithFile[] {
  return allRows<VersionWithFile>(
    `SELECT v.*, f.original_name, f.mime_type, f.size
       FROM paper_versions v JOIN files f ON f.id = v.file_id
      WHERE v.paper_id = ? ORDER BY v.created_at DESC, v.id DESC`,
    paperId,
  );
}

export function getPaperNotes(paperId: number): NoteRow[] {
  return allRows<NoteRow>("SELECT * FROM notes WHERE paper_id = ? ORDER BY created_at DESC", paperId);
}

export function listPapers(filters?: { stage?: string; status?: string; q?: string }) {
  const where: string[] = [];
  const params: Array<string | number | null> = [];
  if (filters?.stage && filters.stage !== "all") {
    where.push("p.stage = ?");
    params.push(filters.stage);
  }
  if (filters?.status && filters.status !== "all") {
    where.push("p.status = ?");
    params.push(filters.status);
  }
  if (filters?.q) {
    where.push("(p.title LIKE ? OR p.target_outlet LIKE ? OR p.keywords LIKE ? OR pr.title LIKE ? OR pr.client_name LIKE ? OR pr.code LIKE ?)");
    const like = `%${filters.q}%`;
    params.push(like, like, like, like, like, like);
  }
  return allRows<PaperRow & { project_code: string; project_title: string; client_name: string; version_count: number; milestone_completed: number; milestone_total: number }>(
    `SELECT p.*, pr.code AS project_code, pr.title AS project_title, pr.client_name AS client_name,
            (SELECT COUNT(*) FROM paper_versions v WHERE v.paper_id = p.id) AS version_count,
            (SELECT COUNT(*) FROM milestones m WHERE m.project_id = pr.id) AS milestone_total,
            (SELECT COUNT(*) FROM milestones m WHERE m.project_id = pr.id AND m.status = 'completed') AS milestone_completed
       FROM papers p JOIN projects pr ON pr.id = p.project_id
       ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
      ORDER BY p.updated_at DESC, p.id DESC LIMIT 200`,
    ...params,
  );
}

export function paperStageCounts(): Record<string, number> {
  const rows = allRows<{ stage: string; count: number }>("SELECT stage, COUNT(*) AS count FROM papers GROUP BY stage");
  const counts: Record<string, number> = {};
  for (const row of rows) counts[row.stage] = row.count;
  return counts;
}

// ── Outbox ──────────────────────────────────────────────────────────────────

export function listOutbox(limit = 100): EmailRow[] {
  return allRows<EmailRow>("SELECT * FROM emails ORDER BY created_at DESC, id DESC LIMIT ?", limit);
}

export function listNotificationsOutbox(limit = 5): EmailRow[] {
  return allRows<EmailRow>("SELECT * FROM emails ORDER BY created_at DESC, id DESC LIMIT ?", limit);
}

// ── Dashboard & analytics ───────────────────────────────────────────────────

export interface DashboardWeekPoint {
  label: string;
  start: string;
  count: number;
}

export interface DashboardAnalytics {
  weeks: DashboardWeekPoint[];
  serviceMix: Array<{ key: string; label: string; count: number }>;
  projectPipeline: Array<{ key: string; label: string; count: number }>;
  conversionRate: number;
  monthEnquiries: number;
  invoicedTotal: number;
  paidTotal: number;
  outstandingTotal: number;
  proposalsSent: number;
  proposalsAccepted: number;
  attention: {
    unreadClientMessages: number;
    pendingProposals: number;
    changeRequests: number;
    overdueInvoices: number;
    overdueMilestones: number;
    newEnquiries: number;
  };
}

export interface DashboardData {
  stats: {
    newEnquiries: number;
    activeProjects: number;
    activePapers: number;
    dueSoon: number;
    overdue: number;
    totalEnquiries: number;
    deliveredProjects: number;
    sentEmails: number;
    outboxEmails: number;
    failedEmails: number;
  };
  pipeline: Array<{ status: string; count: number }>;
  stageCounts: Record<string, number>;
  recentEnquiries: EnquiryListItem[];
  activeProjects: ProjectListItem[];
  upcomingMilestones: MilestoneWithProject[];
  recentEmails: EmailRow[];
  analytics: DashboardAnalytics;
}

function buildWeeklyEnquiries(): DashboardWeekPoint[] {
  const thisWeek = startOfWeek(new Date());
  const weeks: DashboardWeekPoint[] = [];
  const startDates: string[] = [];
  for (let i = 7; i >= 0; i -= 1) {
    const weekStart = addDays(thisWeek, -7 * i);
    const start = toDateInput(weekStart);
    const end = toDateInput(addDays(weekStart, 7));
    startDates.push(start);
    const count = Number(
      oneRow<{ c: number }>(
        "SELECT COUNT(*) AS c FROM enquiries WHERE substr(created_at, 1, 10) >= ? AND substr(created_at, 1, 10) < ?",
        start,
        end,
      )?.c ?? 0,
    );
    weeks.push({ start, count, label: formatDate(start).replace(/\s\d{4}$/, "") });
  }
  return weeks;
}

function getAnalytics(): DashboardAnalytics {
  const weeks = buildWeeklyEnquiries();

  const serviceRows = allRows<{ service: string; count: number }>(
    "SELECT service, COUNT(*) AS count FROM enquiries GROUP BY service",
  );
  const serviceCounts = new Map(serviceRows.map((row) => [row.service, Number(row.count)]));
  const serviceMix = SERVICE_KEYS.map((key) => ({
    key,
    label: SERVICE_LABELS[key],
    count: serviceCounts.get(key) ?? 0,
  }));

  const projectRows = allRows<{ status: string; count: number }>("SELECT status, COUNT(*) AS count FROM projects GROUP BY status");
  const projectCounts = new Map(projectRows.map((row) => [row.status, Number(row.count)]));
  const projectPipeline = PROJECT_STATUSES.map((key) => ({
    key,
    label: PROJECT_STATUS_LABELS[key],
    count: projectCounts.get(key) ?? 0,
  }));

  const totalEnquiries = Number(oneRow<{ c: number }>("SELECT COUNT(*) AS c FROM enquiries")?.c ?? 0);
  const converted = Number(oneRow<{ c: number }>("SELECT COUNT(*) AS c FROM enquiries WHERE status = 'converted'")?.c ?? 0);
  const monthStart = toDateInput(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000));
  const monthEnquiries = Number(
    oneRow<{ c: number }>("SELECT COUNT(*) AS c FROM enquiries WHERE substr(created_at, 1, 10) >= ?", monthStart)?.c ?? 0,
  );

  const invoicedRow = oneRow<{ c: number | null }>(
    "SELECT COALESCE(SUM(amount), 0) AS c FROM invoices WHERE status IN ('issued', 'paid')",
  );
  const paidRow = oneRow<{ c: number | null }>("SELECT COALESCE(SUM(amount), 0) AS c FROM invoices WHERE status = 'paid'");
  const invoicedTotal = Number(invoicedRow?.c ?? 0);
  const paidTotal = Number(paidRow?.c ?? 0);

  const proposalsSent = Number(oneRow<{ c: number }>("SELECT COUNT(*) AS c FROM proposals WHERE status IN ('sent','accepted','declined')")?.c ?? 0);
  const proposalsAccepted = Number(oneRow<{ c: number }>("SELECT COUNT(*) AS c FROM proposals WHERE status = 'accepted'")?.c ?? 0);

  const today = toDateInput(new Date());
  const unreadClientMessages = Number(
    oneRow<{ c: number }>("SELECT COUNT(*) AS c FROM messages WHERE sender = 'client' AND admin_read_at IS NULL")?.c ?? 0,
  );
  const pendingProposals = Number(oneRow<{ c: number }>("SELECT COUNT(*) AS c FROM proposals WHERE status = 'sent'")?.c ?? 0);
  const overdueInvoices = Number(
    oneRow<{ c: number }>(
      "SELECT COUNT(*) AS c FROM invoices WHERE status = 'issued' AND due_date != '' AND due_date < ?",
      today,
    )?.c ?? 0,
  );
  const overdueMilestones = Number(
    oneRow<{ c: number }>(
      "SELECT COUNT(*) AS c FROM milestones WHERE status != 'completed' AND due_date != '' AND due_date < ?",
      today,
    )?.c ?? 0,
  );

  const approvalRows = allRows<ApprovalRow>("SELECT * FROM approvals ORDER BY created_at DESC, id DESC");
  const latest = latestApprovalMap(approvalRows);
  const changeRequests = Object.values(latest).filter((approval) => approval.decision === "changes_requested").length;

  return {
    weeks,
    serviceMix,
    projectPipeline,
    conversionRate: totalEnquiries ? Math.round((converted / totalEnquiries) * 100) : 0,
    monthEnquiries,
    invoicedTotal,
    paidTotal,
    outstandingTotal: Math.max(0, invoicedTotal - paidTotal),
    proposalsSent,
    proposalsAccepted,
    attention: {
      unreadClientMessages,
      pendingProposals,
      changeRequests,
      overdueInvoices,
      overdueMilestones,
      newEnquiries: Number(oneRow<{ c: number }>("SELECT COUNT(*) AS c FROM enquiries WHERE status = 'new'")?.c ?? 0),
    },
  };
}

export function getDashboardData(): DashboardData {
  const newEnquiries = Number(oneRow<{ c: number }>("SELECT COUNT(*) AS c FROM enquiries WHERE status = 'new'")?.c ?? 0);
  const totalEnquiries = Number(oneRow<{ c: number }>("SELECT COUNT(*) AS c FROM enquiries")?.c ?? 0);
  const activeProjectCount = Number(
    oneRow<{ c: number }>("SELECT COUNT(*) AS c FROM projects WHERE status IN ('discovery','proposal','active','review')")?.c ?? 0,
  );
  const deliveredProjects = Number(oneRow<{ c: number }>("SELECT COUNT(*) AS c FROM projects WHERE status = 'delivered'")?.c ?? 0);
  const activePapers = Number(oneRow<{ c: number }>("SELECT COUNT(*) AS c FROM papers WHERE status = 'active'")?.c ?? 0);

  const today = toDateInput(new Date());
  const in14Days = toDateInput(addDays(new Date(), 14));
  const dueSoon = Number(
    oneRow<{ c: number }>(
      "SELECT COUNT(*) AS c FROM milestones WHERE status != 'completed' AND due_date != '' AND due_date >= ? AND due_date <= ?",
      today,
      in14Days,
    )?.c ?? 0,
  );
  const overdue = Number(
    oneRow<{ c: number }>(
      "SELECT COUNT(*) AS c FROM milestones WHERE status != 'completed' AND due_date != '' AND due_date < ?",
      today,
    )?.c ?? 0,
  );

  const sentEmails = Number(oneRow<{ c: number }>("SELECT COUNT(*) AS c FROM emails WHERE status = 'sent'")?.c ?? 0);
  const outboxEmails = Number(oneRow<{ c: number }>("SELECT COUNT(*) AS c FROM emails WHERE status = 'logged'")?.c ?? 0);
  const failedEmails = Number(oneRow<{ c: number }>("SELECT COUNT(*) AS c FROM emails WHERE status = 'failed'")?.c ?? 0);

  const pipeline = allRows<{ status: string; count: number }>(
    "SELECT status, COUNT(*) AS count FROM enquiries GROUP BY status",
  );

  const recentEnquiries = allRows<EnquiryListItem>(
    `SELECT e.id, e.reference, e.full_name, e.email, e.institution, e.service, e.topic, e.stage, e.budget,
            e.deadline, e.status, e.created_at,
            (SELECT p.id FROM projects p WHERE p.enquiry_id = e.id ORDER BY p.id LIMIT 1) AS project_id
       FROM enquiries e ORDER BY e.created_at DESC LIMIT 5`,
  );

  const activeProjects = allRows<ProjectListItem>(
    `${PROJECT_LIST_SELECT} WHERE p.status IN ('discovery','proposal','active','review','on_hold') ORDER BY p.updated_at DESC LIMIT 5`,
  );

  const upcomingMilestones = allRows<MilestoneWithProject>(
    `SELECT m.*, p.title AS project_title, p.code AS project_code
       FROM milestones m JOIN projects p ON p.id = m.project_id
      WHERE m.status != 'completed' AND m.due_date != '' AND m.due_date <= ?
      ORDER BY m.due_date ASC LIMIT 6`,
    in14Days,
  );

  const recentEmails = listNotificationsOutbox(4);

  return {
    stats: {
      newEnquiries,
      activeProjects: activeProjectCount,
      activePapers,
      dueSoon,
      overdue,
      totalEnquiries,
      deliveredProjects,
      sentEmails,
      outboxEmails,
      failedEmails,
    },
    pipeline,
    stageCounts: paperStageCounts(),
    recentEnquiries,
    activeProjects,
    upcomingMilestones,
    recentEmails,
    analytics: getAnalytics(),
  };
}

// ── Private client portal ───────────────────────────────────────────────────

export interface TrackerData {
  project: ProjectRow;
  papers: Array<PaperRow & { versions: VersionWithFile[] }>;
  milestones: VisibleMilestone[];
  messages: MessageRow[];
  proposals: ProposalRow[];
  invoices: InvoiceRow[];
  approvals: Record<string, ApprovalRow>;
  proposalByInvoice: Record<number, ProposalRow>;
}

export function getTrackerData(token: string): TrackerData | undefined {
  if (!token || token.length < 16) return undefined;
  const project = oneRow<ProjectRow>("SELECT * FROM projects WHERE tracking_token = ?", token);
  if (!project) return undefined;

  const papers = getProjectPapers(project.id);
  const papersWithVersions = papers.map((paper) => ({
    ...paper,
    versions: allRows<VersionWithFile>(
      `SELECT v.*, f.original_name, f.mime_type, f.size
         FROM paper_versions v JOIN files f ON f.id = v.file_id
        WHERE v.paper_id = ? AND v.client_visible = 1
        ORDER BY v.created_at DESC, v.id DESC`,
      paper.id,
    ),
  }));
  const milestones = allRows<MilestoneRow>(
    `SELECT * FROM milestones WHERE project_id = ? AND client_visible = 1
      ORDER BY CASE WHEN due_date = '' THEN 1 ELSE 0 END, due_date ASC, sort_order ASC, id ASC`,
    project.id,
  );
  const messages = allRows<MessageRow>(
    "SELECT * FROM messages WHERE project_id = ? ORDER BY created_at DESC, id DESC LIMIT 60",
    project.id,
  );
  const proposals = getPortalProposals(token);
  const invoices = getPortalInvoices(token);
  const approvals = latestApprovalMap(getProjectApprovals(project.id));
  const proposalByInvoice: Record<number, ProposalRow> = {};
  for (const proposal of proposals) proposalByInvoice[proposal.id] = proposal;

  return {
    project,
    papers: papersWithVersions,
    milestones,
    messages,
    proposals,
    invoices,
    approvals,
    proposalByInvoice,
  };
}

export function getEnquiryDeadlineLabel(enquiry: EnquiryRow): string {
  return enquiry.deadline ? formatDate(enquiry.deadline) : "Flexible";
}

// ── Activity log ────────────────────────────────────────────────────────────

export function listActivity(limit = 150): ActivityRow[] {
  return allRows<ActivityRow>("SELECT * FROM activities ORDER BY created_at DESC, id DESC LIMIT ?", limit);
}

export function activityCount(): number {
  return Number(oneRow<{ c: number }>("SELECT COUNT(*) AS c FROM activities")?.c ?? 0);
}

// ── Global search ───────────────────────────────────────────────────────────

export interface GlobalSearchResults {
  q: string;
  enquiries: Array<{ id: number; reference: string; full_name: string; email: string; topic: string; status: string }>;
  projects: Array<{ id: number; code: string; title: string; client_name: string; client_email: string; status: string }>;
  papers: Array<{ id: number; title: string; target_outlet: string; stage: string; project_code: string }>;
  proposals: Array<{ id: number; number: string; title: string; status: string; project_id: number; project_code: string }>;
  invoices: Array<{ id: number; number: string; title: string; status: string; project_id: number; project_code: string }>;
  emails: Array<{ id: number; subject: string; to_email: string; status: string; kind: string }>;
}

/** Searches across the workspace. Also matches paper stage labels and project codes. */
export function globalSearch(rawQuery: string): GlobalSearchResults {
  const q = rawQuery.trim().slice(0, 120);
  const results: GlobalSearchResults = { q, enquiries: [], projects: [], papers: [], proposals: [], invoices: [], emails: [] };
  if (q.length < 2) return results;
  const like = `%${q}%`;

  results.enquiries = allRows(
    `SELECT id, reference, full_name, email, topic, status FROM enquiries
      WHERE reference LIKE ? OR full_name LIKE ? OR email LIKE ? OR topic LIKE ? OR institution LIKE ? OR description LIKE ?
      ORDER BY created_at DESC LIMIT 8`,
    like, like, like, like, like, like,
  );
  results.projects = allRows(
    `SELECT id, code, title, client_name, client_email, status FROM projects
      WHERE code LIKE ? OR title LIKE ? OR client_name LIKE ? OR client_email LIKE ? OR summary LIKE ? OR discipline LIKE ?
      ORDER BY updated_at DESC LIMIT 8`,
    like, like, like, like, like, like,
  );
  results.papers = allRows(
    `SELECT pp.id, pp.title, pp.target_outlet, pp.stage, pr.code AS project_code
       FROM papers pp JOIN projects pr ON pr.id = pp.project_id
      WHERE pp.title LIKE ? OR pp.target_outlet LIKE ? OR pp.keywords LIKE ? OR pp.abstract LIKE ? OR pp.notes LIKE ? OR pr.code LIKE ?
      ORDER BY pp.updated_at DESC LIMIT 8`,
    like, like, like, like, like, like,
  );
  results.proposals = allRows(
    `SELECT pr.id, pr.number, pr.title, pr.status, pr.project_id, p.code AS project_code
       FROM proposals pr JOIN projects p ON p.id = pr.project_id
      WHERE pr.number LIKE ? OR pr.title LIKE ? OR pr.scope LIKE ? OR p.code LIKE ? OR p.title LIKE ?
      ORDER BY pr.created_at DESC LIMIT 8`,
    like, like, like, like, like,
  );
  results.invoices = allRows(
    `SELECT i.id, i.number, i.title, i.status, i.project_id, p.code AS project_code
       FROM invoices i JOIN projects p ON p.id = i.project_id
      WHERE i.number LIKE ? OR i.title LIKE ? OR i.payment_reference LIKE ? OR p.code LIKE ? OR p.title LIKE ?
      ORDER BY i.created_at DESC LIMIT 8`,
    like, like, like, like, like,
  );
  results.emails = allRows(
    `SELECT id, subject, to_email, status, kind FROM emails
      WHERE subject LIKE ? OR to_email LIKE ? OR text LIKE ?
      ORDER BY created_at DESC LIMIT 8`,
    like, like, like,
  );

  return results;
}
