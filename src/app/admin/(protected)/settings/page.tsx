import type { Metadata } from "next";
import {
  Bot,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  Database,
  HeartPulse,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react";
import { ActionForm } from "@/components/admin/ActionForm";
import { CopyButton } from "@/components/admin/CopyButton";
import {
  cancelTotpSetupAction,
  changePasswordAction,
  disableTotpAction,
  enableTotpAction,
  saveAiSettingsAction,
  startTotpSetupAction,
} from "@/app/admin/actions";
import { getAiConfig } from "@/lib/ai";
import { getAdminById, requireAdmin } from "@/lib/auth";
import { getMailConfig } from "@/lib/email";
import { getPaymentConfig } from "@/lib/payments";
import { getSetting } from "@/lib/settings";
import { formatDateTime } from "@/lib/format";
import { formatSetupKey, otpauthUri } from "@/lib/totp";

export const metadata: Metadata = { title: "Settings" };
export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const admin = await requireAdmin();
  const isOwner = admin.role === "owner";
  const row = getAdminById(admin.id);
  const mail = getMailConfig();
  const payments = getPaymentConfig();
  const ai = getAiConfig();
  const hasSavedKey = Boolean(getSetting("ai_api_key"));
  const savedBaseUrl = getSetting("ai_base_url") || "";
  const savedModel = getSetting("ai_model") || "";

  const totpEnabled = row?.totp_enabled === 1;
  const pendingSecret = !totpEnabled && row?.totp_secret ? row.totp_secret : "";

  return (
    <>
      <div className="admin-page-head">
        <div>
          <p className="admin-crumb">Workspace / Settings</p>
          <h1>Settings</h1>
          <p className="admin-page-sub">
            Account security, AI assistant configuration, and the status of connected services.
          </p>
        </div>
      </div>

      <div className="settings-status-grid">
        <div className={`settings-status-card ${mail.configured ? "is-live" : "is-demo"}`}>
          <Mail size={17} aria-hidden="true" />
          <div>
            <small>Email delivery</small>
            <strong>{mail.configured ? `Live via ${mail.label}` : "Outbox mode"}</strong>
            <p>{mail.configured ? `Sending as ${mail.from}` : "Emails are recorded for preview in the Outbox."}</p>
          </div>
        </div>
        <div className={`settings-status-card ${payments.configured ? "is-live" : "is-demo"}`}>
          <Wallet size={17} aria-hidden="true" />
          <div>
            <small>Online payments</small>
            <strong>{payments.configured ? "Razorpay connected" : "Offline settlement"}</strong>
            <p>{payments.configured ? `Key ${payments.keyId.slice(0, 8)}…` : "Record bank transfer, UPI, or cheque payments manually on each invoice."}</p>
          </div>
        </div>
        <div className={`settings-status-card ${ai.configured ? "is-live" : "is-demo"}`}>
          <Bot size={17} aria-hidden="true" />
          <div>
            <small>AI assistant</small>
            <strong>{ai.configured ? `Ready · ${ai.model}` : "Not configured"}</strong>
            <p>
              {ai.configured
                ? ai.source === "env"
                  ? "Using the key from environment variables."
                  : "Using the key saved in this workspace."
                : "Add an API key below to switch the AI helpers on."}
            </p>
          </div>
        </div>
      </div>

      <div className="adetail-grid">
        <div className="adetail-main">
          {/* Account security */}
          <section className="acard">
            <div className="acard-head">
              <div>
                <h2><Lock size={17} aria-hidden="true" /> Change password</h2>
                <p>Signed in as {admin.email}. Changing your password signs out your other sessions.</p>
              </div>
            </div>
            <div className="acard-body">
              <ActionForm
                action={changePasswordAction}
                submitLabel="Update password"
                pendingLabel="Saving…"
                className="admin-form admin-form--compact"
                buttonClassName="abtn abtn--primary"
                resetOnSuccess
              >
                <div className="afield">
                  <label className="alabel" htmlFor="cp-current">Current password *</label>
                  <input id="cp-current" name="currentPassword" type="password" className="ainput" required autoComplete="current-password" />
                </div>
                <div className="afield-grid">
                  <div className="afield">
                    <label className="alabel" htmlFor="cp-new">New password *</label>
                    <input id="cp-new" name="newPassword" type="password" className="ainput" required minLength={10} maxLength={200} autoComplete="new-password" />
                  </div>
                  <div className="afield">
                    <label className="alabel" htmlFor="cp-confirm">Confirm new password *</label>
                    <input id="cp-confirm" name="confirmPassword" type="password" className="ainput" required minLength={10} maxLength={200} autoComplete="new-password" />
                  </div>
                </div>
                <p className="ahelper">Use at least 10 characters, including a letter and a number.</p>
              </ActionForm>
            </div>
          </section>

          <section className="acard" id="two-factor">
            <div className="acard-head">
              <div>
                <h2><ShieldCheck size={17} aria-hidden="true" /> Two-factor authentication (2FA)</h2>
                <p>Ask for a 6-digit code from an authenticator app every time you sign in.</p>
              </div>
              <span className={`admin-tag ${totpEnabled ? "admin-tag--teal" : ""}`}>
                {totpEnabled ? "On" : "Off"}
              </span>
            </div>
            <div className="acard-body">
              {totpEnabled ? (
                <>
                  <p className="amuted">
                    2FA is protecting your account. You will need your authenticator app the next time you sign in.
                  </p>
                  <details className="twofa-details">
                    <summary>Turn off two-factor authentication</summary>
                    <ActionForm
                      action={disableTotpAction}
                      submitLabel="Turn off 2FA"
                      pendingLabel="Checking…"
                      className="admin-form admin-form--compact"
                      buttonClassName="abtn abtn--ghost-danger abtn--sm"
                      resetOnSuccess
                    >
                      <div className="afield">
                        <label className="alabel" htmlFor="dt-password">Current password *</label>
                        <input id="dt-password" name="password" type="password" className="ainput" required autoComplete="current-password" />
                      </div>
                    </ActionForm>
                  </details>
                </>
              ) : pendingSecret ? (
                <div className="twofa-setup">
                  <p>
                    <strong>Step 1.</strong> Open your authenticator app (Google Authenticator, Authy, 1Password,
                    Microsoft Authenticator, and similar) and add a new account using this setup key:
                  </p>
                  <div className="twofa-key-row">
                    <code className="twofa-key">{formatSetupKey(pendingSecret)}</code>
                    <CopyButton value={pendingSecret} label="Copy key" className="abtn abtn--secondary abtn--sm" />
                  </div>
                  <p className="ahelper">
                    Prefer a link? Paste this address into an authenticator app that supports setup links:
                  </p>
                  <div className="twofa-key-row">
                    <code className="twofa-uri">{otpauthUri(pendingSecret, admin.email)}</code>
                    <CopyButton value={otpauthUri(pendingSecret, admin.email)} label="Copy link" className="abtn abtn--secondary abtn--sm" />
                  </div>
                  <p>
                    <strong>Step 2.</strong> Enter the current 6-digit code from the app to finish setup.
                  </p>
                  <ActionForm
                    action={enableTotpAction}
                    submitLabel="Turn on 2FA"
                    pendingLabel="Verifying…"
                    className="admin-form admin-form--compact"
                    buttonClassName="abtn abtn--primary"
                    resetOnSuccess
                  >
                    <div className="afield">
                      <label className="alabel" htmlFor="et-code">6-digit code *</label>
                      <input
                        id="et-code"
                        name="code"
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={6}
                        className="ainput twofa-code-input"
                        required
                        autoComplete="one-time-code"
                        placeholder="000000"
                      />
                    </div>
                  </ActionForm>
                  <form action={cancelTotpSetupAction}>
                    <button type="submit" className="abtn abtn--ghost abtn--sm">Cancel setup</button>
                  </form>
                </div>
              ) : (
                <>
                  <p className="amuted">
                    2FA adds a second check beyond your password. You will need an authenticator app on your phone or
                    computer.
                  </p>
                  <ActionForm
                    action={startTotpSetupAction}
                    submitLabel="Set up two-factor authentication"
                    pendingLabel="Creating setup key…"
                    className="admin-form admin-form--compact"
                    buttonClassName="abtn abtn--primary"
                  >
                    <p className="ahelper">
                      <KeyRound size={13} aria-hidden="true" /> We generate a private setup key that is shown only to
                      you.
                    </p>
                  </ActionForm>
                </>
              )}
            </div>
          </section>
        </div>

        <aside className="adetail-aside">
          {/* AI assistant */}
          <section className="acard" id="ai">
            <div className="acard-head">
              <div>
                <h2><Sparkles size={17} aria-hidden="true" /> AI assistant</h2>
                <p>Use your own API key with any OpenAI-compatible provider.</p>
              </div>
            </div>
            <div className="acard-body">
              {isOwner ? (
                <ActionForm
                  action={saveAiSettingsAction}
                  submitLabel="Save AI settings"
                  pendingLabel="Saving…"
                  className="admin-form admin-form--compact"
                  buttonClassName="abtn abtn--primary"
                >
                  <div className="afield">
                    <label className="alabel" htmlFor="ai-base">API base URL</label>
                    <input
                      id="ai-base"
                      name="baseUrl"
                      type="url"
                      className="ainput"
                      placeholder="https://api.openai.com/v1"
                      defaultValue={savedBaseUrl || (ai.configured ? ai.baseUrl : "")}
                      autoComplete="off"
                    />
                    <small className="ahelper">Works with OpenAI, OpenRouter, or a compatible gateway. Leave blank for the OpenAI default.</small>
                  </div>
                  <div className="afield">
                    <label className="alabel" htmlFor="ai-model">Model</label>
                    <input
                      id="ai-model"
                      name="model"
                      type="text"
                      className="ainput"
                      placeholder="gpt-4o-mini"
                      defaultValue={savedModel || (ai.configured ? ai.model : "")}
                      autoComplete="off"
                      maxLength={80}
                    />
                  </div>
                  <div className="afield">
                    <label className="alabel" htmlFor="ai-key">API key</label>
                    <input
                      id="ai-key"
                      name="apiKey"
                      type="password"
                      className="ainput"
                      placeholder={hasSavedKey ? "A key is saved — type to replace it" : "Paste your API key"}
                      autoComplete="new-password"
                      maxLength={300}
                    />
                    <small className="ahelper">
                      Stored on your server only and never shown again.{" "}
                      {ai.source === "env" ? "An environment key (AI_API_KEY) is currently overriding the saved key." : ""}
                    </small>
                  </div>
                  {hasSavedKey ? (
                    <div className="acheck-row">
                      <label className="acheck">
                        <input type="checkbox" name="clearKey" />
                        <span>Remove the saved API key</span>
                      </label>
                    </div>
                  ) : null}
                </ActionForm>
              ) : (
                <p className="amuted">
                  Only workspace owners can change AI settings. You can still use the AI helpers on enquiries and
                  manuscripts.
                </p>
              )}

              <div className="ai-availability">
                <CheckCircle2 size={15} aria-hidden="true" />
                <p>
                  Available helpers: scope brief from an enquiry, reply draft, title &amp; abstract refinement,
                  reviewer-response draft, and client update polish. Drafts are suggestions for the team to review —
                  they never guarantee outcomes.
                </p>
              </div>
            </div>
          </section>

          {/* Workspace data */}
          <section className="acard">
            <div className="acard-head">
              <div>
                <h2><Database size={17} aria-hidden="true" /> Workspace data</h2>
                <p>Exports and monitoring for your team.</p>
              </div>
            </div>
            <div className="acard-body">
              <div className="settings-link-list">
                <a href="/api/admin/export?type=enquiries" className="settings-link-row">Enquiries CSV</a>
                <a href="/api/admin/export?type=projects" className="settings-link-row">Projects CSV</a>
                <a href="/api/admin/export?type=papers" className="settings-link-row">Manuscripts CSV</a>
                <a href="/api/admin/export?type=invoices" className="settings-link-row">Invoices CSV</a>
                <a href="/api/admin/export?type=proposals" className="settings-link-row">Proposals CSV</a>
                {isOwner ? (
                  <a href="/api/admin/backup" className="settings-link-row settings-link-row--strong">
                    <Database size={14} aria-hidden="true" /> Download full JSON backup
                  </a>
                ) : (
                  <p className="ahelper">Full workspace backups are available to owners.</p>
                )}
              </div>
              <dl className="kv-list">
                <div>
                  <dt><HeartPulse size={13} aria-hidden="true" /> Health check</dt>
                  <dd><a href="/api/health" target="_blank" className="asubtle-link">/api/health</a></dd>
                </div>
                <div>
                  <dt><CalendarDays size={13} aria-hidden="true" /> Calendar feed</dt>
                  <dd>Each client tracker link includes an ICS calendar download.</dd>
                </div>
                <div>
                  <dt><CreditCard size={13} aria-hidden="true" /> Last sign-in data</dt>
                  <dd>Recorded {row ? formatDateTime(row.created_at) : "—"} (account created)</dd>
                </div>
              </dl>
              <p className="ahelper">
                Backups include enquiries, projects, manuscripts, billing, and activity records. They exclude admin
                passwords, sessions, and the AI API key so the file can be archived safely.
              </p>
            </div>
          </section>
        </aside>
      </div>
    </>
  );
}
