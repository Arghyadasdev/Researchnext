import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink,
  FileText,
  Flag,
  Mail,
  MessageSquare,
  Paperclip,
  PenLine,
  Play,
  Plus,
  Trash2,
  User,
  Wallet,
} from "lucide-react";
import { ActionForm } from "@/components/admin/ActionForm";
import { ConfirmForm } from "@/components/admin/ConfirmForm";
import { CopyButton } from "@/components/admin/CopyButton";
import {
  EMAIL_STATUS_LABELS,
  EMAIL_STATUS_TONES,
  MILESTONE_STATUS_TONES,
  PAPER_STATUS_TONES,
  PROJECT_STATUS_TONES,
  StatusBadge,
} from "@/components/ui/StatusBadge";
import {
  addMessageAction,
  addMilestoneAction,
  addNoteAction,
  createPaperAction,
  deleteMilestoneAction,
  setMilestoneStatusAction,
  updateMilestoneAction,
  updateProjectAction,
} from "@/app/admin/actions";
import {
  BUDGET_OPTIONS,
  MILESTONE_STATUS_LABELS,
  MILESTONE_STATUSES,
  PAPER_STAGES,
  PAPER_STAGE_LABELS,
  PAPER_STATUSES,
  PAPER_STATUS_LABELS,
  PAPER_TYPES,
  PAPER_TYPE_LABELS,
  PROJECT_STATUSES,
  PROJECT_STATUS_LABELS,
  SERVICE_KEYS,
  SERVICE_LABELS,
  SITE_URL,
  daysFromToday,
  formatDate,
  formatDateTime,
  formatDueDate,
  greetingName,
  milestoneStatusLabel,
  paperStageLabel,
  paperStatusLabel,
  paperTypeLabel,
  percent,
  projectStatusLabel,
  serviceLabel,
  stageIndex,
  toDateInput,
  truncate,
} from "@/lib/format";
import {
  getEnquiry,
  getPaperVersions,
  getProject,
  getProjectEmails,
  getProjectMessages,
  getProjectMilestones,
  getProjectNotes,
  getProjectPapers,
  getProjectProgress,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

const SERVICE_TO_PAPER: Record<string, string> = {
  journal: "journal",
  book: "book_chapter",
  conference: "conference",
  other: "other",
};

const EMAIL_KIND_LABELS: Record<string, string> = {
  enquiry_admin: "Team notification",
  enquiry_ack: "Client acknowledgement",
  project_welcome: "Project welcome",
  project_update: "Client update",
  paper_version: "File shared",
  stage_update: "Stage update",
  general: "General",
};

export default async function AdminProjectDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const projectId = Number(id);
  if (!Number.isFinite(projectId)) notFound();

  const project = getProject(projectId);
  if (!project) notFound();

  const milestones = getProjectMilestones(projectId);
  const papers = getProjectPapers(projectId).map((paper) => ({
    ...paper,
    versionCount: getPaperVersions(paper.id).length,
  }));
  const messages = getProjectMessages(projectId);
  const notes = getProjectNotes(projectId);
  const emails = getProjectEmails(projectId);
  const progress = getProjectProgress(projectId);
  const sourceEnquiry = project.enquiry_id ? getEnquiry(project.enquiry_id) : undefined;
  const percentComplete = percent(progress.completed, progress.total);
  const trackerUrl = `${SITE_URL}/track/${project.tracking_token}`;
  const justCreated = sp.created === "1";
  const welcomeState = typeof sp.email === "string" ? sp.email : "";

  return (
    <>
      <div className="admin-page-head">
        <div>
          <p className="admin-crumb">
            <Link href="/admin/projects">Projects</Link> / {project.code}
          </p>
          <h1>{project.title}</h1>
          <p className="admin-page-sub admin-page-sub--meta">
            <StatusBadge
              label={projectStatusLabel(project.status)}
              tone={PROJECT_STATUS_TONES[project.status] ?? "neutral"}
            />
            <span>
              <User size={14} aria-hidden="true" /> {project.client_name}
            </span>
            <span>
              <Mail size={14} aria-hidden="true" /> {project.client_email}
            </span>
            <span>{serviceLabel(project.service)}</span>
          </p>
        </div>
        <div className="admin-head-actions">
          <Link href="/admin/projects" className="abtn abtn--ghost">
            <ArrowLeft size={15} aria-hidden="true" /> All projects
          </Link>
          <CopyButton value={trackerUrl} label="Copy tracker link" />
          <Link href={`/track/${project.tracking_token}`} target="_blank" className="abtn abtn--primary">
            Open client tracker <ExternalLink size={14} aria-hidden="true" />
          </Link>
        </div>
      </div>

      {justCreated ? (
        <div className="admin-banner admin-banner--success">
          <CheckCircle2 size={18} aria-hidden="true" />
          <div>
            <strong>Project {project.code} is ready.</strong>
            <p>
              The manuscript workspace, starter milestones, and private tracker link are set up.{" "}
              {welcomeState === "sent"
                ? "The welcome email has been sent to the client."
                : welcomeState === "logged"
                  ? "The welcome email is ready in the Outbox (email provider not configured)."
                  : welcomeState === "failed"
                    ? "The welcome email could not be delivered — check the Outbox."
                    : "Share the tracker link when you are ready."}
            </p>
          </div>
        </div>
      ) : null}

      {emails.some((email) => email.status === "failed") ? (
        <div className="admin-banner admin-banner--warn">
          <AlertTriangle size={18} aria-hidden="true" />
          <div>
            <strong>Some emails for this project could not be delivered.</strong>
            <p>
              Check the <Link href="/admin/outbox">Outbox</Link> for the error details. Project data is safe.
            </p>
          </div>
        </div>
      ) : null}

      <div className="adetail-grid">
        <div className="adetail-main">
          {/* Overview */}
          <section className="acard">
            <div className="acard-head">
              <div>
                <h2>Project overview</h2>
                <p>
                  {project.code} · created {formatDateTime(project.created_at)}
                </p>
              </div>
              <StatusBadge
                label={projectStatusLabel(project.status)}
                tone={PROJECT_STATUS_TONES[project.status] ?? "neutral"}
              />
            </div>
            <div className="acard-body">
              <div className="ainfo-grid">
                <div className="ainfo">
                  <span><User size={13} aria-hidden="true" /> Client</span>
                  <strong>{project.client_name}</strong>
                </div>
                <div className="ainfo">
                  <span><Mail size={13} aria-hidden="true" /> Email</span>
                  <strong><a href={`mailto:${project.client_email}`}>{project.client_email}</a></strong>
                </div>
                <div className="ainfo">
                  <span>Institution</span>
                  <strong>{project.institution || "Not provided"}</strong>
                </div>
                <div className="ainfo">
                  <span>Discipline</span>
                  <strong>{project.discipline || "Not provided"}</strong>
                </div>
                <div className="ainfo">
                  <span>Service</span>
                  <strong>{serviceLabel(project.service)}</strong>
                </div>
                <div className="ainfo">
                  <span><Wallet size={13} aria-hidden="true" /> Budget / fee note</span>
                  <strong>{project.budget || "Not set"}</strong>
                </div>
                <div className="ainfo">
                  <span><CalendarDays size={13} aria-hidden="true" /> Start date</span>
                  <strong>{project.start_date ? formatDate(project.start_date) : "Not set"}</strong>
                </div>
                <div className="ainfo">
                  <span><Clock size={13} aria-hidden="true" /> Target completion</span>
                  <strong>{project.due_date ? formatDate(project.due_date) : "Not set"}</strong>
                </div>
                <div className="ainfo ainfo--full">
                  <span>Scope summary</span>
                  <strong className="ainfo-pre">{project.summary || "No summary recorded yet."}</strong>
                </div>
                {sourceEnquiry ? (
                  <div className="ainfo ainfo--full">
                    <span>Source enquiry</span>
                    <strong>
                      <Link href={`/admin/enquiries/${sourceEnquiry.id}`} className="atext-link">
                        {sourceEnquiry.reference} — {truncate(sourceEnquiry.topic, 70)} <ArrowUpRight size={12} aria-hidden="true" />
                      </Link>
                    </strong>
                  </div>
                ) : null}
              </div>

              <details className="acollapse">
                <summary>
                  <PenLine size={15} aria-hidden="true" /> Edit project details
                </summary>
                <ActionForm
                  action={updateProjectAction}
                  submitLabel="Save project details"
                  pendingLabel="Saving…"
                  className="admin-form admin-form--compact"
                  buttonClassName="abtn abtn--primary"
                >
                  <input type="hidden" name="projectId" value={project.id} />
                  <div className="aform-grid">
                    <div className="afield afield--full">
                      <label className="alabel" htmlFor="ep-title">Project title *</label>
                      <input id="ep-title" name="title" className="ainput" type="text" required defaultValue={project.title} maxLength={200} />
                    </div>
                    <div className="afield">
                      <label className="alabel" htmlFor="ep-clientName">Client name *</label>
                      <input id="ep-clientName" name="clientName" className="ainput" type="text" required defaultValue={project.client_name} maxLength={120} />
                    </div>
                    <div className="afield">
                      <label className="alabel" htmlFor="ep-clientEmail">Client email *</label>
                      <input id="ep-clientEmail" name="clientEmail" className="ainput" type="email" required defaultValue={project.client_email} maxLength={200} />
                    </div>
                    <div className="afield">
                      <label className="alabel" htmlFor="ep-institution">Institution</label>
                      <input id="ep-institution" name="institution" className="ainput" type="text" defaultValue={project.institution} maxLength={160} />
                    </div>
                    <div className="afield">
                      <label className="alabel" htmlFor="ep-discipline">Discipline</label>
                      <input id="ep-discipline" name="discipline" className="ainput" type="text" defaultValue={project.discipline} maxLength={120} />
                    </div>
                    <div className="afield">
                      <label className="alabel" htmlFor="ep-service">Service *</label>
                      <select id="ep-service" name="service" className="aselect" defaultValue={project.service}>
                        {SERVICE_KEYS.map((key) => (
                          <option key={key} value={key}>{SERVICE_LABELS[key]}</option>
                        ))}
                      </select>
                    </div>
                    <div className="afield">
                      <label className="alabel" htmlFor="ep-status">Status *</label>
                      <select id="ep-status" name="status" className="aselect" defaultValue={project.status}>
                        {PROJECT_STATUSES.map((key) => (
                          <option key={key} value={key}>{PROJECT_STATUS_LABELS[key]}</option>
                        ))}
                      </select>
                    </div>
                    <div className="afield">
                      <label className="alabel" htmlFor="ep-budget">Budget / fee note</label>
                      <select id="ep-budget" name="budget" className="aselect" defaultValue={project.budget}>
                        <option value="">Not set</option>
                        {Array.from(new Set([project.budget, ...BUDGET_OPTIONS].filter(Boolean))).map((option) => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </select>
                    </div>
                    <div className="afield">
                      <label className="alabel" htmlFor="ep-startDate">Start date</label>
                      <input id="ep-startDate" name="startDate" className="ainput" type="date" defaultValue={project.start_date} />
                    </div>
                    <div className="afield">
                      <label className="alabel" htmlFor="ep-dueDate">Target completion</label>
                      <input id="ep-dueDate" name="dueDate" className="ainput" type="date" defaultValue={project.due_date} />
                    </div>
                    <div className="afield afield--full">
                      <label className="alabel" htmlFor="ep-summary">Scope summary</label>
                      <textarea id="ep-summary" name="summary" className="atextarea" rows={4} defaultValue={project.summary} maxLength={4000} />
                    </div>
                  </div>
                </ActionForm>
              </details>
            </div>
          </section>

          {/* Manuscripts */}
          <section className="acard">
            <div className="acard-head">
              <div>
                <h2><FileText size={17} aria-hidden="true" /> Manuscript workspace</h2>
                <p>Track each paper&apos;s stage, versions, and client-visible files.</p>
              </div>
              <span className="admin-count-chip">
                {papers.length} {papers.length === 1 ? "manuscript" : "manuscripts"}
              </span>
            </div>
            <div className="acard-body">
              {papers.length === 0 ? (
                <p className="amuted">No manuscripts yet. Add the first one below.</p>
              ) : (
                <div className="apaper-list">
                  {papers.map((paper) => {
                    const step = stageIndex(paper.stage);
                    const paperPercent = percent(Math.min(step + 1, PAPER_STAGES.length), PAPER_STAGES.length);
                    return (
                      <article key={paper.id} className="apaper-item">
                        <div className="apaper-item-top">
                          <div>
                            <Link href={`/admin/papers/${paper.id}`} className="apaper-title">
                              {paper.title}
                            </Link>
                            <p className="apaper-meta">
                              {paperTypeLabel(paper.paper_type)}
                              {paper.target_outlet ? ` · ${paper.target_outlet}` : ""}
                            </p>
                          </div>
                          <StatusBadge
                            label={paperStatusLabel(paper.status)}
                            tone={PAPER_STATUS_TONES[paper.status] ?? "neutral"}
                          />
                        </div>
                        <div className="apaper-progress">
                          <div className="apaper-progress-labels">
                            <span>Stage: <strong>{paperStageLabel(paper.stage)}</strong></span>
                            <span>{paperPercent}%</span>
                          </div>
                          <div className="progress-track">
                            <span style={{ width: `${paperPercent}%` }} />
                          </div>
                        </div>
                        <div className="apaper-item-foot">
                          <span><Paperclip size={13} aria-hidden="true" /> {paper.versionCount} {paper.versionCount === 1 ? "version" : "versions"}</span>
                          <span>{paper.word_count ? `${paper.word_count.toLocaleString("en-IN")} words` : "Word count not set"}</span>
                          <span className={paper.due_date && daysFromToday(paper.due_date) < 0 && paper.status !== "completed" ? "is-overdue" : ""}>
                            <Clock size={13} aria-hidden="true" /> {paper.due_date ? formatDueDate(paper.due_date) : "No due date"}
                          </span>
                          <Link href={`/admin/papers/${paper.id}`} className="abtn abtn--secondary abtn--sm">
                            Open manuscript <ArrowRight size={13} aria-hidden="true" />
                          </Link>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              <details className="acollapse">
                <summary>
                  <Plus size={15} aria-hidden="true" /> Add another manuscript
                </summary>
                <ActionForm
                  action={createPaperAction}
                  submitLabel="Add manuscript"
                  pendingLabel="Adding…"
                  className="admin-form admin-form--compact"
                  buttonClassName="abtn abtn--primary"
                  resetOnSuccess
                >
                  <input type="hidden" name="projectId" value={project.id} />
                  <div className="aform-grid">
                    <div className="afield afield--full">
                      <label className="alabel" htmlFor="ap-title">Manuscript title *</label>
                      <input id="ap-title" name="title" className="ainput" type="text" required maxLength={240} placeholder="Working title of the paper or chapter" />
                    </div>
                    <div className="afield">
                      <label className="alabel" htmlFor="ap-type">Manuscript type *</label>
                      <select id="ap-type" name="paperType" className="aselect" defaultValue={SERVICE_TO_PAPER[project.service] ?? "journal"}>
                        {PAPER_TYPES.map((type) => (
                          <option key={type} value={type}>{PAPER_TYPE_LABELS[type]}</option>
                        ))}
                      </select>
                    </div>
                    <div className="afield">
                      <label className="alabel" htmlFor="ap-stage">Stage *</label>
                      <select id="ap-stage" name="stage" className="aselect" defaultValue="idea">
                        {PAPER_STAGES.map((stage) => (
                          <option key={stage} value={stage}>{PAPER_STAGE_LABELS[stage]}</option>
                        ))}
                      </select>
                    </div>
                    <div className="afield">
                      <label className="alabel" htmlFor="ap-status">Status *</label>
                      <select id="ap-status" name="status" className="aselect" defaultValue="active">
                        {PAPER_STATUSES.map((status) => (
                          <option key={status} value={status}>{PAPER_STATUS_LABELS[status]}</option>
                        ))}
                      </select>
                    </div>
                    <div className="afield">
                      <label className="alabel" htmlFor="ap-outlet">Target outlet <span className="aoptional">Optional</span></label>
                      <input id="ap-outlet" name="targetOutlet" className="ainput" type="text" maxLength={220} />
                    </div>
                    <div className="afield">
                      <label className="alabel" htmlFor="ap-wordCount">Word count <span className="aoptional">Optional</span></label>
                      <input id="ap-wordCount" name="wordCount" className="ainput" type="number" min={0} defaultValue={0} />
                    </div>
                    <div className="afield">
                      <label className="alabel" htmlFor="ap-dueDate">Target date <span className="aoptional">Optional</span></label>
                      <input id="ap-dueDate" name="dueDate" className="ainput" type="date" defaultValue={project.due_date} />
                    </div>
                    <div className="afield afield--full">
                      <label className="alabel" htmlFor="ap-notes">Internal notes <span className="aoptional">Optional</span></label>
                      <textarea id="ap-notes" name="notes" className="atextarea" rows={2} maxLength={6000} placeholder="Not shown on the client tracker." />
                    </div>
                  </div>
                </ActionForm>
              </details>
            </div>
          </section>

          {/* Milestones */}
          <section className="acard">
            <div className="acard-head">
              <div>
                <h2><Flag size={17} aria-hidden="true" /> Milestones</h2>
                <p>Move milestones through the plan. Client-visible milestones appear on the tracker.</p>
              </div>
              <span className="admin-count-chip">
                {progress.completed}/{progress.total} complete · {percentComplete}%
              </span>
            </div>
            <div className="acard-body">
              {milestones.length === 0 ? (
                <p className="amuted">No milestones yet. Add the first milestone below.</p>
              ) : (
                <ul className="amilestone-list">
                  {milestones.map((milestone) => {
                    const overdue =
                      milestone.status !== "completed" &&
                      Boolean(milestone.due_date) &&
                      daysFromToday(milestone.due_date) < 0;
                    return (
                      <li key={milestone.id} className={`amilestone-item is-${milestone.status}`}>
                        <div className="amilestone-top">
                          <span className={`amilestone-check is-${milestone.status}`} aria-hidden="true">
                            {milestone.status === "completed" ? <Check size={13} strokeWidth={3} /> : milestone.status === "in_progress" ? <Play size={11} /> : <Circle size={9} />}
                          </span>
                          <div className="amilestone-copy">
                            <div className="amilestone-title-row">
                              <h3>{milestone.title}</h3>
                              <StatusBadge
                                label={milestoneStatusLabel(milestone.status)}
                                tone={MILESTONE_STATUS_TONES[milestone.status] ?? "neutral"}
                                dot={false}
                              />
                              {milestone.client_visible ? (
                                <span className="admin-tag">Client visible</span>
                              ) : (
                                <span className="admin-tag admin-tag--muted">Internal</span>
                              )}
                            </div>
                            {milestone.description ? <p>{milestone.description}</p> : null}
                            <small className={overdue ? "is-overdue" : ""}>
                              <CalendarDays size={13} aria-hidden="true" />
                              {milestone.status === "completed" && milestone.completed_at
                                ? `Completed ${formatDate(milestone.completed_at)}`
                                : milestone.due_date
                                  ? formatDueDate(milestone.due_date)
                                  : "No due date"}
                              {milestone.due_date && milestone.status !== "completed"
                                ? ` · target ${formatDate(milestone.due_date)}`
                                : ""}
                            </small>
                          </div>
                        </div>

                        <div className="amilestone-actions">
                          {milestone.status !== "pending" ? (
                            <form action={setMilestoneStatusAction}>
                              <input type="hidden" name="milestoneId" value={milestone.id} />
                              <input type="hidden" name="status" value="pending" />
                              <button type="submit" className="abtn abtn--ghost abtn--sm" title="Reset to pending">
                                <Circle size={12} aria-hidden="true" /> Pending
                              </button>
                            </form>
                          ) : null}
                          {milestone.status !== "in_progress" ? (
                            <form action={setMilestoneStatusAction}>
                              <input type="hidden" name="milestoneId" value={milestone.id} />
                              <input type="hidden" name="status" value="in_progress" />
                              <button type="submit" className="abtn abtn--ghost abtn--sm" title="Start this milestone">
                                <Play size={12} aria-hidden="true" /> Start
                              </button>
                            </form>
                          ) : null}
                          {milestone.status !== "completed" ? (
                            <form action={setMilestoneStatusAction}>
                              <input type="hidden" name="milestoneId" value={milestone.id} />
                              <input type="hidden" name="status" value="completed" />
                              <button type="submit" className="abtn abtn--soft abtn--sm" title="Mark this milestone complete">
                                <CheckCircle2 size={13} aria-hidden="true" /> Mark complete
                              </button>
                            </form>
                          ) : null}
                        </div>

                        <details className="acollapse acollapse--inline">
                          <summary><PenLine size={14} aria-hidden="true" /> Edit or remove</summary>
                          <ActionForm
                            action={updateMilestoneAction}
                            submitLabel="Save milestone"
                            pendingLabel="Saving…"
                            className="admin-form admin-form--compact"
                            buttonClassName="abtn abtn--primary abtn--sm"
                          >
                            <input type="hidden" name="milestoneId" value={milestone.id} />
                            <input type="hidden" name="projectId" value={project.id} />
                            <div className="aform-grid">
                              <div className="afield afield--full">
                                <label className="alabel" htmlFor={`em-title-${milestone.id}`}>Title *</label>
                                <input id={`em-title-${milestone.id}`} name="title" className="ainput" type="text" required defaultValue={milestone.title} maxLength={160} />
                              </div>
                              <div className="afield afield--full">
                                <label className="alabel" htmlFor={`em-desc-${milestone.id}`}>Description</label>
                                <textarea id={`em-desc-${milestone.id}`} name="description" className="atextarea" rows={2} defaultValue={milestone.description} maxLength={1000} />
                              </div>
                              <div className="afield">
                                <label className="alabel" htmlFor={`em-due-${milestone.id}`}>Due date</label>
                                <input id={`em-due-${milestone.id}`} name="dueDate" className="ainput" type="date" defaultValue={milestone.due_date} />
                              </div>
                              <div className="afield">
                                <label className="alabel" htmlFor={`em-status-${milestone.id}`}>Status</label>
                                <select id={`em-status-${milestone.id}`} name="status" className="aselect" defaultValue={milestone.status}>
                                  {MILESTONE_STATUSES.map((status) => (
                                    <option key={status} value={status}>{MILESTONE_STATUS_LABELS[status]}</option>
                                  ))}
                                </select>
                              </div>
                            </div>
                            <div className="acheck-row">
                              <label className="acheck">
                                <input type="checkbox" name="clientVisible" defaultChecked={Boolean(milestone.client_visible)} />
                                <span>Show this milestone on the client tracker</span>
                              </label>
                            </div>
                          </ActionForm>
                          <div className="adanger-zone">
                            <ConfirmForm
                              action={deleteMilestoneAction}
                              fields={{ milestoneId: milestone.id }}
                              label="Delete milestone"
                              confirmText={`Delete milestone "${milestone.title}"? This cannot be undone.`}
                            />
                          </div>
                        </details>
                      </li>
                    );
                  })}
                </ul>
              )}

              <details className="acollapse">
                <summary>
                  <Plus size={15} aria-hidden="true" /> Add a milestone
                </summary>
                <ActionForm
                  action={addMilestoneAction}
                  submitLabel="Add milestone"
                  pendingLabel="Adding…"
                  className="admin-form admin-form--compact"
                  buttonClassName="abtn abtn--primary"
                  resetOnSuccess
                >
                  <input type="hidden" name="projectId" value={project.id} />
                  <div className="aform-grid">
                    <div className="afield afield--full">
                      <label className="alabel" htmlFor="am-title">Milestone title *</label>
                      <input id="am-title" name="title" className="ainput" type="text" required maxLength={160} placeholder="e.g. Revised introduction & literature review" />
                    </div>
                    <div className="afield afield--full">
                      <label className="alabel" htmlFor="am-desc">Description <span className="aoptional">Optional</span></label>
                      <textarea id="am-desc" name="description" className="atextarea" rows={2} maxLength={1000} placeholder="What gets done and what the client should review." />
                    </div>
                    <div className="afield">
                      <label className="alabel" htmlFor="am-due">Due date <span className="aoptional">Optional</span></label>
                      <input id="am-due" name="dueDate" className="ainput" type="date" />
                    </div>
                    <div className="afield">
                      <label className="alabel" htmlFor="am-status">Status</label>
                      <select id="am-status" name="status" className="aselect" defaultValue="pending">
                        {MILESTONE_STATUSES.map((status) => (
                          <option key={status} value={status}>{MILESTONE_STATUS_LABELS[status]}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="acheck-row">
                    <label className="acheck">
                      <input type="checkbox" name="clientVisible" defaultChecked />
                      <span>Show this milestone on the client tracker</span>
                    </label>
                  </div>
                </ActionForm>
              </details>
            </div>
          </section>

          {/* Client updates */}
          <section className="acard">
            <div className="acard-head">
              <div>
                <h2><MessageSquare size={17} aria-hidden="true" /> Client updates</h2>
                <p>Post progress notes to the private tracker and optionally email the client.</p>
              </div>
              <span className="admin-count-chip">{messages.length} posted</span>
            </div>
            <div className="acard-body">
              <ActionForm
                action={addMessageAction}
                submitLabel="Post update"
                pendingLabel="Posting…"
                className="admin-form admin-form--compact"
                buttonClassName="abtn abtn--primary"
                resetOnSuccess
              >
                <input type="hidden" name="projectId" value={project.id} />
                <div className="afield">
                  <label className="alabel" htmlFor="pm-body">New update</label>
                  <textarea
                    id="pm-body"
                    name="body"
                    className="atextarea"
                    rows={3}
                    required
                    maxLength={3000}
                    placeholder="e.g. We have finished the literature synthesis and shared Version 2 on your tracker. Please review Section 3 before Friday."
                  />
                </div>
                <div className="acheck-row">
                  <label className="acheck">
                    <input type="checkbox" name="emailClient" defaultChecked />
                    <span>Email this update to {project.client_email}</span>
                  </label>
                </div>
              </ActionForm>

              {messages.length === 0 ? (
                <p className="amuted amuted--spaced">No updates posted yet.</p>
              ) : (
                <ul className="amessage-list">
                  {messages.map((message) => (
                    <li key={message.id} className="amessage-item">
                      <span className="amessage-avatar" aria-hidden="true">RN</span>
                      <div className="amessage-copy">
                        <div className="amessage-meta">
                          <strong>{message.created_by}</strong>
                          <span>{formatDateTime(message.created_at)}</span>
                          {message.email_client ? (
                            <span className="admin-tag admin-tag--teal">Emailed</span>
                          ) : (
                            <span className="admin-tag admin-tag--muted">Tracker only</span>
                          )}
                        </div>
                        <p>{message.body}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          {/* Notes */}
          <section className="acard">
            <div className="acard-head">
              <div>
                <h2>Internal notes</h2>
                <p>Only visible to the ResearchNest team.</p>
              </div>
            </div>
            <div className="acard-body">
              {notes.length === 0 ? (
                <p className="amuted">No notes yet.</p>
              ) : (
                <ul className="anote-list">
                  {notes.map((note) => (
                    <li key={note.id} className="anote-item">
                      <p>{note.body}</p>
                      <small>{note.author} · {formatDateTime(note.created_at)}</small>
                    </li>
                  ))}
                </ul>
              )}
              <ActionForm
                action={addNoteAction}
                submitLabel="Add note"
                pendingLabel="Saving…"
                className="admin-form admin-form--compact"
                buttonClassName="abtn abtn--secondary abtn--sm"
                resetOnSuccess
              >
                <input type="hidden" name="projectId" value={project.id} />
                <div className="afield">
                  <label className="alabel" htmlFor="pn-body">New note</label>
                  <textarea id="pn-body" name="body" className="atextarea" rows={3} required maxLength={3000} placeholder="Private team note about this project." />
                </div>
              </ActionForm>
            </div>
          </section>
        </div>

        <aside className="adetail-aside">
          <section className="acard">
            <div className="acard-head">
              <div>
                <h2>Client tracker link</h2>
                <p>Private progress page for {greetingName(project.client_name)}.</p>
              </div>
            </div>
            <div className="acard-body">
              <div className="tracker-link-box">
                <code>/track/{truncate(project.tracking_token, 18)}</code>
                <div className="tracker-link-actions">
                  <CopyButton value={trackerUrl} label="Copy full link" className="abtn abtn--primary abtn--sm" />
                  <Link href={`/track/${project.tracking_token}`} target="_blank" className="abtn abtn--secondary abtn--sm">
                    Preview <ExternalLink size={13} aria-hidden="true" />
                  </Link>
                </div>
              </div>
              <p className="ahelper">
                The tracker shows client-visible milestones, manuscript progress, shared file versions, and posted updates.
                Anyone with this link can view it, so share it only with your client.
              </p>
              <dl className="kv-list">
                <div><dt>Start date</dt><dd>{project.start_date ? formatDate(project.start_date) : "Not set"}</dd></div>
                <div>
                  <dt>Target completion</dt>
                  <dd>
                    {project.due_date ? (
                      <span className={daysFromToday(project.due_date) < 0 && project.status !== "delivered" ? "is-overdue" : ""}>
                        {formatDate(project.due_date)} · {formatDueDate(project.due_date)}
                      </span>
                    ) : (
                      "Not set"
                    )}
                  </dd>
                </div>
                <div><dt>Created</dt><dd>{formatDateTime(project.created_at)}</dd></div>
                <div><dt>Last updated</dt><dd>{formatDateTime(project.updated_at)}</dd></div>
              </dl>
            </div>
          </section>

          <section className="acard">
            <div className="acard-head">
              <div>
                <h2><Mail size={17} aria-hidden="true" /> Emails for this project</h2>
                <p>Welcome notes, updates, and file alerts.</p>
              </div>
            </div>
            <div className="acard-body">
              {emails.length === 0 ? (
                <p className="amuted">No emails recorded for this project yet.</p>
              ) : (
                <ul className="aemail-list">
                  {emails.slice(0, 8).map((email) => (
                    <li key={email.id}>
                      <Link href={`/admin/outbox/${email.id}`} className="aemail-row">
                        <div>
                          <strong>{truncate(email.subject, 56)}</strong>
                          <small>{EMAIL_KIND_LABELS[email.kind] ?? email.kind} · to {email.to_email}</small>
                        </div>
                        <div className="aemail-meta">
                          <StatusBadge
                            label={EMAIL_STATUS_LABELS[email.status] ?? email.status}
                            tone={EMAIL_STATUS_TONES[email.status] ?? "neutral"}
                            dot={false}
                          />
                          <small>{formatDateTime(email.created_at)}</small>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              {emails.length > 0 ? (
                <Link href="/admin/outbox" className="atext-link aemail-more">
                  Open outbox <ArrowRight size={13} aria-hidden="true" />
                </Link>
              ) : null}
            </div>
          </section>

          <div className="aside-tip">
            <Trash2 size={16} aria-hidden="true" />
            <p>
              Deleting a milestone removes it from the tracker immediately. Uploaded files are managed from each manuscript
              page.
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
