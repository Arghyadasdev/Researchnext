import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { StatusBadge, PROJECT_STATUS_TONES } from "@/components/ui/StatusBadge";
import {
  CONTACT_EMAIL,
  PAPER_STAGES,
  PAPER_STAGE_LABELS,
  daysFromToday,
  formatBytes,
  formatDate,
  formatDueDate,
  greetingName,
  milestoneStatusLabel,
  paperStatusLabel,
  paperTypeLabel,
  percent,
  projectStatusLabel,
  serviceLabel,
} from "@/lib/format";
import { getTrackerData } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Private Project Tracker",
  description: "Follow your ResearchNest project milestones, manuscript progress, shared files, and updates.",
  robots: { index: false, follow: false },
};

export default async function TrackPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const data = getTrackerData(token);

  if (!data) {
    return (
      <section className="section tracker-missing">
        <div className="container tracker-missing-inner">
          <span className="tracker-missing-icon"><Lock size={28} aria-hidden="true" /></span>
          <p className="eyebrow">Private project tracker</p>
          <h1>This tracker link isn&apos;t available.</h1>
          <p>
            The link may be incomplete, or the project tracker may have changed. If you are expecting access to a
            ResearchNest project, email us and we will help you get to the right place.
          </p>
          <div className="hero-actions">
            <a href={`mailto:${CONTACT_EMAIL}`} className="btn btn-primary">
              <Mail size={16} aria-hidden="true" /> Email ResearchNest
            </a>
            <Link href="/" className="btn btn-secondary">
              Go to homepage
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const { project, papers, milestones, messages } = data;
  const completed = milestones.filter((milestone) => milestone.status === "completed").length;
  const progress = percent(completed, milestones.length);
  const nextMilestone = milestones.find((milestone) => milestone.status !== "completed");
  const firstName = greetingName(project.client_name);
  const primaryPaper = papers[0];
  const currentPaperIndex = primaryPaper
    ? Math.max(0, (PAPER_STAGES as readonly string[]).indexOf(primaryPaper.stage))
    : 0;
  const dueSoon =
    project.due_date && daysFromToday(project.due_date) <= 7 && project.status !== "delivered" && project.status !== "on_hold";

  return (
    <>
      <section className="tracker-hero">
        <div className="tracker-hero-pattern" aria-hidden="true" />
        <div className="container tracker-hero-grid">
          <div className="tracker-hero-copy">
            <p className="tracker-private">
              <Lock size={13} aria-hidden="true" /> Private client tracker
            </p>
            <p className="eyebrow eyebrow--light">
              Project {project.code} · {serviceLabel(project.service)}
            </p>
            <h1>{project.title}</h1>
            <p className="tracker-hero-lead">
              Welcome, {firstName}. Follow progress here, review shared files, and see updates from your research team at
              ResearchNest.
            </p>
            <div className="tracker-hero-meta">
              <StatusBadge
                label={projectStatusLabel(project.status)}
                tone={PROJECT_STATUS_TONES[project.status] ?? "neutral"}
              />
              <span><Clock size={14} aria-hidden="true" /> {project.due_date ? formatDueDate(project.due_date) : "Timeline to be confirmed"}</span>
              {project.discipline ? <span>{project.discipline}</span> : null}
            </div>
          </div>

          <div className="tracker-progress-card">
            <div className="tracker-ring" style={{ background: `conic-gradient(#35a7a0 ${progress * 3.6}deg, rgba(255,255,255,0.14) 0deg)` }}>
              <div>
                <strong>{progress}%</strong>
                <span>complete</span>
              </div>
            </div>
            <div className="tracker-progress-copy">
              <span>Project progress</span>
              <strong>{completed} of {milestones.length} milestones</strong>
              <p>
                {nextMilestone
                  ? `Next: ${nextMilestone.title}${nextMilestone.due_date ? ` · ${formatDate(nextMilestone.due_date)}` : ""}`
                  : milestones.length > 0
                    ? "All shared milestones are complete."
                    : "Milestones will appear here once confirmed."}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section tracker-body-section">
        <div className="container tracker-layout">
          <div className="tracker-main">
            {papers.length > 0 ? (
              papers.map((paper) => {
                const stagePosition = Math.max(0, (PAPER_STAGES as readonly string[]).indexOf(paper.stage));
                return (
                  <article key={paper.id} className="tracker-card">
                    <div className="tracker-card-head">
                      <div>
                        <p className="eyebrow">Manuscript progress</p>
                        <h2>{paper.title}</h2>
                      </div>
                      <StatusBadge label={paperStatusLabel(paper.status)} tone={paper.status === "completed" ? "green" : paper.status === "on_hold" ? "amber" : "teal"} />
                    </div>
                    <div className="tracker-paper-meta">
                      <span><strong>Type</strong> {paperTypeLabel(paper.paper_type)}</span>
                      <span><strong>Target outlet</strong> {paper.target_outlet || "To be confirmed"}</span>
                      <span><strong>Target date</strong> {paper.due_date ? formatDate(paper.due_date) : "To be confirmed"}</span>
                      <span><strong>Current stage</strong> {PAPER_STAGE_LABELS[paper.stage as keyof typeof PAPER_STAGE_LABELS] ?? paper.stage}</span>
                    </div>

                    <ol className="tracker-stages">
                      {PAPER_STAGES.map((stage, index) => {
                        const isDone = index < stagePosition || (index === stagePosition && paper.status === "completed");
                        const isCurrent = index === stagePosition && paper.status !== "completed";
                        return (
                          <li
                            key={stage}
                            className={`tracker-stage ${isDone ? "is-done" : ""} ${isCurrent ? "is-current" : ""}`}
                          >
                            <span className="tracker-stage-dot">
                              {isDone ? <Check size={12} strokeWidth={3} aria-hidden="true" /> : index + 1}
                            </span>
                            <span className="tracker-stage-label">{PAPER_STAGE_LABELS[stage]}</span>
                          </li>
                        );
                      })}
                    </ol>

                    <div className="tracker-files">
                      <div className="tracker-files-head">
                        <h3><FileText size={17} aria-hidden="true" /> Shared files</h3>
                        <span>{paper.versions.length} {paper.versions.length === 1 ? "file" : "files"}</span>
                      </div>
                      {paper.versions.length === 0 ? (
                        <p className="tracker-empty">No files have been shared for this manuscript yet.</p>
                      ) : (
                        <ul className="tracker-file-list">
                          {paper.versions.map((version) => (
                            <li key={version.id}>
                              <span className="tracker-file-icon"><FileText size={18} aria-hidden="true" /></span>
                              <div className="tracker-file-copy">
                                <strong>{version.label}</strong>
                                <small>
                                  {version.original_name} · {formatBytes(version.size)} · {formatDate(version.created_at)}
                                </small>
                                {version.notes ? <p>{version.notes}</p> : null}
                              </div>
                              <a
                                href={`/api/files/${version.file_id}?token=${encodeURIComponent(project.tracking_token)}`}
                                className="btn btn-secondary btn-sm tracker-download"
                              >
                                <Download size={15} aria-hidden="true" /> Download
                              </a>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </article>
                );
              })
            ) : (
              <article className="tracker-card">
                <div className="tracker-card-head">
                  <div>
                    <p className="eyebrow">Manuscript progress</p>
                    <h2>Your manuscript workspace is being prepared.</h2>
                  </div>
                </div>
                <p className="tracker-muted">
                  The manuscript details for this project will appear here once your scope is confirmed.
                </p>
              </article>
            )}

            <article className="tracker-card">
              <div className="tracker-card-head">
                <div>
                  <p className="eyebrow">Project milestones</p>
                  <h2>How the project is moving</h2>
                </div>
                <span className="tracker-count">{completed}/{milestones.length} completed</span>
              </div>
              {milestones.length === 0 ? (
                <p className="tracker-empty">Milestones will be shared here once the project plan is confirmed.</p>
              ) : (
                <ol className="tracker-milestones">
                  {milestones.map((milestone) => {
                    const overdue =
                      milestone.status !== "completed" &&
                      milestone.due_date &&
                      daysFromToday(milestone.due_date) < 0;
                    return (
                      <li key={milestone.id} className={`tracker-milestone is-${milestone.status}`}>
                        <span className="tracker-milestone-marker" aria-hidden="true">
                          {milestone.status === "completed" ? <CheckCircle2 size={22} /> : <i />}
                        </span>
                        <div className="tracker-milestone-copy">
                          <div className="tracker-milestone-top">
                            <h3>{milestone.title}</h3>
                            <StatusBadge
                              label={milestoneStatusLabel(milestone.status)}
                              tone={milestone.status === "completed" ? "green" : milestone.status === "in_progress" ? "amber" : "neutral"}
                            />
                          </div>
                          {milestone.description ? <p>{milestone.description}</p> : null}
                          <small className={overdue ? "is-overdue" : ""}>
                            {milestone.status === "completed" && milestone.completed_at
                              ? `Completed ${formatDate(milestone.completed_at)}`
                              : milestone.due_date
                                ? formatDueDate(milestone.due_date)
                                : "Schedule to be confirmed"}
                          </small>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}
            </article>

            <article className="tracker-card">
              <div className="tracker-card-head">
                <div>
                  <p className="eyebrow">Updates</p>
                  <h2>Notes from your research team</h2>
                </div>
              </div>
              {messages.length === 0 ? (
                <p className="tracker-empty">Project updates will appear here as work progresses.</p>
              ) : (
                <ul className="tracker-messages">
                  {messages.map((message) => (
                    <li key={message.id}>
                      <span className="tracker-message-avatar" aria-hidden="true">RN</span>
                      <div>
                        <div className="tracker-message-meta">
                          <strong>ResearchNest Team</strong>
                          <span>{formatDate(message.created_at)}</span>
                        </div>
                        <p>{message.body}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          </div>

          <aside className="tracker-aside">
            {nextMilestone ? (
              <div className="tracker-side-card tracker-side-card--navy">
                <p className="eyebrow eyebrow--light">Up next</p>
                <h3>{nextMilestone.title}</h3>
                {nextMilestone.description ? <p>{nextMilestone.description}</p> : null}
                <span className="tracker-side-date">
                  <Clock size={14} aria-hidden="true" />
                  {nextMilestone.due_date ? formatDueDate(nextMilestone.due_date) : "Schedule to be confirmed"}
                </span>
              </div>
            ) : (
              <div className="tracker-side-card tracker-side-card--navy">
                <p className="eyebrow eyebrow--light">Project status</p>
                <h3>{milestones.length > 0 ? "All shared milestones are complete." : "Your plan is taking shape."}</h3>
                <p>We will share the next steps here as soon as they are confirmed.</p>
              </div>
            )}

            <div className="tracker-side-card">
              <h3>Questions or feedback?</h3>
              <p>
                Reply to any project email or write to us directly. Quote <strong>{project.code}</strong> so we can find your
                project quickly.
              </p>
              <a
                href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`[${project.code}] ${project.title}`)}`}
                className="btn btn-primary btn-block"
              >
                <Mail size={16} aria-hidden="true" /> Email your project team
              </a>
            </div>

            <div className="tracker-side-card tracker-side-card--soft">
              <h3><ShieldCheck size={17} aria-hidden="true" /> A private space</h3>
              <p>
                This tracker link is unique to your project. Please do not forward it. Files shared here are for your review;
                final approval and submission decisions always remain with you.
              </p>
            </div>

            <Link href="/contact" className="tracker-help-link">
              Need to share a new brief or file? <span>Contact ResearchNest <ArrowUpRight size={14} aria-hidden="true" /></span>
            </Link>
          </aside>
        </div>
      </section>
    </>
  );
}
