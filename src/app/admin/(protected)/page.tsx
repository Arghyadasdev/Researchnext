import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  FileText,
  FolderKanban,
  Inbox,
  Mail,
  Plus,
} from "lucide-react";
import { ENQUIRY_STATUS_TONES, PROJECT_STATUS_TONES, StatusBadge } from "@/components/ui/StatusBadge";
import { requireAdmin } from "@/lib/auth";
import { getMailConfig } from "@/lib/email";
import {
  ENQUIRY_STATUS_LABELS,
  ENQUIRY_STATUSES,
  PAPER_STAGES,
  PAPER_STAGE_LABELS,
  daysFromToday,
  enquiryStageLabel,
  formatDate,
  formatDateTime,
  formatDueDate,
  initials,
  paperStageLabel,
  percent,
  serviceLabel,
  truncate,
} from "@/lib/format";
import { getDashboardData } from "@/lib/queries";

export const dynamic = "force-dynamic";

const PIPELINE_COLORS: Record<string, string> = {
  new: "teal",
  reviewing: "amber",
  contacted: "violet",
  converted: "green",
  archived: "slate",
};

export default async function AdminOverviewPage() {
  const admin = await requireAdmin();
  const data = getDashboardData();
  const mail = getMailConfig();
  const { stats } = data;
  const firstName = admin.name.split(/\s+/)[0] || admin.name;
  const totalPipeline = data.pipeline.reduce((sum, item) => sum + Number(item.count), 0);
  const totalPapers = Object.values(data.stageCounts).reduce((sum, count) => sum + Number(count), 0);

  return (
    <>
      <div className="admin-page-head">
        <div>
          <p className="admin-crumb">Workspace / Overview</p>
          <h1>Welcome back, {firstName}.</h1>
          <p className="admin-page-sub">Here is what is moving across enquiries, projects, and manuscripts today.</p>
        </div>
        <div className="admin-head-actions">
          <Link href="/admin/enquiries?status=new" className="abtn abtn--secondary">
            <Inbox size={15} aria-hidden="true" /> Review enquiries
            {stats.newEnquiries > 0 ? <span className="abtn-count">{stats.newEnquiries}</span> : null}
          </Link>
          <Link href="/admin/projects/new" className="abtn abtn--primary">
            <Plus size={15} aria-hidden="true" /> New project
          </Link>
        </div>
      </div>

      {!mail.configured ? (
        <div className="admin-banner admin-banner--info">
          <Mail size={18} aria-hidden="true" />
          <div>
            <strong>Outbox mode is active — emails are recorded, not delivered.</strong>
            <p>
              Add a <code>RESEND_API_KEY</code> (or SMTP settings) to <code>.env.local</code> and restart to send real email.
              Every notification is already rendered in the{" "}
              <Link href="/admin/outbox">Outbox</Link> so you can preview it now.
            </p>
          </div>
        </div>
      ) : null}

      {stats.failedEmails > 0 ? (
        <div className="admin-banner admin-banner--warn">
          <AlertTriangle size={18} aria-hidden="true" />
          <div>
            <strong>{stats.failedEmails} email{stats.failedEmails === 1 ? "" : "s"} could not be delivered.</strong>
            <p>
              Review the error details in the <Link href="/admin/outbox">Outbox</Link>. Enquiries and project updates are
              still saved.
            </p>
          </div>
        </div>
      ) : null}

      <div className="stat-grid">
        <Link href="/admin/enquiries?status=new" className="stat-card">
          <div className="stat-card-top">
            <span className="stat-icon stat-icon--teal"><Inbox size={19} aria-hidden="true" /></span>
            <ArrowUpRight size={17} className="stat-arrow" aria-hidden="true" />
          </div>
          <strong className="stat-value">{stats.newEnquiries}</strong>
          <span className="stat-label">New enquiries</span>
          <small>{stats.newEnquiries > 0 ? "Waiting for first review" : "Inbox is clear"}</small>
        </Link>

        <Link href="/admin/projects" className="stat-card">
          <div className="stat-card-top">
            <span className="stat-icon stat-icon--navy"><FolderKanban size={19} aria-hidden="true" /></span>
            <ArrowUpRight size={17} className="stat-arrow" aria-hidden="true" />
          </div>
          <strong className="stat-value">{stats.activeProjects}</strong>
          <span className="stat-label">Active projects</span>
          <small>{stats.deliveredProjects} delivered so far</small>
        </Link>

        <Link href="/admin/papers" className="stat-card">
          <div className="stat-card-top">
            <span className="stat-icon stat-icon--violet"><FileText size={19} aria-hidden="true" /></span>
            <ArrowUpRight size={17} className="stat-arrow" aria-hidden="true" />
          </div>
          <strong className="stat-value">{stats.activePapers}</strong>
          <span className="stat-label">Manuscripts in progress</span>
          <small>{totalPapers} total manuscript{totalPapers === 1 ? "" : "s"}</small>
        </Link>

        <Link href="/admin/projects" className={`stat-card ${stats.overdue > 0 ? "stat-card--alert" : ""}`}>
          <div className="stat-card-top">
            <span className={`stat-icon ${stats.overdue > 0 ? "stat-icon--red" : "stat-icon--amber"}`}>
              <CalendarDays size={19} aria-hidden="true" />
            </span>
            <ArrowUpRight size={17} className="stat-arrow" aria-hidden="true" />
          </div>
          <strong className="stat-value">{stats.dueSoon + stats.overdue}</strong>
          <span className="stat-label">Deadlines on radar</span>
          <small>
            {stats.overdue > 0 ? `${stats.overdue} overdue · ` : ""}
            {stats.dueSoon} due in the next 14 days
          </small>
        </Link>
      </div>

      <div className="dash-grid">
        <div className="dash-main">
          <section className="acard">
            <div className="acard-head">
              <div>
                <h2>Recent enquiries</h2>
                <p>New research briefs submitted through the website.</p>
              </div>
              <Link href="/admin/enquiries" className="abtn abtn--ghost abtn--sm">
                View all <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>

            {data.recentEnquiries.length === 0 ? (
              <div className="aempty">
                <span className="aempty-icon"><Inbox size={22} aria-hidden="true" /></span>
                <h3>No enquiries yet</h3>
                <p>New enquiries from the contact form will land here. Share your contact page to start conversations.</p>
                <Link href="/contact" target="_blank" className="abtn abtn--secondary abtn--sm">
                  Open contact page <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
              </div>
            ) : (
              <ul className="dash-enquiry-list">
                {data.recentEnquiries.map((enquiry) => (
                  <li key={enquiry.id}>
                    <Link href={`/admin/enquiries/${enquiry.id}`} className="dash-enquiry-row">
                      <span className="enquiry-avatar">{initials(enquiry.full_name)}</span>
                      <div className="dash-enquiry-copy">
                        <div>
                          <strong>{enquiry.full_name}</strong>
                          <span className="enquiry-ref">{enquiry.reference}</span>
                        </div>
                        <p>{truncate(enquiry.topic, 78)}</p>
                        <small>
                          {serviceLabel(enquiry.service)} · {enquiryStageLabel(enquiry.stage)} · {formatDateTime(enquiry.created_at)}
                        </small>
                      </div>
                      <div className="dash-enquiry-side">
                        <StatusBadge
                          label={ENQUIRY_STATUS_LABELS[enquiry.status as keyof typeof ENQUIRY_STATUS_LABELS] ?? enquiry.status}
                          tone={ENQUIRY_STATUS_TONES[enquiry.status] ?? "neutral"}
                        />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="acard">
            <div className="acard-head">
              <div>
                <h2>Projects in motion</h2>
                <p>Active client engagements and their milestone progress.</p>
              </div>
              <Link href="/admin/projects" className="abtn abtn--ghost abtn--sm">
                All projects <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>

            {data.activeProjects.length === 0 ? (
              <div className="aempty">
                <span className="aempty-icon"><FolderKanban size={22} aria-hidden="true" /></span>
                <h3>No projects yet</h3>
                <p>Convert a reviewed enquiry into a project, or create one directly. Each project gets a manuscript workspace, starter milestones, and a private client tracker.</p>
                <Link href="/admin/projects/new" className="abtn abtn--primary abtn--sm">
                  <Plus size={14} aria-hidden="true" /> Create first project
                </Link>
              </div>
            ) : (
              <ul className="dash-project-list">
                {data.activeProjects.map((project) => {
                  const progress = percent(project.completed_milestones, project.total_milestones);
                  return (
                    <li key={project.id}>
                      <Link href={`/admin/projects/${project.id}`} className="dash-project-row">
                        <div className="dash-project-main">
                          <div className="dash-project-title">
                            <strong>{project.title}</strong>
                            <StatusBadge
                              label={projectStatusLabelSafe(project.status)}
                              tone={PROJECT_STATUS_TONES[project.status] ?? "neutral"}
                            />
                          </div>
                          <small>
                            {project.code} · {project.client_name} · {serviceLabel(project.service)}
                          </small>
                          <div className="dash-progress">
                            <div className="progress-track">
                              <span style={{ width: `${progress}%` }} />
                            </div>
                            <em>{progress}%</em>
                          </div>
                        </div>
                        <div className="dash-project-side">
                          <span className="mini-paper-stage">
                            <FileText size={13} aria-hidden="true" />
                            {project.paper_stage ? paperStageLabel(project.paper_stage) : "No manuscript"}
                          </span>
                          <small className={project.due_date && daysFromToday(project.due_date) < 0 && project.status !== "delivered" ? "is-overdue" : ""}>
                            {project.due_date ? formatDueDate(project.due_date) : "No due date"}
                          </small>
                        </div>
                        <ArrowRight size={16} className="row-arrow" aria-hidden="true" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        <div className="dash-side">
          <section className="acard">
            <div className="acard-head">
              <div>
                <h2>Upcoming deadlines</h2>
                <p>Overdue and due within 14 days.</p>
              </div>
            </div>
            {data.upcomingMilestones.length === 0 ? (
              <div className="aempty aempty--compact">
                <span className="aempty-icon aempty-icon--green"><CheckCircle2 size={20} aria-hidden="true" /></span>
                <h3>Nothing due soon</h3>
                <p>No pending milestones are due in the next 14 days.</p>
              </div>
            ) : (
              <ul className="deadline-list">
                {data.upcomingMilestones.map((milestone) => {
                  const overdue = Boolean(milestone.due_date) && new Date(`${milestone.due_date}T23:59:59`).getTime() < Date.now();
                  return (
                    <li key={milestone.id}>
                      <Link href={`/admin/projects/${milestone.project_id}`} className="deadline-row">
                        <span className={`deadline-date ${overdue ? "is-overdue" : ""}`}>
                          {formatDate(milestone.due_date)}
                        </span>
                        <div>
                          <strong>{milestone.title}</strong>
                          <small>{milestone.project_code} · {truncate(milestone.project_title, 40)}</small>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="acard">
            <div className="acard-head">
              <div>
                <h2>Enquiry pipeline</h2>
                <p>{stats.totalEnquiries} total enquiries</p>
              </div>
            </div>
            {totalPipeline === 0 ? (
              <p className="acard-empty-text">Pipeline data will appear after the first enquiry arrives.</p>
            ) : (
              <ul className="pipeline-list">
                {ENQUIRY_STATUSES.map((status) => {
                  const count = data.pipeline.find((item) => item.status === status)?.count ?? 0;
                  const share = totalPipeline > 0 ? Math.round((count / totalPipeline) * 100) : 0;
                  return (
                    <li key={status}>
                      <Link href={`/admin/enquiries?status=${status}`} className="pipeline-row">
                        <div className="pipeline-row-top">
                          <span>{ENQUIRY_STATUS_LABELS[status]}</span>
                          <strong>{count}</strong>
                        </div>
                        <div className="pipeline-track">
                          <span
                            className={`pipeline-fill pipeline-fill--${PIPELINE_COLORS[status] ?? "slate"}`}
                            style={{ width: count > 0 ? `${Math.max(share, 5)}%` : "0%" }}
                          />
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="acard">
            <div className="acard-head">
              <div>
                <h2>Manuscript stages</h2>
                <p>Where current papers sit in the workflow.</p>
              </div>
              <Link href="/admin/papers" className="abtn abtn--ghost abtn--sm">
                Open <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
            <ul className="stage-summary-list">
              {PAPER_STAGES.map((stage, index) => {
                const count = data.stageCounts[stage] ?? 0;
                const share = totalPapers > 0 ? Math.round((count / totalPapers) * 100) : 0;
                return (
                  <li key={stage}>
                    <Link href={`/admin/papers?stage=${stage}`} className="stage-summary-row">
                      <span className="stage-summary-index">{String(index + 1).padStart(2, "0")}</span>
                      <span className="stage-summary-label">{PAPER_STAGE_LABELS[stage]}</span>
                      <span className="stage-summary-track">
                        <i style={{ width: count > 0 ? `${Math.max(share, 8)}%` : "0%" }} />
                      </span>
                      <strong>{count}</strong>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}

function projectStatusLabelSafe(status: string): string {
  const labels: Record<string, string> = {
    discovery: "Discovery",
    proposal: "Proposal sent",
    active: "In progress",
    review: "In review",
    delivered: "Delivered",
    on_hold: "On hold",
  };
  return labels[status] ?? status;
}
