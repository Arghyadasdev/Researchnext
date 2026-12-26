import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { KeyRound, ShieldCheck, UserPlus, Users } from "lucide-react";
import { ActionForm } from "@/components/admin/ActionForm";
import { ConfirmForm } from "@/components/admin/ConfirmForm";
import {
  addTeamMemberAction,
  removeTeamMemberAction,
  resetMemberPasswordAction,
  updateTeamMemberRoleAction,
} from "@/app/admin/actions";
import { countOwners, listAdmins, requireAdmin } from "@/lib/auth";
import { ADMIN_ROLES, ADMIN_ROLE_LABELS, adminRoleLabel, formatDate, initials } from "@/lib/format";

export const metadata: Metadata = { title: "Team" };
export const dynamic = "force-dynamic";

export default async function AdminTeamPage() {
  const admin = await requireAdmin();
  if (admin.role !== "owner") redirect("/admin");
  const members = listAdmins();
  const owners = countOwners();

  return (
    <>
      <div className="admin-page-head">
        <div>
          <p className="admin-crumb">Workspace / Team</p>
          <h1>Team &amp; permissions</h1>
          <p className="admin-page-sub">
            Invite colleagues to the workspace and decide who can manage the team, billing settings, and AI
            configuration.
          </p>
        </div>
      </div>

      <div className="perm-grid">
        <div className="perm-card">
          <span className="perm-card-icon"><ShieldCheck size={18} aria-hidden="true" /></span>
          <div>
            <strong>Owners</strong>
            <p>Full access: every enquiry, project, and billing action, plus team management, AI settings, and workspace backups.</p>
          </div>
        </div>
        <div className="perm-card">
          <span className="perm-card-icon perm-card-icon--teal"><Users size={18} aria-hidden="true" /></span>
          <div>
            <strong>Managers</strong>
            <p>Day-to-day access: enquiries, projects, manuscripts, proposals, invoices, the outbox, and client portal responses. No team or AI configuration access.</p>
          </div>
        </div>
      </div>

      <div className="adetail-grid">
        <div className="adetail-main">
          <section className="acard">
            <div className="acard-head">
              <div>
                <h2><Users size={17} aria-hidden="true" /> Team members</h2>
                <p>{members.length} {members.length === 1 ? "account" : "accounts"} can sign in to this workspace.</p>
              </div>
            </div>
            <ul className="team-list">
              {members.map((member) => {
                const isSelf = member.id === admin.id;
                const isLastOwner = member.role === "owner" && owners <= 1;
                return (
                  <li key={member.id} className="team-card">
                    <div className="team-card-head">
                      <span className="enquiry-avatar">{initials(member.name)}</span>
                      <div className="team-card-copy">
                        <strong>
                          {member.name}
                          {isSelf ? <span className="admin-tag admin-tag--teal">You</span> : null}
                          <span className={`admin-tag ${member.role === "owner" ? "admin-tag--gold" : ""}`}>
                            {adminRoleLabel(member.role)}
                          </span>
                        </strong>
                        <small>{member.email} · added {formatDate(member.created_at)} · {member.open_sessions} active {member.open_sessions === 1 ? "session" : "sessions"}</small>
                      </div>
                    </div>

                    <div className="team-card-actions">
                      {!isSelf ? (
                        <ActionForm
                          action={updateTeamMemberRoleAction}
                          submitLabel="Change role"
                          pendingLabel="Saving…"
                          className="team-inline-form"
                          buttonClassName="abtn abtn--secondary abtn--sm"
                        >
                          <input type="hidden" name="memberId" value={member.id} />
                          <label className="alabel" htmlFor={`role-${member.id}`}>Role</label>
                          <select id={`role-${member.id}`} name="role" className="aselect" defaultValue={member.role}>
                            {ADMIN_ROLES.map((role) => (
                              <option key={role} value={role}>{ADMIN_ROLE_LABELS[role]}</option>
                            ))}
                          </select>
                        </ActionForm>
                      ) : (
                        <p className="ahelper">Manage your own password and 2FA in Settings.</p>
                      )}

                      {!isSelf ? (
                        <ConfirmForm
                          action={removeTeamMemberAction}
                          fields={{ memberId: member.id }}
                          label="Remove access"
                          confirmText={`Remove ${member.name} from the workspace? Their sessions will be signed out.`}
                          className="abtn abtn--ghost-danger abtn--sm"
                        />
                      ) : null}
                    </div>

                    {!isSelf ? (
                      <details className="team-reset">
                        <summary><KeyRound size={14} aria-hidden="true" /> Reset password</summary>
                        <ActionForm
                          action={resetMemberPasswordAction}
                          submitLabel="Set new password"
                          pendingLabel="Saving…"
                          className="admin-form admin-form--compact"
                          buttonClassName="abtn abtn--secondary abtn--sm"
                          resetOnSuccess
                        >
                          <input type="hidden" name="memberId" value={member.id} />
                          <div className="afield">
                            <label className="alabel" htmlFor={`reset-${member.id}`}>New temporary password</label>
                            <input
                              id={`reset-${member.id}`}
                              name="newPassword"
                              type="text"
                              className="ainput"
                              minLength={10}
                              maxLength={200}
                              required
                              autoComplete="off"
                              placeholder="At least 10 characters, with a letter and a number"
                            />
                            <small className="ahelper">Share it securely. Their existing sessions end immediately.</small>
                          </div>
                        </ActionForm>
                      </details>
                    ) : null}
                    {isLastOwner && !isSelf ? (
                      <p className="ahelper">This is the last owner, so removing or demoting is blocked until another owner exists.</p>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </section>
        </div>

        <aside className="adetail-aside">
          <section className="acard">
            <div className="acard-head">
              <div>
                <h2><UserPlus size={17} aria-hidden="true" /> Add a team member</h2>
                <p>Create an account they can sign in with straight away.</p>
              </div>
            </div>
            <div className="acard-body">
              <ActionForm
                action={addTeamMemberAction}
                submitLabel="Add team member"
                pendingLabel="Creating account…"
                className="admin-form admin-form--compact"
                buttonClassName="abtn abtn--primary"
                resetOnSuccess
              >
                <div className="afield">
                  <label className="alabel" htmlFor="tm-name">Full name *</label>
                  <input id="tm-name" name="name" className="ainput" required maxLength={120} autoComplete="off" placeholder="e.g. Ananya Sharma" />
                </div>
                <div className="afield">
                  <label className="alabel" htmlFor="tm-email">Work email *</label>
                  <input id="tm-email" name="email" type="email" className="ainput" required maxLength={200} autoComplete="off" placeholder="name@researchnest.co.in" />
                </div>
                <div className="afield">
                  <label className="alabel" htmlFor="tm-role">Role *</label>
                  <select id="tm-role" name="role" className="aselect" defaultValue="manager">
                    {ADMIN_ROLES.map((role) => (
                      <option key={role} value={role}>{ADMIN_ROLE_LABELS[role]}</option>
                    ))}
                  </select>
                </div>
                <div className="afield">
                  <label className="alabel" htmlFor="tm-password">Temporary password *</label>
                  <input
                    id="tm-password"
                    name="password"
                    type="text"
                    className="ainput"
                    required
                    minLength={10}
                    maxLength={200}
                    autoComplete="off"
                    placeholder="At least 10 characters, with a letter and a number"
                  />
                  <small className="ahelper">Ask them to change it in Settings after their first sign-in.</small>
                </div>
              </ActionForm>
            </div>
          </section>
        </aside>
      </div>
    </>
  );
}
