export type BadgeTone = "neutral" | "teal" | "navy" | "green" | "amber" | "red" | "violet" | "gold";

export function StatusBadge({
  label,
  tone = "neutral",
  dot = true,
}: {
  label: string;
  tone?: BadgeTone;
  dot?: boolean;
}) {
  return (
    <span className={`badge badge--${tone}`}>
      {dot ? <i className="badge-dot" aria-hidden="true" /> : null}
      {label}
    </span>
  );
}

export const PROJECT_STATUS_TONES: Record<string, BadgeTone> = {
  discovery: "neutral",
  proposal: "violet",
  active: "teal",
  review: "amber",
  delivered: "green",
  on_hold: "red",
};

export const ENQUIRY_STATUS_TONES: Record<string, BadgeTone> = {
  new: "teal",
  reviewing: "amber",
  contacted: "violet",
  converted: "green",
  archived: "neutral",
};

export const PAPER_STATUS_TONES: Record<string, BadgeTone> = {
  active: "teal",
  on_hold: "amber",
  completed: "green",
};

export const MILESTONE_STATUS_TONES: Record<string, BadgeTone> = {
  pending: "neutral",
  in_progress: "amber",
  completed: "green",
};

export const EMAIL_STATUS_TONES: Record<string, BadgeTone> = {
  sent: "green",
  logged: "teal",
  queued: "amber",
  failed: "red",
};

export const EMAIL_STATUS_LABELS: Record<string, string> = {
  sent: "Sent",
  logged: "Outbox",
  queued: "Sending",
  failed: "Failed",
};

export const PROPOSAL_STATUS_TONES: Record<string, BadgeTone> = {
  draft: "neutral",
  sent: "amber",
  accepted: "green",
  declined: "red",
  expired: "neutral",
};

export const INVOICE_STATUS_TONES: Record<string, BadgeTone> = {
  draft: "neutral",
  issued: "amber",
  paid: "green",
  void: "neutral",
};

export const APPROVAL_LABELS: Record<string, string> = {
  approved: "Approved by client",
  changes_requested: "Changes requested",
};

export const APPROVAL_TONES: Record<string, BadgeTone> = {
  approved: "green",
  changes_requested: "amber",
};
