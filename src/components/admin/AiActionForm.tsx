"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Check, Copy, Sparkles } from "lucide-react";
import type { ActionState } from "@/lib/action-state";

/**
 * Form wrapper for AI-assisted tools: runs a server action that returns
 * `{ output }`, then shows the generated draft in an editable box with copy.
 */
export function AiActionForm({
  action,
  children,
  submitLabel,
  pendingLabel = "Generating…",
  hint,
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  children?: React.ReactNode;
  submitLabel: string;
  pendingLabel?: string;
  hint?: string;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  const [copied, setCopied] = useState(false);
  const outputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (state?.output) {
      const timer = window.setTimeout(() => {
        outputRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 60);
      return () => window.clearTimeout(timer);
    }
  }, [state?.output]);

  async function copyOutput() {
    const value = outputRef.current?.value ?? state?.output ?? "";
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      outputRef.current?.select();
    }
  }

  return (
    <form action={formAction} className="action-form ai-tool">
      {children}
      <div className="action-form-foot ai-tool-foot">
        <p
          className={`form-message ${state?.ok ? "is-success" : state?.error ? "is-error" : ""}`}
          role="status"
          aria-live="polite"
        >
          {state?.ok ? state.message : state?.error || hint || ""}
        </p>
        <button type="submit" className="abtn abtn--ai" disabled={pending}>
          {pending ? (
            <>
              <span className="btn-spinner" aria-hidden="true" /> {pendingLabel}
            </>
          ) : (
            <>
              <Sparkles size={14} aria-hidden="true" /> {submitLabel}
            </>
          )}
        </button>
      </div>
      {state?.output ? (
        <div className="ai-output">
          <div className="ai-output-head">
            <label htmlFor={`ai-output-${submitLabel.replace(/\s+/g, "-").toLowerCase()}`}>
              Generated draft — review and edit before use
            </label>
            <button type="button" className="abtn abtn--secondary abtn--sm" onClick={copyOutput}>
              {copied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
              {copied ? "Copied" : "Copy draft"}
            </button>
          </div>
          <textarea
            key={state.output}
            ref={outputRef}
            id={`ai-output-${submitLabel.replace(/\s+/g, "-").toLowerCase()}`}
            className="atextarea ai-output-text"
            rows={12}
            defaultValue={state.output}
            spellCheck
          />
          <p className="ai-output-note">
            AI drafts can be wrong or incomplete. Always check facts, references, prices, and commitments with the
            researcher before sending.
          </p>
        </div>
      ) : null}
    </form>
  );
}
