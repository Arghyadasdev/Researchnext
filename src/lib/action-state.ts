export type ActionState = {
  ok: boolean;
  message?: string;
  error?: string;
  /** Login only: password was correct, now a 6-digit authenticator code is needed. */
  requires2fa?: boolean;
  /** AI tools: generated draft text. */
  output?: string;
} | null;
