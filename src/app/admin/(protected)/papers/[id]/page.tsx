import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  Download,
  ExternalLink,
  FileText,
  FolderKanban,
  Mail,
  Paperclip,
  PenLine,
  ShieldCheck,
} from "lucide-react";
import { ActionForm } from "@/components/admin/ActionForm";
import { ConfirmForm } from "@/components/admin/ConfirmForm";
import { VersionUploadForm } from "@/components/admin/VersionUploadForm";
import {
  EMAIL_STATUS_LABELS,
  EMAIL_STATUS_TONES,
  PAPER_STATUS_TONES,
  PROJECT_STATUS_TONES,
  StatusBadge,
} from "@/components/ui/StatusBadge";
import {
  addNoteAction,
  deletePaperVersionAction,
  updatePaperAction,
  updatePaperStageAction,
} from "@/app/admin/actions";
import {
  PAPER_STAGES,
  PAPER_STAGE_LABELS,
  PAPER_STATUSES,
  PAPER_STATUS_LABELS,
  PAPER_TYPES,
  PAPER_TYPE_LABELS,
  daysFromToday,
  formatBytes,
  formatDate,
  formatDateTime,
  formatDueDate,
  paperStageLabel,
  paperStatusLabel,
  paperTypeLabel,
  percent,
  projectStatusLabel,
  stageIndex,
  truncate,
} from "@/lib/format";
import {
  getPaperNotes,
  getPaperVersions,
  getPaperWithProject,
  getProjectEmails,
  getProjectProgress,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

const EMAIL_KIND_LABELS: Record<string, string> = {
  paper_version: "File shared",
  stage_update: "Stage update",
  project_welcome: "Project welcome",
  project_update: "Client update",
};

export default async function AdminPaperDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const paperId = Number(id);
  if (!Number.isFinite(paperId)) notFound();

  const record = getPaperWithProject(paperId);
  if (!record) notFound();
  const { paper, project } = record;

  const versions = getPaperVersions(paperId);
  const notes = getPaperNotes(paperId);
  const projectEmails = getProjectEmails(project.id).filter(
    (email) => email.kind === "paper_version" || email.kind === "stage_update",
  );
  const projectProgress = getProjectProgress(project.id);
  const step = stageIndex(paper.stage);
  const missing = PAPER_STAGES.length - (step + 1);
  const paperPercent = paper.status === "completed" ? 100 : percent(step + 1, PAPER_STAGES.length);
  const overdue = Boolean(paper.due_date) && daysFromToday(paper.due_date) < 0 && paper.status !== "completed";
  const suggestedLabel = `Version ${versions.length + 1}`;
  const latestFailedEmail = projectEmails.find((email) => email.status === "failed");

  return (
    <>
      <div className="admin-page-head">
        <div>
          <p className="admin-crumb">
            <Link href="/admin/papers">Manuscripts</Link> / {truncate(paper.title, 42)}
          </p>
          <h1>{paper.title}</h1>
          <p className="admin-page-sub admin-page-sub--meta">
            <StatusBadge label={paperStatusLabel(paper.status)} tone={PAPER_STATUS_TONES[paper.status] ?? "neutral"} />
            <span><FileText size={14} aria-hidden="true" /> {paperTypeLabel(paper.paper_type)}</span>
            <span><FolderKanban size={14} aria-hidden="true" /> {project.code} · {project.client_name}</span>
            <span>{paper.target_outlet || "Target outlet not set"}</span>
          </p>
        </div>
        <div className="admin-head-actions">
          <Link href={`/admin/projects/${project.id}`} className="abtn abtn--ghost">
            <ArrowLeft size={15} aria-hidden="true" /> Project workspace
          </Link>
          <Link href={`/track/${project.tracking_token}`} target="_blank" className="abtn abtn--secondary">
            Open client tracker <ExternalLink size={14} aria-hidden="true" />
          </Link>
        </div>
      </div>

      {latestFailedEmail ? (
        <div className="admin-banner admin-banner--warn">
          <AlertTriangle size={18} aria-hidden="true" />
          <div>
            <strong>An email about this manuscript could not be delivered.</strong>
            <p>
              See the <Link href={`/admin/outbox/${latestFailedEmail.id}`}>Outbox entry</Link> for details. The manuscript
              data and tracker updates are safe.
            </p>
          </div>
        </div>
      ) : null}

      <div className="adetail-grid">
        <div className="adetail-main">
          {/* Progress */}
          <section className="acard">
            <div className="acard-head">
              <div>
                <h2>Manuscript progress</h2>
                <p>Move the paper through its stages. The client tracker reflects the current stage immediately.</p>
              </div>
              <span className="admin-count-chip">{paperPercent}% through workflow</span>
            </div>
            <div className="acard-body">
              <ol className="astepper" aria-label="Manuscript stages">
                {PAPER_STAGES.map((stage, index) => {
                  const isDone = index < step || (index === step && paper.status === "completed");
                  const isCurrent = index === step && paper.status !== "completed";
                  return (
                    <li
                      key={stage}
                      className={`astep ${isDone ? "is-done" : ""} ${isCurrent ? "is-current" : ""}`}
                      aria-current={isCurrent ? "step" : undefined}
                    >
                      <span className="astep-dot">{isDone ? <Check size={11} strokeWidth={3} aria-hidden="true" /> : index + 1}</span>
                      <span className="astep-label">{paperStageLabel(stage)}</span>
                    </li>
                  );
                })}
              </ol>

              <ActionForm
                action={updatePaperStageAction}
                submitLabel="Save progress"
                pendingLabel="Saving…"
                className="admin-form admin-form--compact"
                buttonClassName="abtn abtn--primary"
              >
                <input type="hidden" name="paperId" value={paper.id} />
                <div className="aform-grid">
                  <div className="afield">
                    <label className="alabel" htmlFor="ps-stage">Current stage *</label>
                    <select id="ps-stage" name="stage" className="aselect" defaultValue={paper.stage}>
                      {PAPER_STAGES.map((stage) => (
                        <option key={stage} value={stage}>{PAPER_STAGE_LABELS[stage]}</option>
                      ))}
                    </select>
                  </div>
                  <div className="afield">
                    <label className="alabel" htmlFor="ps-status">Status *</label>
                    <select id="ps-status" name="status" className="aselect" defaultValue={paper.status}>
                      {PAPER_STATUSES.map((status) => (
                        <option key={status} value={status}>{PAPER_STATUS_LABELS[status]}</option>
                      ))}
                    </select>
                  </div>
                  <div className="afield">
                    <label className="alabel" htmlFor="ps-wordCount">Word count</label>
                    <input
                      id="ps-wordCount"
                      name="wordCount"
                      className="ainput"
                      type="number"
                      min={0}
                      defaultValue={paper.word_count}
                    />
                  </div>
                  <div className="afield">
                    <label className="alabel" htmlFor="ps-dueDate">Target date</label>
                    <input id="ps-dueDate" name="dueDate" className="ainput" type="date" defaultValue={paper.due_date} />
                  </div>
                </div>
                <div className="acheck-row">
                  <label className="acheck">
                    <input type="checkbox" name="notify" />
                    <span>Email the client about this progress update (or prepare it in the Outbox)</span>
                  </label>
                </div>
              </ActionForm>
              <p className="ahelper">
                {paper.status === "completed"
                  ? "This manuscript is marked completed — the tracker shows it as finished."
                  : `Next up: ${paperStageLabel(PAPER_STAGES[Math.min(step + 1, PAPER_STAGES.length - 1)])}. ${missing > 0 ? `${missing} ${missing === 1 ? "stage remains" : "stages remain"} in the workflow.` : ""}`}
              </p>
            </div>
          </section>

          {/* Versions */}
          <section className="acard">
            <div className="acard-head">
              <div>
                <h2><Paperclip size={17} aria-hidden="true" /> Versions &amp; files</h2>
                <p>
                  Files shared on the client tracker are downloadable through the private link. Internal files stay
                  admin-only.
                </p>
              </div>
              <span className="admin-count-chip">
                {versions.length} {versions.length === 1 ? "version" : "versions"} ·{" "}
                {versions.filter((v) => v.client_visible).length} shared
              </span>
            </div>
            <div className="acard-body">
              <div className="upload-panel">
                <p className="aform-section-title"><span>+</span> Upload a new version</p>
                <VersionUploadForm paperId={paper.id} suggestedLabel={suggestedLabel} />
              </div>

              {versions.length === 0 ? (
                <p className="amuted amuted--spaced">No files uploaded yet. Upload the first draft or version above.</p>
              ) : (
                <ul className="aversion-list">
                  {versions.map((version) => (
                    <li key={version.id} className="aversion-item">
                      <span className="aversion-icon"><FileText size={19} aria-hidden="true" /></span>
                      <div className="aversion-copy">
                        <div className="aversion-title-row">
                          <strong>{version.label}</strong>
                          {version.client_visible ? (
                            <span className="admin-tag admin-tag--teal">Shared with client</span>
                          ) : (
                            <span className="admin-tag admin-tag--muted">Internal only</span>
                          )}
                        </div>
                        <small>
                          {version.original_name} · {formatBytes(version.size)} · uploaded {formatDateTime(version.created_at)} by {version.created_by}
                        </small>
                        {version.notes ? <p>{version.notes}</p> : null}
                        <div className="aversion-actions">
                          <a
                            href={`/api/files/${version.file_id}`}
                            target="_blank"
                            rel="noreferrer"
                            className="abtn abtn--secondary abtn--sm"
                          >
                            <Download size={13} aria-hidden="true" /> Download
                          </a>
                          {version.client_visible ? (
                            <Link
                              href={`/track/${project.tracking_token}`}
                              target="_blank"
                              className="abtn abtn--ghost abtn--sm"
                            >
                              <ExternalLink size={13} aria-hidden="true" /> View on tracker
                            </Link>
                          ) : null}
                          <ConfirmForm
                            action={deletePaperVersionAction}
                            fields={{ versionId: version.id }}
                            label="Delete"
                            confirmText={`Delete "${version.label}" (${version.original_name})? This permanently removes the file${version.client_visible ? " from the client tracker" : ""}.`}
                          />
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          {/* Edit details */}
          <section className="acard">
            <div className="acard-head">
              <div>
                <h2><PenLine size={17} aria-hidden="true" /> Manuscript details</h2>
                <p>Reference information, target outlet, and internal working notes.</p>
              </div>
            </div>
            <div className="acard-body">
              <ActionForm
                action={updatePaperAction}
                submitLabel="Save manuscript details"
                pendingLabel="Saving…"
                className="admin-form admin-form--compact"
                buttonClassName="abtn abtn--primary"
              >
                <input type="hidden" name="paperId" value={paper.id} />
                <div className="aform-grid">
                  <div className="afield afield--full">
                    <label className="alabel" htmlFor="pd-title">Manuscript title *</label>
                    <input id="pd-title" name="title" className="ainput" type="text" required defaultValue={paper.title} maxLength={240} />
                  </div>
                  <div className="afield">
                    <label className="alabel" htmlFor="pd-type">Manuscript type *</label>
                    <select id="pd-type" name="paperType" className="aselect" defaultValue={paper.paper_type}>
                      {PAPER_TYPES.map((type) => (
                        <option key={type} value={type}>{PAPER_TYPE_LABELS[type]}</option>
                      ))}
                    </select>
                  </div>
                  <div className="afield">
                    <label className="alabel" htmlFor="pd-outlet">Target journal / publisher / conference</label>
                    <input id="pd-outlet" name="targetOutlet" className="ainput" type="text" defaultValue={paper.target_outlet} maxLength={220} />
                  </div>
                  <div className="afield">
                    <label className="alabel" htmlFor="pd-stage">Stage *</label>
                    <select id="pd-stage" name="stage" className="aselect" defaultValue={paper.stage}>
                      {PAPER_STAGES.map((stage) => (
                        <option key={stage} value={stage}>{PAPER_STAGE_LABELS[stage]}</option>
                      ))}
                    </select>
                  </div>
                  <div className="afield">
                    <label className="alabel" htmlFor="pd-status">Status *</label>
                    <select id="pd-status" name="status" className="aselect" defaultValue={paper.status}>
                      {PAPER_STATUSES.map((status) => (
                        <option key={status} value={status}>{PAPER_STATUS_LABELS[status]}</option>
                      ))}
                    </select>
                  </div>
                  <div className="afield">
                    <label className="alabel" htmlFor="pd-wordCount">Word count</label>
                    <input id="pd-wordCount" name="wordCount" className="ainput" type="number" min={0} defaultValue={paper.word_count} />
                  </div>
                  <div className="afield">
                    <label className="alabel" htmlFor="pd-dueDate">Target date</label>
                    <input id="pd-dueDate" name="dueDate" className="ainput" type="date" defaultValue={paper.due_date} />
                  </div>
                  <div className="afield afield--full">
                    <label className="alabel" htmlFor="pd-notes">Internal working notes <span className="aoptional">Not shown to the client</span></label>
                    <textarea id="pd-notes" name="notes" className="atextarea" rows={4} defaultValue={paper.notes} maxLength={6000} />
                  </div>
                </div>
              </ActionForm>
            </div>
          </section>

          {/* Notes */}
          <section className="acard">
            <div className="acard-head">
              <div>
                <h2>Manuscript notes</h2>
                <p>Private team notes about this manuscript.</p>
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
                <input type="hidden" name="paperId" value={paper.id} />
                <div className="afield">
                  <label className="alabel" htmlFor="paper-note">New note</label>
                  <textarea
                    id="paper-note"
                    name="body"
                    className="atextarea"
                    rows={3}
                    required
                    maxLength={3000}
                    placeholder="e.g. Check reference style against the journal's author guidelines."
                  />
                </div>
              </ActionForm>
            </div>
          </section>
        </div>

        <aside className="adetail-aside">
          <section className="acard">
            <div className="acard-head">
              <div>
                <h2><FolderKanban size={17} aria-hidden="true" /> Project</h2>
                <p>{project.code}</p>
              </div>
              <StatusBadge
                label={projectStatusLabel(project.status)}
                tone={PROJECT_STATUS_TONES[project.status] ?? "neutral"}
              />
            </div>
            <div className="acard-body">
              <Link href={`/admin/projects/${project.id}`} className="aproject-link-card">
                <strong>{project.title}</strong>
                <span>{project.client_name} · {project.client_email}</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <dl className="kv-list">
                <div>
                  <dt>Project milestones</dt>
                  <dd>{projectProgress.completed}/{projectProgress.total} complete</dd>
                </div>
                <div>
                  <dt>Project target date</dt>
                  <dd>{project.due_date ? formatDueDate(project.due_date) : "Not set"}</dd>
                </div>
                <div>
                  <dt>Manuscript target date</dt>
                  <dd className={overdue ? "is-overdue" : ""}>
                    {paper.due_date ? `${formatDate(paper.due_date)} · ${formatDueDate(paper.due_date)}` : "Not set"}
                  </dd>
                </div>
                <div><dt>Created</dt><dd>{formatDateTime(paper.created_at)}</dd></div>
                <div><dt>Last updated</dt><dd>{formatDateTime(paper.updated_at)}</dd></div>
              </dl>
            </div>
          </section>

          <section className="acard">
            <div className="acard-head">
              <div>
                <h2><Mail size={17} aria-hidden="true" /> Related emails</h2>
                <p>Stage updates and shared files.</p>
              </div>
            </div>
            <div className="acard-body">
              {projectEmails.length === 0 ? (
                <p className="amuted">No client emails have been sent about this manuscript yet.</p>
              ) : (
                <ul className="aemail-list">
                  {projectEmails.slice(0, 6).map((email) => (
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
            </div>
          </section>

          <div className="aside-tip aside-tip--soft">
            <ShieldCheck size={17} aria-hidden="true" />
            <p>
              Use <strong>Share on client tracker</strong> only for files the client should see. Internal drafts remain
              visible to your team only.
            </p>
          </div>

          <div className="aside-tip">
            <CalendarDays size={17} aria-hidden="true" />
            <p>
              Client-visible files are served through secure links that only work with this project&apos;s tracker token.
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
