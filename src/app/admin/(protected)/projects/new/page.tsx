import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, CalendarDays, CheckCircle2, FileText, Flag, FolderKanban, Link2, Sparkles } from "lucide-react";
import { ActionForm } from "@/components/admin/ActionForm";
import { createProjectAction } from "@/app/admin/actions";
import {
  BUDGET_OPTIONS,
  PAPER_STAGES,
  PAPER_STAGE_LABELS,
  PROJECT_STATUSES,
  PROJECT_STATUS_LABELS,
  SERVICE_KEYS,
  SERVICE_LABELS,
  toDateInput,
} from "@/lib/format";

export const metadata: Metadata = { title: "New project" };

const creates = [
  { icon: FolderKanban, title: "Project record", text: "Unique project code, client details, scope summary, and timeline." },
  { icon: FileText, title: "Manuscript workspace", text: "A first manuscript at the stage you choose, ready for versions and notes." },
  { icon: Flag, title: "Starter milestones", text: "Four milestones spread across the project timeline, which you can edit." },
  { icon: Link2, title: "Private tracker link", text: "A unique link where your client follows milestones, files, and updates." },
];

export default function NewProjectPage() {
  const today = toDateInput(new Date());

  return (
    <>
      <div className="admin-page-head">
        <div>
          <p className="admin-crumb">
            <Link href="/admin/projects">Projects</Link> / New
          </p>
          <h1>Create a new project</h1>
          <p className="admin-page-sub">
            Set up the client workspace directly when an engagement is agreed outside the website form.
          </p>
        </div>
        <div className="admin-head-actions">
          <Link href="/admin/projects" className="abtn abtn--ghost">
            <ArrowLeft size={15} aria-hidden="true" /> Back to projects
          </Link>
        </div>
      </div>

      <div className="adetail-grid">
        <section className="acard">
          <div className="acard-head">
            <div>
              <h2>Project &amp; client details</h2>
              <p>Fields marked with * are required. You can edit everything after creating the project.</p>
            </div>
          </div>
          <div className="acard-body">
            <ActionForm
              action={createProjectAction}
              submitLabel="Create project"
              pendingLabel="Creating project…"
              className="admin-form"
              buttonClassName="abtn abtn--primary"
            >
              <div className="aform-section">
                <p className="aform-section-title"><span>01</span> Client</p>
                <div className="aform-grid">
                  <div className="afield">
                    <label className="alabel" htmlFor="np-clientName">Client name *</label>
                    <input id="np-clientName" name="clientName" className="ainput" type="text" required maxLength={120} placeholder="e.g. Dr Ananya Sharma" />
                  </div>
                  <div className="afield">
                    <label className="alabel" htmlFor="np-clientEmail">Client email *</label>
                    <input id="np-clientEmail" name="clientEmail" className="ainput" type="email" required maxLength={200} placeholder="client@university.edu" />
                  </div>
                  <div className="afield">
                    <label className="alabel" htmlFor="np-institution">Institution <span className="aoptional">Optional</span></label>
                    <input id="np-institution" name="institution" className="ainput" type="text" maxLength={160} />
                  </div>
                  <div className="afield">
                    <label className="alabel" htmlFor="np-discipline">Discipline <span className="aoptional">Optional</span></label>
                    <input id="np-discipline" name="discipline" className="ainput" type="text" maxLength={120} placeholder="e.g. Public health" />
                  </div>
                </div>
              </div>

              <div className="aform-section">
                <p className="aform-section-title"><span>02</span> Engagement</p>
                <div className="aform-grid">
                  <div className="afield afield--full">
                    <label className="alabel" htmlFor="np-title">Project title *</label>
                    <input id="np-title" name="title" className="ainput" type="text" required maxLength={200} placeholder="e.g. Journal manuscript support — climate adaptation study" />
                  </div>
                  <div className="afield">
                    <label className="alabel" htmlFor="np-service">Service *</label>
                    <select id="np-service" name="service" className="aselect" defaultValue="journal">
                      {SERVICE_KEYS.map((key) => (
                        <option key={key} value={key}>{SERVICE_LABELS[key]}</option>
                      ))}
                    </select>
                  </div>
                  <div className="afield">
                    <label className="alabel" htmlFor="np-status">Status *</label>
                    <select id="np-status" name="status" className="aselect" defaultValue="discovery">
                      {PROJECT_STATUSES.map((key) => (
                        <option key={key} value={key}>{PROJECT_STATUS_LABELS[key]}</option>
                      ))}
                    </select>
                  </div>
                  <div className="afield">
                    <label className="alabel" htmlFor="np-startDate">Start date</label>
                    <input id="np-startDate" name="startDate" className="ainput" type="date" defaultValue={today} />
                  </div>
                  <div className="afield">
                    <label className="alabel" htmlFor="np-dueDate">Target completion</label>
                    <input id="np-dueDate" name="dueDate" className="ainput" type="date" />
                  </div>
                  <div className="afield">
                    <label className="alabel" htmlFor="np-budget">Budget / fee note <span className="aoptional">Optional</span></label>
                    <select id="np-budget" name="budget" className="aselect" defaultValue="">
                      <option value="">Not set yet</option>
                      {BUDGET_OPTIONS.map((option) => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="aform-section">
                <p className="aform-section-title"><span>03</span> First manuscript</p>
                <div className="aform-grid">
                  <div className="afield afield--full">
                    <label className="alabel" htmlFor="np-paperTitle">Manuscript title <span className="aoptional">Defaults to the project title</span></label>
                    <input id="np-paperTitle" name="paperTitle" className="ainput" type="text" maxLength={240} />
                  </div>
                  <div className="afield">
                    <label className="alabel" htmlFor="np-paperStage">Starting stage</label>
                    <select id="np-paperStage" name="paperStage" className="aselect" defaultValue="idea">
                      {PAPER_STAGES.map((stage) => (
                        <option key={stage} value={stage}>{PAPER_STAGE_LABELS[stage]}</option>
                      ))}
                    </select>
                  </div>
                  <div className="afield">
                    <label className="alabel" htmlFor="np-targetOutlet">Target journal / publisher / conference <span className="aoptional">Optional</span></label>
                    <input id="np-targetOutlet" name="targetOutlet" className="ainput" type="text" maxLength={220} />
                  </div>
                  <div className="afield afield--full">
                    <label className="alabel" htmlFor="np-summary">Scope summary <span className="aoptional">Optional — shown on the project page</span></label>
                    <textarea id="np-summary" name="summary" className="atextarea" rows={4} maxLength={4000} placeholder="Agreed deliverables, exclusions, review rounds, and key dates." />
                  </div>
                </div>
              </div>

              <div className="acheck-row">
                <label className="acheck">
                  <input type="checkbox" name="sendWelcome" defaultChecked />
                  <span>Email the client their project tracker link (or prepare it in the Outbox)</span>
                </label>
              </div>
            </ActionForm>
          </div>
        </section>

        <aside className="adetail-aside">
          <section className="acard">
            <div className="acard-head">
              <div>
                <h2><Sparkles size={17} aria-hidden="true" /> What gets created</h2>
                <p>Everything is editable afterwards.</p>
              </div>
            </div>
            <div className="acard-body">
              <ul className="acreates-list">
                {creates.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.title}>
                      <span><Icon size={17} aria-hidden="true" /></span>
                      <div>
                        <strong>{item.title}</strong>
                        <p>{item.text}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>

          <div className="aside-tip">
            <CalendarDays size={17} aria-hidden="true" />
            <p>
              Starter milestones are spread evenly across the start and target dates you choose. If no due date is set, a
              45-day timeline is suggested.
            </p>
          </div>

          <div className="aside-tip aside-tip--soft">
            <CheckCircle2 size={17} aria-hidden="true" />
            <p>
              Prefer to convert an enquiry instead? Open an enquiry and use <strong>Convert to a managed project</strong>{" "}
              to carry the brief across automatically.
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
