import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";

export interface AdminRow {
  id: number;
  email: string;
  name: string;
  password_hash: string;
  role: string;
  totp_secret: string;
  totp_enabled: number;
  created_at: string;
}

export interface EnquiryRow {
  id: number;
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
  consent: number;
  file_id: number | null;
  status: string;
  source: string;
  created_at: string;
  updated_at: string;
}

export interface ProjectRow {
  id: number;
  code: string;
  title: string;
  client_name: string;
  client_email: string;
  institution: string;
  discipline: string;
  service: string;
  status: string;
  budget: string;
  start_date: string;
  due_date: string;
  summary: string;
  enquiry_id: number | null;
  tracking_token: string;
  created_at: string;
  updated_at: string;
}

export interface PaperRow {
  id: number;
  project_id: number;
  title: string;
  paper_type: string;
  target_outlet: string;
  stage: string;
  status: string;
  word_count: number;
  due_date: string;
  notes: string;
  abstract: string;
  keywords: string;
  reviewer_comments: string;
  created_at: string;
  updated_at: string;
}

export interface MilestoneRow {
  id: number;
  project_id: number;
  title: string;
  description: string;
  due_date: string;
  status: string;
  client_visible: number;
  sort_order: number;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface MessageRow {
  id: number;
  project_id: number;
  body: string;
  email_client: number;
  created_by: string;
  sender: string;
  client_read_at: string | null;
  admin_read_at: string | null;
  created_at: string;
}

export interface NoteRow {
  id: number;
  enquiry_id: number | null;
  project_id: number | null;
  paper_id: number | null;
  author: string;
  body: string;
  created_at: string;
}

export interface FileRow {
  id: number;
  original_name: string;
  stored_name: string;
  mime_type: string;
  size: number;
  kind: string;
  created_at: string;
}

export interface PaperVersionRow {
  id: number;
  paper_id: number;
  file_id: number;
  label: string;
  notes: string;
  client_visible: number;
  created_by: string;
  created_at: string;
}

export interface EmailRow {
  id: number;
  to_email: string;
  to_name: string;
  subject: string;
  html: string;
  text: string;
  status: string;
  provider: string;
  provider_id: string;
  error: string;
  kind: string;
  enquiry_id: number | null;
  project_id: number | null;
  created_at: string;
}

export interface ProposalRow {
  id: number;
  project_id: number;
  number: string;
  title: string;
  scope: string;
  deliverables: string;
  amount: number;
  tax_note: string;
  valid_until: string;
  notes: string;
  status: string;
  sent_at: string | null;
  responded_at: string | null;
  responded_by: string;
  response_note: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface InvoiceRow {
  id: number;
  project_id: number;
  proposal_id: number | null;
  number: string;
  title: string;
  description: string;
  amount: number;
  tax_note: string;
  due_date: string;
  status: string;
  issued_at: string | null;
  paid_at: string | null;
  payment_method: string;
  payment_reference: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface ApprovalRow {
  id: number;
  project_id: number;
  target_type: string;
  target_id: number;
  decision: string;
  comment: string;
  actor: string;
  created_at: string;
}

export interface ActivityRow {
  id: number;
  admin_id: number | null;
  admin_name: string;
  action: string;
  entity_type: string;
  entity_id: number | null;
  summary: string;
  meta: string;
  created_at: string;
}

export const DATA_DIR = process.env.RN_DATA_DIR || path.join(process.cwd(), "data");
export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");

const SCHEMA = `
CREATE TABLE IF NOT EXISTS admins (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'owner',
  totp_secret TEXT NOT NULL DEFAULT '',
  totp_enabled INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  admin_id INTEGER NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS files (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  original_name TEXT NOT NULL,
  stored_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size INTEGER NOT NULL,
  kind TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS enquiries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reference TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  institution TEXT NOT NULL DEFAULT '',
  discipline TEXT NOT NULL,
  service TEXT NOT NULL,
  topic TEXT NOT NULL,
  stage TEXT NOT NULL,
  target_outlet TEXT NOT NULL DEFAULT '',
  deadline TEXT NOT NULL DEFAULT '',
  budget TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL,
  consent INTEGER NOT NULL DEFAULT 0,
  file_id INTEGER REFERENCES files(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'new',
  source TEXT NOT NULL DEFAULT 'website',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS projects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  client_name TEXT NOT NULL,
  client_email TEXT NOT NULL,
  institution TEXT NOT NULL DEFAULT '',
  discipline TEXT NOT NULL DEFAULT '',
  service TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'discovery',
  budget TEXT NOT NULL DEFAULT '',
  start_date TEXT NOT NULL DEFAULT '',
  due_date TEXT NOT NULL DEFAULT '',
  summary TEXT NOT NULL DEFAULT '',
  enquiry_id INTEGER REFERENCES enquiries(id) ON DELETE SET NULL,
  tracking_token TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS papers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  paper_type TEXT NOT NULL DEFAULT 'journal',
  target_outlet TEXT NOT NULL DEFAULT '',
  stage TEXT NOT NULL DEFAULT 'idea',
  status TEXT NOT NULL DEFAULT 'active',
  word_count INTEGER NOT NULL DEFAULT 0,
  due_date TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  abstract TEXT NOT NULL DEFAULT '',
  keywords TEXT NOT NULL DEFAULT '',
  reviewer_comments TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS milestones (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  due_date TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending',
  client_visible INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0,
  completed_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  email_client INTEGER NOT NULL DEFAULT 0,
  created_by TEXT NOT NULL,
  sender TEXT NOT NULL DEFAULT 'team',
  client_read_at TEXT,
  admin_read_at TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS notes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  enquiry_id INTEGER REFERENCES enquiries(id) ON DELETE CASCADE,
  project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
  paper_id INTEGER REFERENCES papers(id) ON DELETE CASCADE,
  author TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS paper_versions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  paper_id INTEGER NOT NULL REFERENCES papers(id) ON DELETE CASCADE,
  file_id INTEGER NOT NULL REFERENCES files(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  client_visible INTEGER NOT NULL DEFAULT 1,
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS emails (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  to_email TEXT NOT NULL,
  to_name TEXT NOT NULL DEFAULT '',
  subject TEXT NOT NULL,
  html TEXT NOT NULL,
  text TEXT NOT NULL,
  status TEXT NOT NULL,
  provider TEXT NOT NULL DEFAULT 'outbox',
  provider_id TEXT NOT NULL DEFAULT '',
  error TEXT NOT NULL DEFAULT '',
  kind TEXT NOT NULL DEFAULT 'general',
  enquiry_id INTEGER REFERENCES enquiries(id) ON DELETE SET NULL,
  project_id INTEGER REFERENCES projects(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS proposals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  number TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  scope TEXT NOT NULL DEFAULT '',
  deliverables TEXT NOT NULL DEFAULT '',
  amount INTEGER NOT NULL DEFAULT 0,
  tax_note TEXT NOT NULL DEFAULT '',
  valid_until TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft',
  sent_at TEXT,
  responded_at TEXT,
  responded_by TEXT NOT NULL DEFAULT '',
  response_note TEXT NOT NULL DEFAULT '',
  created_by TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS invoices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  proposal_id INTEGER REFERENCES proposals(id) ON DELETE SET NULL,
  number TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  amount INTEGER NOT NULL DEFAULT 0,
  tax_note TEXT NOT NULL DEFAULT '',
  due_date TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft',
  issued_at TEXT,
  paid_at TEXT,
  payment_method TEXT NOT NULL DEFAULT '',
  payment_reference TEXT NOT NULL DEFAULT '',
  created_by TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS approvals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  target_type TEXT NOT NULL,
  target_id INTEGER NOT NULL,
  decision TEXT NOT NULL,
  comment TEXT NOT NULL DEFAULT '',
  actor TEXT NOT NULL DEFAULT 'Client',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS activities (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  admin_id INTEGER,
  admin_name TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id INTEGER,
  summary TEXT NOT NULL,
  meta TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_enquiries_status ON enquiries(status);
CREATE INDEX IF NOT EXISTS idx_enquiries_created ON enquiries(created_at);
CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);
CREATE INDEX IF NOT EXISTS idx_papers_project ON papers(project_id);
CREATE INDEX IF NOT EXISTS idx_milestones_project ON milestones(project_id);
CREATE INDEX IF NOT EXISTS idx_messages_project ON messages(project_id);
CREATE INDEX IF NOT EXISTS idx_notes_enquiry ON notes(enquiry_id);
CREATE INDEX IF NOT EXISTS idx_notes_project ON notes(project_id);
CREATE INDEX IF NOT EXISTS idx_notes_paper ON notes(paper_id);
CREATE INDEX IF NOT EXISTS idx_versions_paper ON paper_versions(paper_id);
CREATE INDEX IF NOT EXISTS idx_emails_created ON emails(created_at);
CREATE INDEX IF NOT EXISTS idx_proposals_project ON proposals(project_id);
CREATE INDEX IF NOT EXISTS idx_invoices_project ON invoices(project_id);
CREATE INDEX IF NOT EXISTS idx_approvals_project ON approvals(project_id);
CREATE INDEX IF NOT EXISTS idx_activities_created ON activities(created_at);
CREATE INDEX IF NOT EXISTS idx_emails_project ON emails(project_id);
`;

// Columns added after the initial release. Fresh databases already have them via
// SCHEMA; existing databases are upgraded in place so no data is lost.
const COLUMN_MIGRATIONS: Array<{ table: string; column: string; ddl: string }> = [
  { table: "admins", column: "role", ddl: "ALTER TABLE admins ADD COLUMN role TEXT NOT NULL DEFAULT 'owner'" },
  { table: "admins", column: "totp_secret", ddl: "ALTER TABLE admins ADD COLUMN totp_secret TEXT NOT NULL DEFAULT ''" },
  { table: "admins", column: "totp_enabled", ddl: "ALTER TABLE admins ADD COLUMN totp_enabled INTEGER NOT NULL DEFAULT 0" },
  { table: "papers", column: "abstract", ddl: "ALTER TABLE papers ADD COLUMN abstract TEXT NOT NULL DEFAULT ''" },
  { table: "papers", column: "keywords", ddl: "ALTER TABLE papers ADD COLUMN keywords TEXT NOT NULL DEFAULT ''" },
  { table: "papers", column: "reviewer_comments", ddl: "ALTER TABLE papers ADD COLUMN reviewer_comments TEXT NOT NULL DEFAULT ''" },
  { table: "messages", column: "sender", ddl: "ALTER TABLE messages ADD COLUMN sender TEXT NOT NULL DEFAULT 'team'" },
  { table: "messages", column: "client_read_at", ddl: "ALTER TABLE messages ADD COLUMN client_read_at TEXT" },
  { table: "messages", column: "admin_read_at", ddl: "ALTER TABLE messages ADD COLUMN admin_read_at TEXT" },
];

function migrateColumns(db: DatabaseSync): void {
  for (const migration of COLUMN_MIGRATIONS) {
    const columns = db.prepare(`PRAGMA table_info(${migration.table})`).all() as unknown as Array<{ name: string }>;
    if (!columns.some((column) => column.name === migration.column)) {
      db.exec(migration.ddl);
    }
  }
}

type GlobalWithDb = typeof globalThis & { __rnDb?: DatabaseSync };

function createDb(): DatabaseSync {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  const db = new DatabaseSync(path.join(DATA_DIR, "researchnest.db"));
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec("PRAGMA busy_timeout = 5000;");
  db.exec(SCHEMA);
  migrateColumns(db);
  // Always ensure columns exist - run migrations even on existing DB
  // This is safe because migrateColumns checks if column exists before adding
  return db;
}

export function getDb(): DatabaseSync {
  const g = globalThis as GlobalWithDb;
  if (!g.__rnDb) {
    g.__rnDb = createDb();
  }
  return g.__rnDb;
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function allRows<T>(sql: string, ...params: Array<string | number | null>): T[] {
  return getDb().prepare(sql).all(...params) as unknown as T[];
}

export function oneRow<T>(sql: string, ...params: Array<string | number | null>): T | undefined {
  return getDb().prepare(sql).get(...params) as unknown as T | undefined;
}

export function run(sql: string, ...params: Array<string | number | null>): { changes: number; lastId: number } {
  const result = getDb().prepare(sql).run(...params);
  return {
    changes: Number(result.changes),
    lastId: Number(result.lastInsertRowid),
  };
}
