import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  FileText,
  FolderKanban,
  Paperclip,
  Search,
  X,
} from "lucide-react";
import { PAPER_STATUS_TONES, StatusBadge } from "@/components/ui/StatusBadge";
import {
  PAPER_STAGES,
  PAPER_STAGE_LABELS,
  PAPER_STATUSES,
  PAPER_STATUS_LABELS,
  daysFromToday,
  formatDueDate,
  paperStageLabel,
  paperStatusLabel,
  paperTypeLabel,
  stageIndex,
  truncate,
} from "@/lib/format";
import { listPapers, paperStageCounts } from "@/lib/queries";

export const metadata: Metadata = { title: "Manuscripts" };
export const dynamic = "force-dynamic";

export default async function AdminPapersPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const rawStage = typeof params.stage === "string" ? params.stage : "all";
  const rawStatus = typeof params.status === "string" ? params.status : "all";
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const stage = (PAPER_STAGES as readonly string[]).includes(rawStage) ? rawStage : "all";
  const status = (PAPER_STATUSES as readonly string[]).includes(rawStatus) ? rawStatus : "all";

  const papers = listPapers({ stage, status, q });
  const stageCounts = paperStageCounts();
  const total = Object.values(stageCounts).reduce((sum, count) => sum + Number(count), 0);
  const hasFilters = stage !== "all" || status !== "all" || Boolean(q);

  const buildStageHref = (nextStage: string) => {
    const sp = new URLSearchParams();
    if (nextStage !== "all") sp.set("stage", nextStage);
    if (status !== "all") sp.set("status", status);
    if (q) sp.set("q", q);
    const qs = sp.toString();
    return `/admin/papers${qs ? `?${qs}` : ""}`;
  };

  return (
    <>
      <div className="admin-page-head">
        <div>
          <p className="admin-crumb">Workspace / Manuscripts</p>
          <h1>Manuscripts &amp; papers</h1>
          <p className="admin-page-sub">
            Every paper across client projects — its current stage, version history, and deadline.
          </p>
        </div>
      </div>

      <div className="admin-tabs admin-tabs--scroll" role="navigation" aria-label="Filter manuscripts by stage">
        <Link href={buildStageHref("all")} className={`admin-tab ${stage === "all" ? "is-active" : ""}`}>
          All stages <span>{total}</span>
        </Link>
        {PAPER_STAGES.map((key) => (
          <Link key={key} href={buildStageHref(key)} className={`admin-tab ${stage === key ? "is-active" : ""}`}>
            {PAPER_STAGE_LABELS[key]} <span>{stageCounts[key] ?? 0}</span>
          </Link>
        ))}
      </div>

      <form className="filter-bar" method="get" action="/admin/papers">
        {stage !== "all" ? <input type="hidden" name="stage" value={stage} /> : null}
        <div className="filter-search">
          <Search size={15} aria-hidden="true" />
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Search title, target outlet, project, or client…"
            aria-label="Search manuscripts"
          />
        </div>
        <select name="status" defaultValue={status} aria-label="Filter by manuscript status" className="aselect filter-select">
          <option value="all">All statuses</option>
          {PAPER_STATUSES.map((key) => (
            <option key={key} value={key}>{PAPER_STATUS_LABELS[key]}</option>
          ))}
        </select>
        <button type="submit" className="abtn abtn--secondary">
          Apply filters
        </button>
        {hasFilters ? (
          <Link href="/admin/papers" className="abtn abtn--ghost abtn--sm">
            <X size={14} aria-hidden="true" /> Clear
          </Link>
        ) : null}
        <span className="filter-count">
          {papers.length} {papers.length === 1 ? "manuscript" : "manuscripts"}
        </span>
      </form>

      {papers.length === 0 ? (
        <div className="acard">
          <div className="aempty aempty--roomy">
            <span className="aempty-icon">
              <FileText size={24} aria-hidden="true" />
            </span>
            <h3>{hasFilters ? "No manuscripts match these filters" : "No manuscripts yet"}</h3>
            <p>
              {hasFilters
                ? "Try another stage or status, or clear the filters to see every manuscript."
                : "Every project created from an enquiry gets a manuscript automatically. You can also add papers to any project from its workspace."}
            </p>
            {hasFilters ? (
              <Link href="/admin/papers" className="abtn abtn--secondary abtn--sm">
                Clear filters
              </Link>
            ) : (
              <Link href="/admin/projects" className="abtn abtn--secondary abtn--sm">
                <FolderKanban size={14} aria-hidden="true" /> Go to projects
              </Link>
            )}
          </div>
        </div>
      ) : (
        <div className="acard acard--flush">
          <div className="alist-head paper-grid">
            <span>Manuscript &amp; project</span>
            <span>Stage</span>
            <span>Status</span>
            <span>Versions</span>
            <span>Target date</span>
            <span aria-hidden="true" />
          </div>
          <ul className="alist">
            {papers.map((paper) => {
              const step = stageIndex(paper.stage);
              const stagePercent = Math.round(((step + 1) / PAPER_STAGES.length) * 100);
              const overdue =
                Boolean(paper.due_date) && daysFromToday(paper.due_date) < 0 && paper.status !== "completed";
              return (
                <li key={paper.id}>
                  <Link href={`/admin/papers/${paper.id}`} className="paper-row paper-grid">
                    <div className="paper-cell-main">
                      <span className="paper-cell-icon"><FileText size={17} aria-hidden="true" /></span>
                      <div>
                        <strong>{truncate(paper.title, 78)}</strong>
                        <small>
                          {paperTypeLabel(paper.paper_type)}
                          {paper.target_outlet ? ` · ${paper.target_outlet}` : ""}
                        </small>
                        <small className="paper-project-link">
                          {paper.project_code} · {truncate(paper.client_name, 28)}
                        </small>
                      </div>
                    </div>
                    <div className="paper-cell-stage">
                      <span className="cell-primary">{paperStageLabel(paper.stage)}</span>
                      <div className="progress-track progress-track--slim">
                        <span style={{ width: `${stagePercent}%` }} />
                      </div>
                    </div>
                    <div className="paper-cell-status">
                      <StatusBadge
                        label={paperStatusLabel(paper.status)}
                        tone={PAPER_STATUS_TONES[paper.status] ?? "neutral"}
                      />
                    </div>
                    <div className="paper-cell-versions">
                      <span className="cell-primary">
                        <Paperclip size={13} aria-hidden="true" /> {paper.version_count}
                      </span>
                      <small>{paper.version_count === 1 ? "file" : "files"}</small>
                    </div>
                    <div className="paper-cell-due">
                      <span className={`cell-primary ${overdue ? "is-overdue" : ""}`}>
                        <CalendarDays size={13} aria-hidden="true" />
                        {paper.due_date ? formatDueDate(paper.due_date) : "No target date"}
                      </span>
                      <small>
                        Milestones {paper.milestone_completed}/{paper.milestone_total}
                      </small>
                    </div>
                    <span className="row-arrow"><ArrowRight size={16} aria-hidden="true" /></span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <p className="admin-footnote">
        Manuscript stages run from Idea &amp; scope through to Submitted. Stage changes can optionally email the client and
        update the private tracker.
      </p>
    </>
  );
}
