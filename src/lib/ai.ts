import { getSetting } from "./settings";

export interface AiConfig {
  configured: boolean;
  source: "env" | "settings" | "none";
  baseUrl: string;
  model: string;
}

const DEFAULT_BASE_URL = "https://api.openai.com/v1";
const DEFAULT_MODEL = "gpt-4o-mini";

/**
 * Resolves the AI assistant configuration. Environment variables take precedence
 * over values saved in Admin → Settings, which take precedence over defaults.
 * The API key is never returned to callers or rendered in the UI.
 */
export function getAiConfig(): AiConfig {
  const envKey = (process.env.AI_API_KEY || process.env.OPENAI_API_KEY || "").trim();
  const savedKey = (getSetting("ai_api_key") || "").trim();
  const baseUrl = (
    process.env.AI_BASE_URL ||
    getSetting("ai_base_url") ||
    DEFAULT_BASE_URL
  ).trim();
  const model = (process.env.AI_MODEL || getSetting("ai_model") || DEFAULT_MODEL).trim();

  if (envKey) return { configured: true, source: "env", baseUrl, model };
  if (savedKey) return { configured: true, source: "settings", baseUrl, model };
  return { configured: false, source: "none", baseUrl, model };
}

function getApiKey(): string {
  return (process.env.AI_API_KEY || process.env.OPENAI_API_KEY || getSetting("ai_api_key") || "").trim();
}

export type AiResult = { ok: true; text: string } | { ok: false; error: string };

export const AI_NOT_CONFIGURED_MESSAGE =
  "The AI assistant isn't configured yet. Add an API key in Admin → Settings → AI assistant (or set AI_API_KEY).";

/**
 * Calls an OpenAI-compatible chat completions endpoint. The provider is
 * user-supplied (OpenAI, OpenRouter, Azure-compatible gateways, local models).
 */
export async function aiComplete(input: {
  system: string;
  prompt: string;
  maxTokens?: number;
  temperature?: number;
}): Promise<AiResult> {
  const config = getAiConfig();
  const apiKey = getApiKey();
  if (!config.configured || !apiKey) {
    return { ok: false, error: AI_NOT_CONFIGURED_MESSAGE };
  }

  const endpoint = `${config.baseUrl.replace(/\/+$/, "")}/chat/completions`;
  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: config.model,
        messages: [
          { role: "system", content: input.system },
          { role: "user", content: input.prompt },
        ],
        temperature: input.temperature ?? 0.4,
        max_tokens: input.maxTokens ?? 900,
      }),
      signal: AbortSignal.timeout(30_000),
    });
  } catch (error) {
    const detail = error instanceof Error ? error.message : "";
    console.error("[ai] request failed:", detail);
    return {
      ok: false,
      error: "Could not reach the AI provider. Check the API base URL and your internet connection, then try again.",
    };
  }

  const payload = (await response.json().catch(() => null)) as
    | {
        choices?: Array<{ message?: { content?: string | Array<{ type?: string; text?: string }> } }>;
        error?: { message?: string } | string;
      }
    | null;

  if (!response.ok) {
    const providerMessage =
      typeof payload?.error === "string" ? payload.error : payload?.error?.message || "";
    const safeDetail = providerMessage.replace(/\s+/g, " ").slice(0, 200);
    if (response.status === 401 || response.status === 403) {
      return { ok: false, error: "The AI provider rejected the API key. Check the key in Admin → Settings → AI assistant." };
    }
    if (response.status === 429) {
      return { ok: false, error: "The AI provider is rate-limiting requests. Wait a moment and try again." };
    }
    if (response.status === 404) {
      return { ok: false, error: "The AI provider could not find that endpoint or model. Check the base URL and model name in Settings." };
    }
    return {
      ok: false,
      error: `The AI provider returned an error (${response.status})${safeDetail ? `: ${safeDetail}` : "."}`,
    };
  }

  const content = payload?.choices?.[0]?.message?.content;
  const text = Array.isArray(content)
    ? content.map((part) => part.text || "").join("")
    : typeof content === "string"
      ? content
      : "";
  if (!text.trim()) {
    return { ok: false, error: "The AI provider returned an empty response. Try again with a little more detail." };
  }
  return { ok: true, text: text.trim() };
}

// ── Prompt builders ─────────────────────────────────────────────────────────

export const AI_SYSTEM_PROMPT = `You are an assistant for ResearchNest, an academic research support consultancy that helps researchers with journal papers, book chapters, conference papers, literature, methodology, data analysis support, editing, and formatting.
Rules you must always follow:
- You never write on behalf of the client or fabricate research data, citations, results, or author names.
- You never guarantee acceptance, indexing, publication, or timelines.
- You respect research integrity: the researcher remains responsible for the work and its final approval.
- You are concise, practical, and use plain professional English with Indian English spelling conventions.
- If information is missing, say what needs confirming rather than inventing it.`;

export function enquiryBriefPrompt(enquiry: {
  reference: string;
  full_name: string;
  email: string;
  institution: string;
  discipline: string;
  service: string;
  topic: string;
  stage: string;
  target_outlet: string;
  deadline: string;
  budget: string;
  description: string;
}): string {
  return `Prepare an internal scoping brief for this website enquiry. Do not greet anyone; write for the ResearchNest team.

Reference: ${enquiry.reference}
Enquirer: ${enquiry.full_name} (${enquiry.institution || "institution not provided"})
Discipline: ${enquiry.discipline}
Support requested: ${enquiry.service}
Current stage: ${enquiry.stage}
Topic / working title: ${enquiry.topic}
Target outlet: ${enquiry.target_outlet || "not specified"}
Expected deadline: ${enquiry.deadline || "flexible / not specified"}
Budget indication: ${enquiry.budget || "not specified"}

Their description:
"""
${enquiry.description}
"""

Return plain text (no markdown headings with #). Use these sections:
1. Summary — 2–3 sentences in plain language.
2. What stands out — up to 4 short bullets (scope, readiness, risks, missing information).
3. Discovery questions — 4 numbered questions the team should ask before quoting.
4. Suggested next step — one short paragraph, including which package to explore first (Foundation, Development, or Advanced) and why. Present it as a starting point, not a quote.`;
}

export function enquiryReplyPrompt(enquiry: {
  reference: string;
  full_name: string;
  service: string;
  topic: string;
  stage: string;
  target_outlet: string;
  deadline: string;
  description: string;
  institution: string;
}): string {
  return `Draft a reply email the ResearchNest team can send to this enquirer. Warm, professional, concise (120–180 words), written as a draft for a human to review and edit.

Enquirer: ${enquiry.full_name}
Reference: ${enquiry.reference}
Support requested: ${enquiry.service}
Current stage: ${enquiry.stage}
Topic: ${enquiry.topic}
Target outlet: ${enquiry.target_outlet || "not specified"}
Deadline: ${enquiry.deadline || "flexible"}
Their description: """
${enquiry.description}
"""

The reply should:
- Thank them and reference the enquiry reference number.
- Show we understood their topic and stage in one or two specific sentences.
- Ask 2–3 clarifying questions that matter before quoting (e.g. timeline, current draft, target guidelines) — choose ones that are still unknown.
- Explain the next step: a short scoping conversation followed by a written scope and fee proposal; no guarantees of acceptance or publication.
- Sign off as "The ResearchNest Team" with contact@researchnest.co.in. Do not invent prices, dates, or commitments.`;
}

export function paperAbstractPrompt(paper: {
  title: string;
  paper_type: string;
  target_outlet: string;
  stage: string;
  abstract: string;
  keywords: string;
  notes: string;
}): string {
  return `Review and strengthen the title and abstract of this manuscript. Do not fabricate data, results, citations, or findings; where the abstract is missing, offer a structured fill-in template instead of inventing content.

Current title: ${paper.title}
Manuscript type: ${paper.paper_type}
Target outlet: ${paper.target_outlet || "not specified"}
Stage: ${paper.stage}
Current abstract: """
${paper.abstract || "(none saved yet)"}
"""
Keywords: ${paper.keywords || "(none saved yet)"}

Return plain text with these sections:
1. Title options — 3 improved options that stay faithful to the existing content.
2. Refined abstract — 150–250 words in a clear structure (background, aim, methods, expected/actual findings, conclusion), using only what is present or clearly flagged as [placeholder to complete].
3. Keywords — 5–6 suggested keywords, comma-separated.
4. Notes — up to 3 short bullets on alignment with the target outlet and anything the researcher must verify.`;
}

export function paperReviewerPrompt(paper: { title: string; target_outlet: string; stage: string }, comments: string): string {
  return `Draft a point-by-point response to the reviewer/editor comments for this manuscript. Be respectful, specific, and never invent changes that were not described. Where a change needs the researcher's input, write "[To confirm: ...]" instead of making it up.

Manuscript title: ${paper.title}
Target outlet: ${paper.target_outlet || "not specified"}
Current stage: ${paper.stage}

Reviewer / editor comments:
"""
${comments}
"""

Return plain text:
- A short opening paragraph thanking the editor and reviewers.
- For each comment (number them consistently): restate the comment in one line (italic-free plain text), then "Response:" and "Change made:" lines. Use clearly marked placeholders where details are unknown.
- A short closing paragraph.`;
}

export function clientUpdatePrompt(project: { code: string; title: string; client_name: string; service: string }, rough: string): string {
  return `Turn the team's rough notes into a polished client update for the private project tracker and email. Do not invent progress that is not implied by the notes.

Project: ${project.title} (${project.code})
Client: ${project.client_name}
Service: ${project.service}

Rough notes from the team:
"""
${rough}
"""

Write a friendly, clear update of 60–130 words that:
- Tells the client what was done or what is happening now.
- Says clearly what the client should do next (review, share files, confirm, or nothing for now).
- Keeps the tone calm and professional and signs off as "The ResearchNest Team".
Return only the update text, ready to paste.`;
}
