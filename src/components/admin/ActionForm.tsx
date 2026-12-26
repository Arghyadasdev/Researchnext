"use client";

import { useActionState, useEffect, useRef } from "react";
import type { ActionState } from "@/lib/action-state";

export function ActionForm({
  action,
  children,
  submitLabel,
  pendingLabel = "Saving…",
  className = "",
  footerClassName = "",
  buttonClassName = "abtn abtn--primary",
  resetOnSuccess = false,
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  children: React.ReactNode;
  submitLabel: string;
  pendingLabel?: string;
  className?: string;
  footerClassName?: string;
  buttonClassName?: string;
  resetOnSuccess?: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (resetOnSuccess && state?.ok) {
      formRef.current?.reset();
    }
  }, [state, resetOnSuccess]);

  return (
    <form ref={formRef} action={formAction} className={`action-form ${className}`}>
      {children}
      <div className={`action-form-foot ${footerClassName}`}>
        <p
          className={`form-message ${state?.ok ? "is-success" : state?.error ? "is-error" : ""}`}
          role="status"
          aria-live="polite"
        >
          {state?.ok ? state.message : state?.error || ""}
        </p>
        <button type="submit" className={buttonClassName} disabled={pending}>
          {pending ? (
            <>
              <span className="btn-spinner" aria-hidden="true" /> {pendingLabel}
            </>
          ) : (
            submitLabel
          )}
        </button>
      </div>
    </form>
  );
}
