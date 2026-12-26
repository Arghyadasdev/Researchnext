"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Copy,
  CopyCheck,
  FileText,
  ShieldCheck,
  UploadCloud,
  X,
} from "lucide-react";
import {
  BUDGET_OPTIONS,
  ENQUIRY_STAGES,
  ENQUIRY_STAGE_LABELS,
  SERVICE_KEYS,
  SERVICE_LABELS,
  formatBytes,
  greetingName,
} from "@/lib/format";

const MAX_FILE_BYTES = 8 * 1024 * 1024;
const ALLOWED_EXTENSIONS = [".pdf", ".doc", ".docx", ".png", ".jpg", ".jpeg"];

interface SuccessState {
  reference: string;
  acknowledgement: string;
  firstName: string;
  email: string;
}

type FieldErrors = Record<string, string>;

export function EnquiryForm({ initialService = "" }: { initialService?: string }) {
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [success, setSuccess] = useState<SuccessState | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [descriptionLength, setDescriptionLength] = useState(0);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  function clearFieldError(name: string) {
    setFieldErrors((previous) => {
      if (!previous[name]) return previous;
      const next = { ...previous };
      delete next[name];
      return next;
    });
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0] ?? null;
    clearFieldError("file");
    if (!selected) {
      setFile(null);
      return;
    }
    const lowerName = selected.name.toLowerCase();
    const extensionOk = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
    if (!extensionOk) {
      setFieldErrors((previous) => ({
        ...previous,
        file: "Please upload a PDF, DOC, DOCX, PNG, or JPG file.",
      }));
      event.target.value = "";
      setFile(null);
      return;
    }
    if (selected.size > MAX_FILE_BYTES) {
      setFieldErrors((previous) => ({
        ...previous,
        file: `That file is ${formatBytes(selected.size)}. Please keep uploads to ${formatBytes(MAX_FILE_BYTES)} or smaller.`,
      }));
      event.target.value = "";
      setFile(null);
      return;
    }
    setFile(selected);
  }

  function removeFile() {
    setFile(null);
    clearFieldError("file");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const form = event.currentTarget;
    const data = new FormData(form);
    data.delete("file");
    if (file) data.set("file", file, file.name);

    setSubmitting(true);
    setFormError("");
    setFieldErrors({});

    try {
      const response = await fetch("/api/enquiries", { method: "POST", body: data });
      const payload = (await response.json().catch(() => null)) as
        | {
            ok?: boolean;
            reference?: string;
            acknowledgement?: string;
            error?: string;
            field?: string;
            fields?: Array<{ field: string; message: string }>;
          }
        | null;

      if (!response.ok || !payload?.ok) {
        const nextErrors: FieldErrors = {};
        if (Array.isArray(payload?.fields)) {
          for (const item of payload.fields) {
            if (item.field) nextErrors[item.field] = item.message;
          }
        }
        if (payload?.field && payload.error) nextErrors[payload.field] = payload.error;
        setFieldErrors(nextErrors);
        setFormError(payload?.error || "We could not submit your enquiry. Please check the form and try again.");
        setSubmitting(false);

        const firstField = Object.keys(nextErrors)[0];
        if (firstField && firstField !== "file") {
          window.requestAnimationFrame(() => {
            const element = form.querySelector<HTMLElement>(`[name="${firstField}"]`);
            element?.focus();
            element?.scrollIntoView({ behavior: "smooth", block: "center" });
          });
        }
        return;
      }

      const fullName = String(data.get("fullName") || "").trim();
      setSuccess({
        reference: payload.reference || "RN-RECEIVED",
        acknowledgement: payload.acknowledgement || "logged",
        firstName: greetingName(fullName),
        email: String(data.get("email") || ""),
      });
      setSubmitting(false);
      setFile(null);
      setDescriptionLength(0);
      window.requestAnimationFrame(() => {
        cardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    } catch {
      setSubmitting(false);
      setFormError(
        "We could not reach the server. Please check your connection and try again, or email us directly at contact@researchnest.co.in.",
      );
    }
  }

  async function copyReference() {
    if (!success) return;
    try {
      await navigator.clipboard.writeText(success.reference);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  function resetForm() {
    setSuccess(null);
    setFormError("");
    setFieldErrors({});
    setFile(null);
    setDescriptionLength(0);
    setCopied(false);
  }

  const inputError = (name: string) => (fieldErrors[name] ? "input has-error" : "input");
  const describedBy = (name: string, hint?: boolean) =>
    [hint ? `${name}-hint` : "", fieldErrors[name] ? `${name}-error` : ""].filter(Boolean).join(" ") || undefined;

  return (
    <div className="enquiry-card" ref={cardRef} id="enquiry-form">
      {success ? (
        <div className="enquiry-success" role="status" aria-live="polite">
          <span className="enquiry-success-icon">
            <CheckCircle2 size={30} strokeWidth={1.9} aria-hidden="true" />
          </span>
          <p className="eyebrow">Enquiry received</p>
          <h2>Thank you, {success.firstName}. Your enquiry is with us.</h2>
          <p className="enquiry-success-lead">
            Thank you for contacting ResearchNest. Your enquiry has been received. Our team will review the information and
            contact you about scope, feasibility, and next steps.
          </p>

          <div className="reference-box">
            <div>
              <span>Your reference number</span>
              <strong>{success.reference}</strong>
            </div>
            <button type="button" className="reference-copy" onClick={copyReference} aria-label="Copy reference number">
              {copied ? <CopyCheck size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>

          <p className="enquiry-success-email">
            {success.acknowledgement === "sent" ? (
              <>
                A confirmation email is on its way to <strong>{success.email}</strong>. Please quote your reference number
                if you write to us about this project.
              </>
            ) : success.acknowledgement === "logged" ? (
              <>
                Your enquiry is recorded against <strong>{success.email}</strong>. Please keep your reference number handy
                if you write to us about this project.
              </>
            ) : (
              <>
                We could not send the confirmation email, but your enquiry is safely recorded against{" "}
                <strong>{success.email}</strong>. Please keep your reference number handy.
              </>
            )}
          </p>

          <div className="success-next">
            <p className="success-next-title">What happens next</p>
            <ol>
              <li>
                <span>01</span>
                <div>
                  <strong>We review your brief</strong>
                  <p>We read your topic, stage, target publication, and timeline.</p>
                </div>
              </li>
              <li>
                <span>02</span>
                <div>
                  <strong>We check scope and feasibility</strong>
                  <p>We identify the support that fits and what is realistic for your timeline.</p>
                </div>
              </li>
              <li>
                <span>03</span>
                <div>
                  <strong>We send a written next step</strong>
                  <p>If there is a fit, you receive a clear scope, deliverables, schedule, and fee proposal.</p>
                </div>
              </li>
            </ol>
          </div>

          <div className="success-actions">
            <button type="button" className="btn btn-secondary" onClick={resetForm}>
              Submit another enquiry
            </button>
            <Link href="/" className="btn btn-primary">
              Back to home
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <p className="success-privacy">
            <ShieldCheck size={16} aria-hidden="true" />
            Please do not send confidential participant data or sensitive personal information unless a secure transfer
            method has been agreed.
          </p>
        </div>
      ) : (
        <form ref={formRef} className="enquiry-form" onSubmit={handleSubmit} noValidate>
          <div className="enquiry-form-head">
            <div>
              <p className="eyebrow">Research enquiry</p>
              <h2>Tell us about your research</h2>
            </div>
            <span className="enquiry-form-time">
              <i aria-hidden="true" /> Takes about 3 minutes
            </span>
          </div>

          {formError ? (
            <div className="form-alert" role="alert">
              <AlertTriangle size={18} aria-hidden="true" />
              <p>{formError}</p>
            </div>
          ) : null}

          <div className="hp-field" aria-hidden="true">
            <label htmlFor="website">Website</label>
            <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
          </div>

          {/* Section 1 */}
          <fieldset className="form-section">
            <legend>
              <span>01</span> About you
            </legend>
            <div className="form-grid form-grid--2">
              <div className="field">
                <label htmlFor="fullName">
                  Full name <span className="req" aria-hidden="true">*</span>
                </label>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  className={inputError("fullName")}
                  placeholder="e.g. Ananya Sharma"
                  autoComplete="name"
                  required
                  maxLength={120}
                  aria-invalid={Boolean(fieldErrors.fullName)}
                  aria-describedby={describedBy("fullName")}
                  onInput={() => clearFieldError("fullName")}
                />
                {fieldErrors.fullName ? <p className="field-error" id="fullName-error">{fieldErrors.fullName}</p> : null}
              </div>

              <div className="field">
                <label htmlFor="email">
                  Email address <span className="req" aria-hidden="true">*</span>
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  className={inputError("email")}
                  placeholder="you@university.edu"
                  autoComplete="email"
                  required
                  maxLength={200}
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={describedBy("email")}
                  onInput={() => clearFieldError("email")}
                />
                {fieldErrors.email ? <p className="field-error" id="email-error">{fieldErrors.email}</p> : null}
              </div>

              <div className="field">
                <label htmlFor="institution">
                  Institution or organisation <span className="optional">Optional</span>
                </label>
                <input
                  id="institution"
                  name="institution"
                  type="text"
                  className="input"
                  placeholder="University, college, institute, or independent"
                  autoComplete="organization"
                  maxLength={160}
                />
              </div>

              <div className="field">
                <label htmlFor="discipline">
                  Research discipline <span className="req" aria-hidden="true">*</span>
                </label>
                <input
                  id="discipline"
                  name="discipline"
                  type="text"
                  className={inputError("discipline")}
                  placeholder="e.g. Public health, Education, Mechanical engineering"
                  required
                  maxLength={120}
                  aria-invalid={Boolean(fieldErrors.discipline)}
                  aria-describedby={describedBy("discipline")}
                  onInput={() => clearFieldError("discipline")}
                />
                {fieldErrors.discipline ? <p className="field-error" id="discipline-error">{fieldErrors.discipline}</p> : null}
              </div>
            </div>
          </fieldset>

          {/* Section 2 */}
          <fieldset className="form-section">
            <legend>
              <span>02</span> Your research
            </legend>
            <div className="form-grid form-grid--2">
              <div className="field">
                <label htmlFor="service">
                  Support you need <span className="req" aria-hidden="true">*</span>
                </label>
                <select
                  id="service"
                  name="service"
                  className={fieldErrors.service ? "select has-error" : "select"}
                  defaultValue={initialService}
                  required
                  aria-invalid={Boolean(fieldErrors.service)}
                  aria-describedby={describedBy("service")}
                  onChange={() => clearFieldError("service")}
                >
                  <option value="" disabled>
                    Select support type
                  </option>
                  {SERVICE_KEYS.map((key) => (
                    <option key={key} value={key}>
                      {SERVICE_LABELS[key]}
                    </option>
                  ))}
                </select>
                {fieldErrors.service ? <p className="field-error" id="service-error">{fieldErrors.service}</p> : null}
              </div>

              <div className="field">
                <label htmlFor="stage">
                  Current research stage <span className="req" aria-hidden="true">*</span>
                </label>
                <select
                  id="stage"
                  name="stage"
                  className={fieldErrors.stage ? "select has-error" : "select"}
                  defaultValue=""
                  required
                  aria-invalid={Boolean(fieldErrors.stage)}
                  aria-describedby={describedBy("stage")}
                  onChange={() => clearFieldError("stage")}
                >
                  <option value="" disabled>
                    Select your current stage
                  </option>
                  {ENQUIRY_STAGES.map((stage) => (
                    <option key={stage} value={stage}>
                      {ENQUIRY_STAGE_LABELS[stage]}
                    </option>
                  ))}
                </select>
                {fieldErrors.stage ? <p className="field-error" id="stage-error">{fieldErrors.stage}</p> : null}
              </div>

              <div className="field field--full">
                <label htmlFor="topic">
                  Research topic or working title <span className="req" aria-hidden="true">*</span>
                </label>
                <input
                  id="topic"
                  name="topic"
                  type="text"
                  className={inputError("topic")}
                  placeholder="A working title or a short description of your topic"
                  required
                  maxLength={220}
                  aria-invalid={Boolean(fieldErrors.topic)}
                  aria-describedby={describedBy("topic")}
                  onInput={() => clearFieldError("topic")}
                />
                {fieldErrors.topic ? <p className="field-error" id="topic-error">{fieldErrors.topic}</p> : null}
              </div>

              <div className="field field--full">
                <label htmlFor="targetOutlet">
                  Target journal, conference, or publisher <span className="optional">Optional</span>
                </label>
                <input
                  id="targetOutlet"
                  name="targetOutlet"
                  type="text"
                  className="input"
                  placeholder="Share a name if you have one — or tell us you are still exploring"
                  maxLength={200}
                />
              </div>

              <div className="field field--full">
                <div className="label-row">
                  <label htmlFor="description">
                    Project description <span className="req" aria-hidden="true">*</span>
                  </label>
                  <span className="char-count">{descriptionLength.toLocaleString("en-IN")} / 5,000</span>
                </div>
                <textarea
                  id="description"
                  name="description"
                  className={fieldErrors.description ? "textarea has-error" : "textarea"}
                  placeholder="What are you working on, what have you completed so far, and where would you like support? Include any key requirements, word limits, or deadlines."
                  rows={6}
                  required
                  minLength={30}
                  maxLength={5000}
                  aria-invalid={Boolean(fieldErrors.description)}
                  aria-describedby={describedBy("description", true)}
                  onInput={(event) => {
                    setDescriptionLength(event.currentTarget.value.length);
                    clearFieldError("description");
                  }}
                />
                <p className="field-hint" id="description-hint">
                  A little context helps us suggest the right scope. Please do not include confidential participant data.
                </p>
                {fieldErrors.description ? <p className="field-error" id="description-error">{fieldErrors.description}</p> : null}
              </div>
            </div>
          </fieldset>

          {/* Section 3 */}
          <fieldset className="form-section">
            <legend>
              <span>03</span> Timeline, budget &amp; files
            </legend>
            <div className="form-grid form-grid--2">
              <div className="field">
                <label htmlFor="deadline">
                  Expected deadline <span className="optional">Optional</span>
                </label>
                <input id="deadline" name="deadline" type="date" className="input" aria-describedby="deadline-hint" />
                <p className="field-hint" id="deadline-hint">A rough date is fine — leave blank if you are unsure.</p>
              </div>

              <div className="field">
                <label htmlFor="budget">
                  Approximate budget <span className="optional">Optional</span>
                </label>
                <select id="budget" name="budget" className="select" defaultValue="Not sure yet">
                  {BUDGET_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                <p className="field-hint">An indicative range helps us suggest a realistic scope.</p>
              </div>

              <div className="field field--full">
                <label htmlFor="file">
                  Attach a draft, abstract, or guidelines <span className="optional">Optional</span>
                </label>
                {file ? (
                  <div className="file-selected">
                    <span className="file-selected-icon"><FileText size={18} aria-hidden="true" /></span>
                    <div>
                      <strong>{file.name}</strong>
                      <small>{formatBytes(file.size)} · Ready to upload</small>
                    </div>
                    <button type="button" className="file-remove" onClick={removeFile} aria-label={`Remove ${file.name}`}>
                      <X size={16} aria-hidden="true" />
                    </button>
                  </div>
                ) : (
                  <label className={`file-upload ${fieldErrors.file ? "has-error" : ""}`} htmlFor="file">
                    <UploadCloud size={22} aria-hidden="true" />
                    <span>
                      <strong>Choose a file</strong> or drag it here
                      <small>PDF, DOC, DOCX, PNG, or JPG · up to 8 MB</small>
                    </span>
                    <input
                      ref={fileInputRef}
                      id="file"
                      name="file"
                      type="file"
                      className="file-input"
                      accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                      aria-describedby={describedBy("file", true)}
                      onChange={handleFileChange}
                    />
                  </label>
                )}
                <p className="field-hint" id="file-hint">
                  Files are stored privately and used only to review your enquiry. Please remove identifying participant data
                  before uploading.
                </p>
                {fieldErrors.file ? <p className="field-error" id="file-error">{fieldErrors.file}</p> : null}
              </div>

              <div className="field field--full">
                <label className="consent">
                  <input
                    type="checkbox"
                    name="consent"
                    required
                    aria-invalid={Boolean(fieldErrors.consent)}
                    onChange={() => clearFieldError("consent")}
                  />
                  <span className="consent-box" aria-hidden="true" />
                  <span className="consent-text">
                    I agree to ResearchNest using the details I have shared to review and respond to this enquiry, as
                    described in the{" "}
                    <Link href="/privacy-policy" target="_blank" rel="noopener noreferrer">
                      Privacy Policy
                    </Link>
                    . <span className="req" aria-hidden="true">*</span>
                  </span>
                </label>
                {fieldErrors.consent ? <p className="field-error" id="consent-error">{fieldErrors.consent}</p> : null}
              </div>
            </div>
          </fieldset>

          <div className="enquiry-submit-row">
            <p>
              <ShieldCheck size={15} aria-hidden="true" />
              Your details stay private. No spam, ever.
            </p>
            <button type="submit" className="btn btn-primary btn-lg enquiry-submit" disabled={submitting}>
              {submitting ? (
                <>
                  <span className="btn-spinner" aria-hidden="true" />
                  Submitting enquiry…
                </>
              ) : (
                <>
                  Submit research enquiry
                  <ArrowRight size={17} strokeWidth={2.3} aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
