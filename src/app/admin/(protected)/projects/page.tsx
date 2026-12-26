import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  FileText,
  FolderKanban,
  Mail,
  Plus,
  Search,
  User,
  X,
} from "lucide-react";
import { PROJECT_STATUS_TONES, StatusBadge } from "@/components/ui/StatusBadge";
import {
  PROJECT_STATUSES,
  PROJECT_STATUS_LABELS,
  daysFromToday,
  formatDueDate,
  paperStageLabel,
  percent,
  projectStatusLabel,
  serviceLabel,
  truncate,
} from "@/lib/format";
import { listProjects, projectStatusCounts } from "@/lib/queries";

export const metadata: Metadata = { title: "Projects" };
export const dynamic = "force-dynamic";

export default async function AdminProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const rawStatus = typeof params.status === "string" ? params.status : "all";
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const status = (PROJECT_STATUSES as readonly string[]).includes(rawStatus) ? rawStatus : "all";

  const projects = listProjects({ status, q });
  const counts = projectStatusCounts();
  const hasFilters = status !== "all" || Boolean(q);

  const buildStatusHref = (nextStatus: string) => {
    const sp = new URLSearchParams();
    if (nextStatus !== "all") sp.set("status", nextStatus);
    if (q) sp.set("q", q);
    const qs = sp.toString();
    return `/admin/projects${qs ? `?${qs}` : ""}`;
  };

  return (
    <>
      <div className="admin-page-head">
        <div>
          <p className="admin-crumb">Workspace / Projects</p>
          <h1>Client projects</h1>
          <p className="admin-page-sub">
            Every active engagement, its milestones, manuscript progress, and the private tracker shared with the client.
          </p>
        </div>
        <div className="admin-head-actions">
          <Link href="/admin/projects/new" className="abtn abtn--primary">
            <Plus size={15} aria-hidden="true" /> New project
          </Link>
        </div>
      </div>

      <div className="admin-tabs" role="navigation" aria-label="Filter projects by status">
        <Link href={buildStatusHref("all")} className={`admin-tab ${status === "all" ? "is-active" : ""}`}>
          All <span>{counts.all ?? 0}</span>
        </Link>
        {PROJECT_STATUSES.map((key) => (
          <Link key={key} href={buildStatusHref(key)} className={`admin-tab ${status === key ? "is-active" : ""}`}>
            {PROJECT_STATUS_LABELS[key]} <span>{counts[key] ?? 0}</span>
          </Link>
        ))}
      </div>

      <form className="filter-bar" method="get" action="/admin/projects">
        {status !== "all" ? <input type="hidden" name="status" value={status} /> : null}
        <div className="filter-search">
          <Search size={15} aria-hidden="true" />
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Search project code, title, client, or discipline…"
            aria-label="Search projects"
          />
        </div>
        <button type="submit" className="abtn abtn--secondary">
          Search
        </button>
        {hasFilters ? (
          <Link href="/admin/projects" className="abtn abtn--ghost abtn--sm">
            <X size={14} aria-hidden="true" /> Clear
          </Link>
        ) : null}
        <span className="filter-count">
          {projects.length} {projects.length === 1 ? "project" : "projects"}
        </span>
      </form>

      {projects.length === 0 ? (
        <div className="acard">
          <div className="aempty aempty--roomy">
            <span className="aempty-icon">
              <FolderKanban size={24} aria-hidden="true" />
            </span>
            <h3>{hasFilters ? "No projects match these filters" : "No projects yet"}</h3>
            <p>
              {hasFilters
                ? "Try a different status, or clear your search to see all projects."
                : "Convert a reviewed enquiry into a project, or create one directly. Each project gets a manuscript workspace, starter milestones, and a private client tracker."}
            </p>
            {hasFilters ? (
              <Link href="/admin/projects" className="abtn abtn--secondary abtn--sm">
                Clear filters
              </Link>
            ) : (
              <Link href="/admin/projects/new" className="abtn abtn--primary abtn--sm">
                <Plus size={14} aria-hidden="true" /> Create first project
              </Link>
            )}
          </div>
        </div>
      ) : (
        <div className="aproject-grid">
          {projects.map((project) => {
            const progress = percent(project.completed_milestones, project.total_milestones);
            const overdue = Boolean(project.due_date) && daysFromToday(project.due_date) < 0 && project.status !== "delivered";
            return (
              <Link key={project.id} href={`/admin/projects/${project.id}`} className="aproject-card">
                <div className="aproject-card-top">
                  <span className="aproject-code">{project.code}</span>
                  <StatusBadge
                    label={projectStatusLabel(project.status)}
                    tone={PROJECT_STATUS_TONES[project.status] ?? "neutral"}
                  />
                </div>
                <h2>{project.title}</h2>
                <p className="aproject-client">
                  <User size={14} aria-hidden="true" /> {project.client_name}
                  <span>·</span>
                  {serviceLabel(project.service)}
                </p>
                <div className="aproject-progress">
                  <div className="aproject-progress-label">
                    <span>Milestones</span>
                    <strong>
                      {project.completed_milestones}/{project.total_milestones} · {progress}%
                    </strong>
                  </div>
                  <div className="progress-track">
                    <span style={{ width: `${progress}%` }} />
                  </div>
                </div>
                <div className="aproject-card-foot">
                  <span className="mini-paper-stage">
                    <FileText size={13} aria-hidden="true" />
                    {project.paper_stage ? paperStageLabel(project.paper_stage) : "No manuscript"}
                  </span>
                  <small className={overdue ? "is-overdue" : ""}>
                    <CalendarDays size={13} aria-hidden="true" />
                    {project.due_date ? formatDueDate(project.due_date) : "No due date"}
                  </small>
                  <ArrowRight size={16} className="row-arrow" aria-hidden="true" />
                </div>
              </Link>
            );
          })}
        </div>
      )}

      <p className="admin-footnote">
        <Mail size={13} aria-hidden="true" /> Each project has a unique private tracker link you can copy from the project
        page and share with your client.{" "}
        <Link href="/admin/enquiries" className="atext-link">
          Review enquiries <ArrowUpRight size={12} aria-hidden="true" />
        </Link>
      </p>
    </>
  );
}
