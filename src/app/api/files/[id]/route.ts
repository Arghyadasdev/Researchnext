import { getAdmin } from "@/lib/auth";
import { oneRow } from "@/lib/db";
import { getFileRow, readStoredFile } from "@/lib/uploads";

export const runtime = "nodejs";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const fileId = Number(id);
  if (!Number.isFinite(fileId) || fileId <= 0) {
    return new Response("Not found", { status: 404 });
  }

  const url = new URL(request.url);
  const token = url.searchParams.get("token") || "";

  const admin = await getAdmin();
  let authorised = Boolean(admin);

  if (!authorised && token) {
    const shared = oneRow<{ id: number }>(
      `SELECT v.id
         FROM paper_versions v
         JOIN papers p ON p.id = v.paper_id
         JOIN projects pr ON pr.id = p.project_id
        WHERE v.file_id = ? AND v.client_visible = 1 AND pr.tracking_token = ?
        LIMIT 1`,
      fileId,
      token,
    );
    authorised = Boolean(shared);
  }

  // Return 404 for both missing and unauthorised files so private file IDs are not exposed.
  if (!authorised) {
    return new Response("Not found", { status: 404 });
  }

  const file = getFileRow(fileId);
  if (!file) return new Response("Not found", { status: 404 });

  const buffer = readStoredFile(file);
  if (!buffer) return new Response("File is no longer available", { status: 404 });

  const asciiName = file.original_name.replace(/[^\x20-\x7e]/g, "_").replace(/["\\]/g, "_");
  return new Response(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": file.mime_type,
      "Content-Length": String(buffer.length),
      "Content-Disposition": `attachment; filename="${asciiName}"; filename*=UTF-8''${encodeURIComponent(file.original_name)}`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
