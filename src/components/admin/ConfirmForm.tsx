"use client";

import { Trash2 } from "lucide-react";

export function ConfirmForm({
  action,
  fields,
  label,
  confirmText,
  className = "abtn abtn--ghost-danger abtn--sm",
  iconOnly = false,
}: {
  action: (formData: FormData) => Promise<void>;
  fields: Record<string, string | number>;
  label: string;
  confirmText: string;
  className?: string;
  iconOnly?: boolean;
}) {
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!window.confirm(confirmText)) event.preventDefault();
      }}
    >
      {Object.entries(fields).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <button type="submit" className={className} aria-label={iconOnly ? label : undefined} title={iconOnly ? label : undefined}>
        <Trash2 size={14} aria-hidden="true" />
        {iconOnly ? null : label}
      </button>
    </form>
  );
}
