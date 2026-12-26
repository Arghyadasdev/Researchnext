import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { UPLOAD_DIR, nowIso, oneRow, run, type FileRow } from "./db";
import { formatBytes } from "./format";

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;

export const ALLOWED_EXTENSIONS = [".pdf", ".doc", ".docx", ".png", ".jpg", ".jpeg"] as const;

const EXT_MIME: Record<string, string> = {
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
};

type UploadSuccess = { ok: true; file: FileRow };
type UploadFailure = { ok: false; error: string };
export type UploadResult = UploadSuccess | UploadFailure;

function matchesSignature(ext: string, buffer: Buffer): boolean {
  switch (ext) {
    case ".pdf":
      return buffer.subarray(0, 5).toString("latin1") === "%PDF-";
    case ".docx":
      return buffer.length > 4 && buffer[0] === 0x50 && buffer[1] === 0x4b && buffer[2] === 0x03 && buffer[3] === 0x04;
    case ".doc":
      return (
        buffer.length > 8 &&
        buffer[0] === 0xd0 &&
        buffer[1] === 0xcf &&
        buffer[2] === 0x11 &&
        buffer[3] === 0xe0 &&
        buffer[4] === 0xa1 &&
        buffer[5] === 0xb1 &&
        buffer[6] === 0x1a &&
        buffer[7] === 0xe1
      );
    case ".png":
      return (
        buffer.length > 8 &&
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47 &&
        buffer[4] === 0x0d &&
        buffer[5] === 0x0a &&
        buffer[6] === 0x1a &&
        buffer[7] === 0x0a
      );
    case ".jpg":
    case ".jpeg":
      return buffer.length > 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    default:
      return false;
  }
}

function cleanOriginalName(name: string): string {
  const base = name.replace(/^.*[\\/]/, "").replace(/[\u0000-\u001f\u007f]/g, "").trim();
  return (base || "document").slice(0, 180);
}

/**
 * Validates and stores an uploaded file outside the public web root.
 * Uses extension + magic-byte checks and randomised stored names.
 */
export async function saveUpload(file: File, kind: "enquiry" | "paper_version"): Promise<UploadResult> {
  if (!(file instanceof File) || !file.name || file.size === 0) {
    return { ok: false, error: "The uploaded file appears to be empty." };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return { ok: false, error: `Files must be ${formatBytes(MAX_UPLOAD_BYTES)} or smaller.` };
  }

  const originalName = cleanOriginalName(file.name);
  const ext = path.extname(originalName).toLowerCase();
  if (!ALLOWED_EXTENSIONS.includes(ext as (typeof ALLOWED_EXTENSIONS)[number])) {
    return { ok: false, error: "Unsupported file type. Please upload a PDF, DOC, DOCX, PNG, or JPG." };
  }

  let buffer: Buffer;
  try {
    buffer = Buffer.from(await file.arrayBuffer());
  } catch {
    return { ok: false, error: "We could not read that file. Please try uploading it again." };
  }

  if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
    return { ok: false, error: "The file size is not valid." };
  }
  if (!matchesSignature(ext, buffer)) {
    return { ok: false, error: "The file content does not match its extension. Please upload a genuine document." };
  }

  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  const storedName = `${randomUUID()}${ext}`;
  const target = path.join(UPLOAD_DIR, storedName);
  fs.writeFileSync(target, buffer);

  const mime = EXT_MIME[ext] ?? "application/octet-stream";
  const result = run(
    "INSERT INTO files (original_name, stored_name, mime_type, size, kind, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    originalName,
    storedName,
    mime,
    buffer.length,
    kind,
    nowIso(),
  );
  const row = oneRow<FileRow>("SELECT * FROM files WHERE id = ?", result.lastId);
  if (!row) {
    fs.rmSync(target, { force: true });
    return { ok: false, error: "We could not store the uploaded file." };
  }
  return { ok: true, file: row };
}

export function getFileRow(id: number): FileRow | undefined {
  return oneRow<FileRow>("SELECT * FROM files WHERE id = ?", id);
}

export function readStoredFile(row: FileRow): Buffer | null {
  const resolved = path.resolve(UPLOAD_DIR, row.stored_name);
  const base = path.resolve(UPLOAD_DIR) + path.sep;
  if (!resolved.startsWith(base)) return null;
  try {
    return fs.readFileSync(resolved);
  } catch {
    return null;
  }
}

export function removeStoredFile(row: FileRow): void {
  const resolved = path.resolve(UPLOAD_DIR, row.stored_name);
  const base = path.resolve(UPLOAD_DIR) + path.sep;
  if (!resolved.startsWith(base)) return;
  try {
    fs.rmSync(resolved, { force: true });
  } catch {
    // File may already be missing; the database record is still cleaned up.
  }
}
