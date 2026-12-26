import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { nowIso, oneRow, run, type EnquiryRow } from "@/lib/db";
import { sendEnquiryEmails } from "@/lib/email";
import { newId } from "@/lib/ids";
import { saveUpload } from "@/lib/uploads";
import { enquirySchema, firstError } from "@/lib/validation";

export const runtime = "nodejs";

type RateEntry = { count: number; resetAt: number };
type GlobalWithRate = typeof globalThis & { __rnEnquiryRate?: Map<string, RateEntry> };

function rateMap(): Map<string, RateEntry> {
  const g = globalThis as GlobalWithRate;
  if (!g.__rnEnquiryRate) g.__rnEnquiryRate = new Map();
  return g.__rnEnquiryRate;
}

function rateLimited(ip: string): boolean {
  const map = rateMap();
  const now = Date.now();
  if (map.size > 500) {
    for (const [key, entry] of map) {
      if (now > entry.resetAt) map.delete(key);
    }
  }
  const entry = map.get(ip);
  if (!entry || now > entry.resetAt) {
    map.set(ip, { count: 1, resetAt: now + 10 * 60 * 1000 });
    return false;
  }
  entry.count += 1;
  return entry.count > 6;
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "local";

  if (rateLimited(ip)) {
    return NextResponse.json(
      { ok: false, error: "You've sent several enquiries in a short time. Please wait a few minutes or email us directly." },
      { status: 429 },
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ ok: false, error: "We could not read the form submission. Please try again." }, { status: 400 });
  }

  const raw = (key: string) => {
    const value = formData.get(key);
    return typeof value === "string" ? value : "";
  };

  // Honeypot: real visitors never see or fill this field.
  if (raw("website").trim() !== "") {
    return NextResponse.json({ ok: true, reference: "RN-RECEIVED" });
  }

  const parsed = enquirySchema.safeParse({
    fullName: raw("fullName"),
    email: raw("email"),
    institution: raw("institution"),
    discipline: raw("discipline"),
    service: raw("service"),
    topic: raw("topic"),
    stage: raw("stage"),
    targetOutlet: raw("targetOutlet"),
    deadline: raw("deadline"),
    budget: raw("budget"),
    description: raw("description"),
    consent: raw("consent"),
  });

  if (!parsed.success) {
    const fields = parsed.error.issues.map((issue) => ({
      field: String(issue.path[0] ?? ""),
      message: issue.message,
    }));
    return NextResponse.json(
      { ok: false, error: firstError(parsed.error), fields },
      { status: 422 },
    );
  }

  const input = parsed.data;
  let fileId: number | null = null;
  const uploaded = formData.get("file");
  if (uploaded instanceof File && uploaded.size > 0) {
    if (uploaded.size > 8 * 1024 * 1024) {
      return NextResponse.json({ ok: false, error: "Files must be 8 MB or smaller.", field: "file" }, { status: 422 });
    }
    const stored = await saveUpload(uploaded, "enquiry");
    if (!stored.ok) {
      return NextResponse.json({ ok: false, error: stored.error, field: "file" }, { status: 422 });
    }
    fileId = stored.file.id;
  }

  const now = nowIso();
  const tempReference = `TMP-${newId()}`;
  let enquiryId: number;
  try {
    const inserted = run(
      `INSERT INTO enquiries
        (reference, full_name, email, institution, discipline, service, topic, stage, target_outlet, deadline, budget, description, consent, file_id, status, source, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, 'new', 'website', ?, ?)`,
      tempReference,
      input.fullName,
      input.email,
      input.institution,
      input.discipline,
      input.service,
      input.topic,
      input.stage,
      input.targetOutlet,
      input.deadline,
      input.budget,
      input.description,
      fileId,
      now,
      now,
    );
    enquiryId = inserted.lastId;
    const reference = `RN-${new Date().getFullYear()}-${String(enquiryId).padStart(4, "0")}`;
    run("UPDATE enquiries SET reference = ? WHERE id = ?", reference, enquiryId);
  } catch (error) {
    console.error("[enquiry] failed to save:", error);
    return NextResponse.json(
      { ok: false, error: "Something went wrong while saving your enquiry. Please try again or email us directly." },
      { status: 500 },
    );
  }

  const saved = oneRow<EnquiryRow>("SELECT * FROM enquiries WHERE id = ?", enquiryId);
  if (!saved) {
    return NextResponse.json({ ok: false, error: "Something went wrong while saving your enquiry." }, { status: 500 });
  }

  let emails: Awaited<ReturnType<typeof sendEnquiryEmails>> | null = null;
  try {
    emails = await sendEnquiryEmails(saved, Boolean(fileId));
  } catch (error) {
    // The enquiry is safely stored even if email delivery fails.
    console.error("[enquiry] email dispatch error:", error);
  }

  revalidatePath("/admin");
  revalidatePath("/admin/enquiries");

  return NextResponse.json({
    ok: true,
    reference: saved.reference,
    id: saved.id,
    acknowledgement: emails?.acknowledgement ?? "failed",
  });
}
