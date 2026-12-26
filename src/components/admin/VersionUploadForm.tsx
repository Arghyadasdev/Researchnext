"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, UploadCloud, X } from "lucide-react";
import { formatBytes } from "@/lib/format";

export function VersionUploadForm({
  paperId,
  suggestedLabel,
}: {
  paperId: number;
  suggestedLabel: string;
}) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setMessage(null);

    if (!file) {
      setMessage({ ok: false, text: "Choose a file to upload." });
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setMessage({ ok: false, text: "Files must be 8 MB or smaller." });
      return;
    }

    const form = event.currentTarget;
    const data = new FormData(form);
    data.set("file", file, file.name);

    setPending(true);
    try {
      const response = await fetch(`/api/papers/${paperId}/versions`, { method: "POST", body: data });
      const payload = (await response.json().catch(() => null)) as { ok?: boolean; message?: string; error?: string } | null;
      if (!response.ok || !payload?.ok) {
        setMessage({ ok: false, text: payload?.error || "The upload failed. Please try again." });
        setPending(false);
        return;
      }
      setMessage({ ok: true, text: payload.message || "Version uploaded." });
      setFile(null);
      formRef.current?.reset();
      setPending(false);
      router.refresh();
    } catch {
      setMessage({ ok: false, text: "We could not reach the server. Please try again." });
      setPending(false);
    }
  }

  return (
    <form ref={formRef} className="action-form" onSubmit={handleSubmit}>
      <div className="afield">
        <label className="alabel" htmlFor="version-label">Version label</label>
        <input
          id="version-label"
          name="label"
          className="ainput"
          type="text"
          placeholder={suggestedLabel}
          defaultValue={suggestedLabel}
          maxLength={120}
          required
        />
      </div>

      <div className="afield">
        <label className="alabel" htmlFor="version-file">File</label>
        {file ? (
          <div className="file-selected">
            <span className="file-selected-icon"><FileText size={17} aria-hidden="true" /></span>
            <div>
              <strong>{file.name}</strong>
              <small>{formatBytes(file.size)}</small>
            </div>
            <button
              type="button"
              className="file-remove"
              aria-label={`Remove ${file.name}`}
              onClick={() => {
                setFile(null);
                const input = document.getElementById("version-file") as HTMLInputElement | null;
                if (input) input.value = "";
              }}
            >
              <X size={15} aria-hidden="true" />
            </button>
          </div>
        ) : (
          <label className="file-upload file-upload--admin" htmlFor="version-file">
            <UploadCloud size={19} aria-hidden="true" />
            <span>
              <strong>Choose a file</strong>
              <small>PDF, DOC, DOCX, PNG, JPG · up to 8 MB</small>
            </span>
            <input
              id="version-file"
              name="file"
              type="file"
              className="file-input"
              accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
              onChange={(event) => {
                setFile(event.target.files?.[0] ?? null);
                setMessage(null);
              }}
            />
          </label>
        )}
      </div>

      <div className="afield">
        <label className="alabel" htmlFor="version-notes">Notes for the client <span className="aoptional">Optional</span></label>
        <textarea
          id="version-notes"
          name="notes"
          className="atextarea"
          rows={2}
          placeholder="e.g. Revised introduction and updated reference list. Please review section 3."
          maxLength={1500}
        />
      </div>

      <div className="acheck-row">
        <label className="acheck">
          <input type="checkbox" name="clientVisible" defaultChecked />
          <span>Share on client tracker</span>
        </label>
        <label className="acheck">
          <input type="checkbox" name="notify" defaultChecked />
          <span>Email client about this version</span>
        </label>
      </div>

      <div className="action-form-foot">
        <p className={`form-message ${message ? (message.ok ? "is-success" : "is-error") : ""}`} role="status" aria-live="polite">
          {message?.text || ""}
        </p>
        <button type="submit" className="abtn abtn--primary" disabled={pending}>
          {pending ? (
            <>
              <span className="btn-spinner" aria-hidden="true" /> Uploading…
            </>
          ) : (
            "Upload version"
          )}
        </button>
      </div>
    </form>
  );
}
