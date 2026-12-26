import { randomBytes, createHash, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { allRows, oneRow, run, nowIso, type AdminRow } from "./db";
import type { AdminRole } from "./format";

const SESSION_COOKIE = "rn_session";
const SESSION_DAYS = 7;
const DEFAULT_ADMIN_EMAIL = "admin@researchnest.co.in";
const DEFAULT_ADMIN_PASSWORD = "ResearchNest@2026";

export interface SessionAdmin {
  id: number;
  email: string;
  name: string;
  role: string;
}

export function isOwner(admin: { role?: string } | null | undefined): boolean {
  return admin?.role === "owner";
}

type LoginAttempt = { count: number; resetAt: number };
type GlobalWithLimiter = typeof globalThis & { __rnLoginAttempts?: Map<string, LoginAttempt> };

function limiter(): Map<string, LoginAttempt> {
  const g = globalThis as GlobalWithLimiter;
  if (!g.__rnLoginAttempts) g.__rnLoginAttempts = new Map();
  return g.__rnLoginAttempts;
}

export function loginBlocked(key: string): boolean {
  const entry = limiter().get(key);
  if (!entry) return false;
  if (Date.now() > entry.resetAt) {
    limiter().delete(key);
    return false;
  }
  return entry.count >= 6;
}

export function recordLoginFailure(key: string): void {
  const current = limiter().get(key);
  if (!current || Date.now() > current.resetAt) {
    limiter().set(key, { count: 1, resetAt: Date.now() + 15 * 60 * 1000 });
  } else {
    current.count += 1;
  }
}

export function clearLoginFailures(key: string): void {
  limiter().delete(key);
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split(":");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, expectedHex] = parts;
  try {
    const expected = Buffer.from(expectedHex, "hex");
    const actual = scryptSync(password, salt, 64);
    return expected.length === actual.length && timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}

/** Creates the first admin account (workspace owner) from environment variables when none exists. */
export function ensureSeedAdmin(): void {
  const existing = oneRow<{ count: number }>("SELECT COUNT(*) AS count FROM admins");
  if ((existing?.count ?? 0) > 0) return;

  const email = (process.env.ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL).trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || DEFAULT_ADMIN_PASSWORD;
  const name = (process.env.ADMIN_NAME || "ResearchNest Team").trim();

  run(
    "INSERT INTO admins (email, name, password_hash, role, created_at) VALUES (?, ?, ?, 'owner', ?)",
    email,
    name,
    hashPassword(password),
    nowIso(),
  );
}

export function findAdminByEmail(email: string): AdminRow | undefined {
  return oneRow<AdminRow>("SELECT * FROM admins WHERE email = ?", email.trim().toLowerCase());
}

export function getAdminById(id: number): AdminRow | undefined {
  return oneRow<AdminRow>("SELECT * FROM admins WHERE id = ?", id);
}

export function listAdmins(): Array<AdminRow & { open_sessions: number }> {
  return allRows<AdminRow & { open_sessions: number }>(
    `SELECT a.*, (SELECT COUNT(*) FROM sessions s WHERE s.admin_id = a.id AND s.expires_at > ?) AS open_sessions
       FROM admins a ORDER BY a.created_at ASC, a.id ASC`,
    nowIso(),
  );
}

export function countOwners(): number {
  return Number(oneRow<{ c: number }>("SELECT COUNT(*) AS c FROM admins WHERE role = 'owner'")?.c ?? 0);
}

export function createAdmin(input: { name: string; email: string; password: string; role: AdminRole }): number {
  const inserted = run(
    "INSERT INTO admins (email, name, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)",
    input.email.trim().toLowerCase(),
    input.name.trim(),
    hashPassword(input.password),
    input.role,
    nowIso(),
  );
  return inserted.lastId;
}

export function updateAdminRole(id: number, role: AdminRole): void {
  run("UPDATE admins SET role = ? WHERE id = ?", role, id);
}

export function deleteAdminAccount(id: number): void {
  run("DELETE FROM sessions WHERE admin_id = ?", id);
  run("DELETE FROM admins WHERE id = ?", id);
}

export function updateAdminPassword(id: number, password: string, keepSessionTokenHash?: string): void {
  run("UPDATE admins SET password_hash = ? WHERE id = ?", hashPassword(password), id);
  if (keepSessionTokenHash) {
    run("DELETE FROM sessions WHERE admin_id = ? AND id != ?", id, keepSessionTokenHash);
  } else {
    run("DELETE FROM sessions WHERE admin_id = ?", id);
  }
}

export function setTotpPending(id: number, secret: string): void {
  run("UPDATE admins SET totp_secret = ?, totp_enabled = 0 WHERE id = ?", secret, id);
}

export function enableTotp(id: number): void {
  run("UPDATE admins SET totp_enabled = 1 WHERE id = ?", id);
}

export function disableTotp(id: number): void {
  run("UPDATE admins SET totp_secret = '', totp_enabled = 0 WHERE id = ?", id);
}

export function sessionTokenHash(token: string): string {
  return hashToken(token);
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function createSession(adminId: number): Promise<void> {
  const token = randomBytes(32).toString("base64url");
  const expires = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  run(
    "INSERT INTO sessions (id, admin_id, expires_at, created_at) VALUES (?, ?, ?, ?)",
    hashToken(token),
    adminId,
    expires.toISOString(),
    nowIso(),
  );
  run("DELETE FROM sessions WHERE expires_at < ?", nowIso());

  // Only mark the cookie Secure when the public site URL is HTTPS, so local
  // production builds served over http://localhost still allow sign-in.
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "").trim().toLowerCase();

  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: siteUrl.startsWith("https://"),
    path: "/",
    expires,
  });
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    run("DELETE FROM sessions WHERE id = ?", hashToken(token));
  }
  store.delete(SESSION_COOKIE);
}

export async function getAdmin(): Promise<SessionAdmin | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const row = oneRow<{ id: number; email: string; name: string; role: string; expires_at: string }>(
    `SELECT a.id, a.email, a.name, a.role, s.expires_at
       FROM sessions s JOIN admins a ON a.id = s.admin_id
      WHERE s.id = ?`,
    hashToken(token),
  );
  if (!row || row.expires_at <= nowIso()) return null;
  return { id: row.id, email: row.email, name: row.name, role: row.role };
}

export async function requireAdmin(): Promise<SessionAdmin> {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

/** Returns the signed-in admin only when they are the workspace owner. */
export async function requireOwner(): Promise<SessionAdmin | null> {
  const admin = await getAdmin();
  if (!admin || !isOwner(admin)) return null;
  return admin;
}

export async function getSessionTokenHash(): Promise<string | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  return token ? hashToken(token) : null;
}
