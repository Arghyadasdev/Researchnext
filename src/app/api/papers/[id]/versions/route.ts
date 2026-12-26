import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { nowIso, oneRow, run, type PaperRow, type ProjectRow } from "@/lib/db";
import { paperVersionEmail, sendEmail } from "@/lib/email";
import { saveUpload } from "@/lib/uploads";
import { firstError, versionMetaSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const admin = await getAdmin();
  if (!admin) {
    return NextResponse.json({ ok: false, error: "Please sign in again." }, { status: 401 });
  }

  const { id } = await context.params;
  const paperId = Number(id);
  if (!Number.isFinite(paperId)) {
    return NextResponse.json({ ok: false, error: "Manuscript not found." }, { status: 404 });
  }

  const paper = oneRow<PaperRow>("SELECT * FROM papers WHERE id = ?", paperId);
  if (!paper) {
    return NextResponse.json({ ok: false, error: "Manuscript not found." }, { status: 404 });
  }
  const project = oneRow<ProjectRow>("SELECT * FROM projects WHERE id = ?", paper.project_id);
  if (!project) {
    return NextResponse.json({ ok: false, error: "Project not found." }, { status: 404 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ ok: false, error: "Could not read the upload. Please try again." }, { status: 400 });
  }

  const raw = (key: string) => {
    const value = formData.get(key);
    return typeof value === "string" ? value : "";
  };

  const parsed = versionMetaSchema.safeParse({
    label: raw("label"),
    notes: raw("notes"),
    clientVisible: raw("clientVisible"),
    notify: raw("notify"),
  });
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: firstError(parsed.error) }, { status: 422 });
  }

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ ok: false, error: "Choose a file to upload." }, { status: 422 });
  }

  const stored = await saveUpload(file, "paper_version");
  if (!stored.ok) {
    return NextResponse.json({ ok: false, error: stored.error }, { status: 422 });
  }

  const visible = parsed.data.clientVisible === "on";
  const notify = visible && parsed.data.notify === "on";

  run(
    `INSERT INTO paper_versions (paper_id, file_id, label, notes, client_visible, created_by, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    paperId,
    stored.file.id,
    parsed.data.label,
    parsed.data.notes,
    visible ? 1 : 0,
    admin.name,
    nowIso(),
  );
  run("UPDATE papers SET updated_at = ? WHERE id = ?", nowIso(), paperId);
  run("UPDATE projects SET updated_at = ? WHERE id = ?", nowIso(), project.id);

  revalidatePath("/admin");
  revalidatePath("/admin/papers");
  revalidatePath(`/admin/papers/${paperId}`);
  revalidatePath(`/admin/projects/${project.id}`);
  revalidatePath(`/track/${project.tracking_token}`);

  let message = visible ? "Version uploaded and shared on the client tracker." : "Version uploaded for internal use.";

  if (notify) {
    const email = paperVersionEmail(project, paper, parsed.data.label, parsed.data.notes);
    const result = await sendEmail({
      to: project.client_email,
      toName: project.client_name,
      subject: email.subject,
      html: email.html,
      text: email.text,
      kind: "paper_version",
      projectId: project.id,
      replyTo: process.env.ENQUIRY_NOTIFICATION_EMAIL || undefined,
    });
    if (!result.ok) {
      message = "Version uploaded, but the client email could not be delivered. Check Outbox for details.";
    } else if (result.status === "logged") {
      message = "Version uploaded. Client email is ready in the Outbox (provider not configured).";
    } else {
      message = "Version uploaded and the client has been emailed.";
    }
  }

  return NextResponse.json({ ok: true, message });
}
