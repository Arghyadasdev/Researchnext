import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  FolderKanban,
  Mail,
  MessageSquare,
  Paperclip,
  Sparkles,
  User,
  Wallet,
} from "lucide-react";
import { ActionForm } from "@/components/admin/ActionForm";
import {
  EMAIL_STATUS_LABELS,
  EMAIL_STATUS_TONES,
  ENQUIRY_STATUS_TONES,
  StatusBadge,
} from "@/components/ui/StatusBadge";
import { addNoteAction, convertEnquiryAction, updateEnquiryStatusAction } from "@/app/admin/actions";
import { getFileRow } from "@/lib/uploads";
import {
  BUDGET_OPTIONS,
  ENQUIRY_STATUSES,
  ENQUIRY_STATUS_LABELS,
  PROJECT_STATUSES,
  PROJECT_STATUS_LABELS,
  SERVICE_KEYS,
  SERVICE_LABELS,
  enquiryStageLabel,
  formatBytes,
  formatDate,
  formatDateTime,
  serviceLabel,
  toDateInput,
  truncate,
} from "@/lib/format";
import { getEnquiry, getEnquiryEmails, getEnquiryNoteList, getProjectForEnquiry } from "@/lib/queries";

export const dynamic = "force-dynamic";

const EMAIL_KIND_LABELS: Record<string, string> = {
  enquiry_admin: "Team notification",
  enquiry_ack: "Client acknowledgement",
  project_welcome: "Project welcome",
  project_update: "Client update",
  paper_version: "File shared",
  stage_update: "Stage update",
  general: "General",
};

export default async function AdminEnquiryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const enquiryId = Number(id);
  if (!Number.isFinite(enquiryId)) notFound();

  const enquiry = getEnquiry(enquiryId);
  if (!enquiry) notFound();

  const notes = getEnquiryNoteList(enquiryId);
  const emails = getEnquiryEmails(enquiryId);
  const project = getProjectForEnquiry(enquiryId);
  const attachment = enquiry.file_id ? getFileRow(enquiry.file_id) : undefined;
  const isConverted = enquiry.status === "converted";
  const statusOptions = isConverted ? ENQUIRY_STATUSES : ENQUIRY_STATUSES.filter((s) => s !== "converted");
  const convertTags: Record<string, string> = {
    journal: "journal",
    book: "book",
    conference: "conference",
    other: "other",
  };

  return (
    <>
      <div className="admin-page-head">
        <div>
          <p className="admin-crumb">
            <Link href="/admin/enquiries">Enquiries</Link> / {enquiry.reference}
          </p>
          <h1>{enquiry.full_name}</h1>
          <p className="admin-page-sub">{truncate(enquiry.topic, 120)}</p>
        </div>
        <div className="admin-head-actions">
          <Link href="/admin/enquiries" className="abtn abtn--ghost">
            <ArrowLeft size={15} aria-hidden="true" /> All enquiries
          </Link>
          {project ? (
            <Link href={`/admin/projects/${project.id}`} className="abtn abtn--primary">
              <FolderKanban size={15} aria-hidden="true" /> Open project
            </Link>
          ) : (
            <a href="#convert" className="abtn abtn--primary">
              <Sparkles size={15} aria-hidden="true" /> Convert to project
            </a>
          )}
        </div>
      </div>

      <div className="adetail-grid">
        <div className="adetail-main">
          <section className="acard">
            <div className="acard-head">
              <div>
                <h2>Research brief</h2>
                <p>Submitted {formatDateTime(enquiry.created_at)}</p>
              </div>
              <StatusBadge
                label={ENQUIRY_STATUS_LABELS[enquiry.status as keyof typeof ENQUIRY_STATUS_LABELS] ?? enquiry.status}
                tone={ENQUIRY_STATUS_TONES[enquiry.status] ?? "neutral"}
              />
            </div>
            <div className="acard-body">
              <div className="ainfo-grid">
                <div className="ainfo">
                  <span><User size={13} aria-hidden="true" /> Enquirer</span>
                  <strong>{enquiry.full_name}</strong>
                </div>
                <div className="ainfo">
                  <span><Mail size={13} aria-hidden="true" /> Email</span>
                  <strong>
                    <a href={`mailto:${enquiry.email}`}>{enquiry.email}</a>
                  </strong>
                </div>
                <div className="ainfo">
                  <span>Institution / organisation</span>
                  <strong>{enquiry.institution || "Not provided"}</strong>
                </div>
                <div className="ainfo">
                  <span>Research discipline</span>
                  <strong>{enquiry.discipline}</strong>
                </div>
                <div className="ainfo">
                  <span>Support needed</span>
                  <strong>{serviceLabel(enquiry.service)}</strong>
                </div>
                <div className="ainfo">
                  <span>Current stage</span>
                  <strong>{enquiryStageLabel(enquiry.stage)}</strong>
                </div>
                <div className="ainfo">
                  <span><CalendarDays size={13} aria-hidden="true" /> Target publication</span>
                  <strong>{enquiry.target_outlet || "Still exploring"}</strong>
                </div>
                <div className="ainfo">
                  <span><Clock size={13} aria-hidden="true" /> Expected deadline</span>
                  <strong>{enquiry.deadline ? formatDate(enquiry.deadline) : "Flexible / not specified"}</strong>
                </div>
                <div className="ainfo">
                  <span><Wallet size={13} aria-hidden="true" /> Budget indication</span>
                  <strong>{enquiry.budget || "Not sure yet"}</strong>
                </div>
                <div className="ainfo">
                  <span>Consent recorded</span>
                  <strong>{enquiry.consent ? "Yes — privacy notice accepted" : "Not recorded"}</strong>
                </div>
                <div className="ainfo ainfo--full">
                  <span>Research topic / working title</span>
                  <strong>{enquiry.topic}</strong>
                </div>
              </div>

              <div className="abrief">
                <p className="abrief-label">Project description</p>
                <p className="abrief-text">{enquiry.description}</p>
              </div>

              {attachment ? (
                <div className="attachment-row">
                  <span className="attachment-icon"><Paperclip size={17} aria-hidden="true" /></span>
                  <div>
                    <strong>{attachment.original_name}</strong>
                    <small>{formatBytes(attachment.size)} · uploaded with enquiry</small>
                  </div>
                  <a href={`/api/files/${attachment.id}`} className="abtn abtn--secondary abtn--sm" target="_blank" rel="noreferrer">
                    <Download size={14} aria-hidden="true" /> Download
                  </a>
                </div>
              ) : (
                <p className="ano-file">No file was attached to this enquiry.</p>
              )}
            </div>
          </section>

          {project ? (
            <section className="acard acard--highlight" id="convert">
              <div className="acard-body convert-done">
                <span className="convert-done-icon"><CheckCircle2 size={24} aria-hidden="true" /></span>
                <div>
                  <p className="eyebrow">Converted</p>
                  <h2>This enquiry is now a managed project.</h2>
                  <p>
                    Project <strong>{project.code}</strong> — {project.title} was created with a manuscript workspace,
                    starter milestones, and a private client tracker.
                  </p>
                </div>
                <Link href={`/admin/projects/${project.id}`} className="abtn abtn--primary">
                  Open project workspace <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </section>
          ) : (
            <section className="acard" id="convert">
              <div className="acard-head">
                <div>
                  <h2><Sparkles size={17} aria-hidden="true" /> Convert to a managed project</h2>
                  <p>Review the scope below, then create the project workspace, manuscript, starter milestones, and tracker link in one step.</p>
                </div>
              </div>
              <div className="acard-body">
                <ActionForm
                  action={convertEnquiryAction}
                  submitLabel="Convert to project & create workspace"
                  pendingLabel="Creating workspace…"
                  className="admin-form"
                  buttonClassName="abtn abtn--primary"
                  footerClassName="action-form-foot--split"
                >
                  <input type="hidden" name="enquiryId" value={enquiry.id} />
                  <div className="aform-grid">
                    <div className="afield afield--full">
                      <label className="alabel" htmlFor="convert-title">Project title</label>
                      <input id="convert-title" name="title" className="ainput" type="text" required defaultValue={enquiry.topic} maxLength={200} />
                    </div>
                    <div className="afield">
                      <label className="alabel" htmlFor="convert-clientName">Client name</label>
                      <input id="convert-clientName" name="clientName" className="ainput" type="text" required defaultValue={enquiry.full_name} maxLength={120} />
                    </div>
                    <div className="afield">
                      <label className="alabel" htmlFor="convert-clientEmail">Client email</label>
                      <input id="convert-clientEmail" name="clientEmail" className="ainput" type="email" required defaultValue={enquiry.email} maxLength={200} />
                    </div>
                    <div className="afield">
                      <label className="alabel" htmlFor="convert-institution">Institution</label>
                      <input id="convert-institution" name="institution" className="ainput" type="text" defaultValue={enquiry.institution} maxLength={160} />
                    </div>
                    <div className="afield">
                      <label className="alabel" htmlFor="convert-discipline">Discipline</label>
                      <input id="convert-discipline" name="discipline" className="ainput" type="text" defaultValue={enquiry.discipline} maxLength={120} />
                    </div>
                    <div className="afield">
                      <label className="alabel" htmlFor="convert-service">Service</label>
                      <select id="convert-service" name="service" className="aselect" defaultValue={convertTags[enquiry.service] ?? "journal"}>
                        {SERVICE_KEYS.map((key) => (
                          <option key={key} value={key}>{SERVICE_LABELS[key]}</option>
                        ))}
                      </select>
                    </div>
                    <div className="afield">
                      <label className="alabel" htmlFor="convert-status">Project status</label>
                      <select id="convert-status" name="status" className="aselect" defaultValue="discovery">
                        {PROJECT_STATUSES.map((key) => (
                          <option key={key} value={key}>{PROJECT_STATUS_LABELS[key]}</option>
                        ))}
                      </select>
                    </div>
                    <div className="afield">
                      <label className="alabel" htmlFor="convert-budget">Budget / fee note</label>
                      <select id="convert-budget" name="budget" className="aselect" defaultValue={enquiry.budget || BUDGET_OPTIONS[0]}>
                        {Array.from(new Set([enquiry.budget, ...BUDGET_OPTIONS].filter(Boolean))).map((option) => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </select>
                    </div>
                    <div className="afield">
                      <label className="alabel" htmlFor="convert-startDate">Start date</label>
                      <input id="convert-startDate" name="startDate" className="ainput" type="date" defaultValue={toDateInput(new Date())} />
                    </div>
                    <div className="afield">
                      <label className="alabel" htmlFor="convert-dueDate">Target completion</label>
                      <input id="convert-dueDate" name="dueDate" className="ainput" type="date" defaultValue={enquiry.deadline || ""} />
                    </div>
                    <div className="afield afield--full">
                      <label className="alabel" htmlFor="convert-summary">Project summary <span className="aoptional">Optional</span></label>
                      <textarea id="convert-summary" name="summary" className="atextarea" rows={3} defaultValue={enquiry.description} maxLength={4000} />
                    </div>
                  </div>
                  <div className="acheck-row">
                    <label className="acheck">
                      <input type="checkbox" name="sendWelcome" defaultChecked />
                      <span>Email the client their project tracker link (or prepare it in the Outbox)</span>
                    </label>
                  </div>
                </ActionForm>
                <p className="ahelper">
                  Converting creates a project code, the manuscript record at the matching stage, four starter milestones
                  across the timeline, and a unique private tracker link.
                </p>
              </div>
            </section>
          )}

          <section className="acard">
            <div className="acard-head">
              <div>
                <h2><MessageSquare size={17} aria-hidden="true" /> Internal notes</h2>
                <p>Only visible to the ResearchNest team.</p>
              </div>
            </div>
            <div className="acard-body">
              {notes.length === 0 ? (
                <p className="amuted">No notes yet. Record call outcomes, scope thoughts, or next steps here.</p>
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
                <input type="hidden" name="enquiryId" value={enquiry.id} />
                <div className="afield">
                  <label className="alabel" htmlFor="enquiry-note">New note</label>
                  <textarea id="enquiry-note" name="body" className="atextarea" rows={3} required placeholder="e.g. Called the researcher; waiting on the target journal shortlist." maxLength={3000} />
                </div>
              </ActionForm>
            </div>
          </section>
        </div>

        <aside className="adetail-aside">
          <section className="acard">
            <div className="acard-head">
              <div>
                <h2>Pipeline status</h2>
                <p>Where this enquiry stands.</p>
              </div>
            </div>
            <div className="acard-body">
              {isConverted ? (
                <p className="amuted">Converted enquiries keep their status. Update the project workspace instead.</p>
              ) : (
                <ActionForm
                  action={updateEnquiryStatusAction}
                  submitLabel="Update status"
                  pendingLabel="Updating…"
                  className="admin-form admin-form--compact"
                  buttonClassName="abtn abtn--secondary abtn--sm"
                >
                  <input type="hidden" name="enquiryId" value={enquiry.id} />
                  <div className="afield">
                    <label className="alabel" htmlFor="enquiry-status">Status</label>
                    <select
                      id="enquiry-status"
                      name="status"
                      className="aselect"
                      defaultValue={enquiry.status === "converted" ? "contacted" : enquiry.status}
                    >
                      {statusOptions.map((status) => (
                        <option key={status} value={status}>{ENQUIRY_STATUS_LABELS[status]}</option>
                      ))}
                    </select>
                  </div>
                </ActionForm>
              )}
              <dl className="kv-list">
                <div><dt>Reference</dt><dd>{enquiry.reference}</dd></div>
                <div><dt>Received</dt><dd>{formatDateTime(enquiry.created_at)}</dd></div>
                <div><dt>Last updated</dt><dd>{formatDateTime(enquiry.updated_at)}</dd></div>
                <div><dt>Source</dt><dd>{enquiry.source === "website" ? "Website contact form" : enquiry.source}</dd></div>
              </dl>
            </div>
          </section>

          <section className="acard">
            <div className="acard-head">
              <div>
                <h2><Mail size={17} aria-hidden="true" /> Emails for this enquiry</h2>
                <p>Notifications and acknowledgements.</p>
              </div>
            </div>
            <div className="acard-body">
              {emails.length === 0 ? (
                <p className="amuted">No emails recorded for this enquiry.</p>
              ) : (
                <ul className="aemail-list">
                  {emails.map((email) => (
                    <li key={email.id}>
                      <Link href={`/admin/outbox/${email.id}`} className="aemail-row">
                        <div>
                          <strong>{truncate(email.subject, 64)}</strong>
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

          <div className="aside-tip">
            <FileText size={17} aria-hidden="true" />
            <p>
              Tip: mark an enquiry <strong>reviewing</strong> while assessing it, <strong>contacted</strong> once you have
              replied, and convert it when the scope is agreed.
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
