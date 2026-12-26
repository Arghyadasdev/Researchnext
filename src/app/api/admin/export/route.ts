import { NextResponse, type NextRequest } from "next/server";
import { logActivity } from "@/lib/activity";
import { getAdmin } from "@/lib/auth";
import { allRows } from "@/lib/db";
import {
  ENQUIRY_STATUS_LABELS,
  INVOICE_STATUS_LABELS,
  PAPER_STAGE_LABELS,
  PAPER_STATUS_LABELS,
  PAPER_TYPE_LABELS,
  PROPOSAL_STATUS_LABELS,
  PROJECT_STATUS_LABELS,
  enquiryStageLabel,
  formatDateTime,
  serviceLabel,
  type EnquiryStatus,
  type InvoiceStatus,
  type PaperStage,
  type PaperStatus,
  type PaperType,
  type ProposalStatus,
  type ProjectStatus,
} from "@/lib/format";
import { listEnquiries, listPapers, listProjects } from "@/lib/queries";

export const dynamic = "force-dynamic";

type Cell = string | number | null | undefined;

function csvCell(value: Cell): string {
  const text = String(value ?? "").replace(/\r?\n/g, " ").replace(/\s+/g, " ").trim();
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function toCsv(headers: string[], rows: Cell[][]): string {
  return `\uFEFF${[headers, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n")}\r\n`;
}

const EXPORTS: Record<string, string> = {
  enquiries: "enquiries",
  projects: "projects",
  papers: "manuscripts",
  invoices: "invoices",
  proposals: "proposals",
  activity: "activity",
};

export async function GET(request: NextRequest) {
  const admin = await getAdmin();
  if (!admin) {
    return NextResponse.json({ ok: false, error: "Sign in to export workspace data." }, { status: 401 });
  }

  const sp = request.nextUrl.searchParams;
  const type = sp.get("type") || "enquiries";
  if (!EXPORTS[type]) {
    return NextResponse.json({ ok: false, error: "Unknown export type." }, { status: 400 });
  }

  let csv = "";

  if (type === "enquiries") {
    const status = sp.get("status") || "all";
    const serviceKey = sp.get("service") || "all";
    const rows = listEnquiries({ status, service: serviceKey, q: sp.get("q") || "", sort: "newest" });
    csv = toCsv(
      [
        "Reference", "Full name", "Email", "Institution", "Discipline", "Service", "Research stage", "Topic",
        "Target outlet", "Deadline", "Budget", "Status", "Received (IST)", "Project code", "Description",
      ],
      rows.map((row) => {
        const full = allRows<{ description: string; target_outlet: string }>(
          "SELECT description, target_outlet FROM enquiries WHERE id = ?",
          row.id,
        )[0];
        const projectCode = row.project_id
          ? allRows<{ code: string }>("SELECT code FROM projects WHERE id = ?", row.project_id)[0]?.code ?? ""
          : "";
        return [
          row.reference,
          row.full_name,
          row.email,
          row.institution,
          row.discipline,
          serviceLabel(row.service),
          enquiryStageLabel(row.stage),
          row.topic,
          full?.target_outlet ?? "",
          row.deadline,
          row.budget,
          ENQUIRY_STATUS_LABELS[row.status as EnquiryStatus] ?? row.status,
          formatDateTime(row.created_at),
          projectCode,
          full?.description ?? "",
        ];
      }),
    );
  } else if (type === "projects") {
    const rows = listProjects({});
    csv = toCsv(
      ["Code", "Title", "Client", "Client email", "Institution", "Discipline", "Service", "Status", "Budget", "Start date", "Due date", "Milestones done", "Milestones total", "Manuscripts", "Created", "Updated"],
      rows.map((row) => [
        row.code,
        row.title,
        row.client_name,
        row.client_email,
        row.institution,
        row.discipline,
        serviceLabel(row.service),
        PROJECT_STATUS_LABELS[row.status as ProjectStatus] ?? row.status,
        row.budget,
        row.start_date,
        row.due_date,
        row.completed_milestones,
        row.total_milestones,
        row.paper_count,
        formatDateTime(row.created_at),
        formatDateTime(row.updated_at),
      ]),
    );
  } else if (type === "papers") {
    const rows = listPapers({});
    csv = toCsv(
      ["Title", "Project code", "Project title", "Client", "Type", "Target outlet", "Stage", "Status", "Word count", "Target date", "Versions", "Keywords", "Updated"],
      rows.map((row) => [
        row.title,
        row.project_code,
        row.project_title,
        row.client_name,
        PAPER_TYPE_LABELS[row.paper_type as PaperType] ?? row.paper_type,
        row.target_outlet,
        PAPER_STAGE_LABELS[row.stage as PaperStage] ?? row.stage,
        PAPER_STATUS_LABELS[row.status as PaperStatus] ?? row.status,
        row.word_count,
        row.due_date,
        row.version_count,
        row.keywords,
        formatDateTime(row.updated_at),
      ]),
    );
  } else if (type === "invoices") {
    const rows = allRows<{
      number: string; title: string; project_code: string; client_name: string; amount: number; tax_note: string;
      status: string; due_date: string; issued_at: string | null; paid_at: string | null; payment_method: string;
      payment_reference: string; created_at: string;
    }>(
      `SELECT i.number, i.title, i.amount, i.tax_note, i.status, i.due_date, i.issued_at, i.paid_at,
              i.payment_method, i.payment_reference, i.created_at,
              p.code AS project_code, p.client_name
         FROM invoices i JOIN projects p ON p.id = i.project_id
        ORDER BY i.created_at DESC, i.id DESC`,
    );
    csv = toCsv(
      ["Invoice", "Title", "Project code", "Client", "Amount (INR)", "Tax note", "Status", "Due date", "Issued", "Paid on", "Payment mode", "Payment reference", "Created"],
      rows.map((row) => [
        row.number,
        row.title,
        row.project_code,
        row.client_name,
        row.amount,
        row.tax_note,
        INVOICE_STATUS_LABELS[row.status as InvoiceStatus] ?? row.status,
        row.due_date,
        row.issued_at ? formatDateTime(row.issued_at) : "",
        row.paid_at ? formatDateTime(row.paid_at) : "",
        row.payment_method,
        row.payment_reference,
        formatDateTime(row.created_at),
      ]),
    );
  } else if (type === "proposals") {
    const rows = allRows<{
      number: string; title: string; project_code: string; client_name: string; amount: number; status: string;
      valid_until: string; sent_at: string | null; responded_at: string | null; responded_by: string; response_note: string; created_at: string;
    }>(
      `SELECT pr.number, pr.title, pr.amount, pr.status, pr.valid_until, pr.sent_at, pr.responded_at, pr.responded_by,
              pr.response_note, pr.created_at, p.code AS project_code, p.client_name
         FROM proposals pr JOIN projects p ON p.id = pr.project_id
        ORDER BY pr.created_at DESC, pr.id DESC`,
    );
    csv = toCsv(
      ["Proposal", "Title", "Project code", "Client", "Fee (INR)", "Status", "Valid until", "Sent", "Responded", "Responded by", "Client note", "Created"],
      rows.map((row) => [
        row.number,
        row.title,
        row.project_code,
        row.client_name,
        row.amount,
        PROPOSAL_STATUS_LABELS[row.status as ProposalStatus] ?? row.status,
        row.valid_until,
        row.sent_at ? formatDateTime(row.sent_at) : "",
        row.responded_at ? formatDateTime(row.responded_at) : "",
        row.responded_by,
        row.response_note,
        formatDateTime(row.created_at),
      ]),
    );
  } else {
    const rows = allRows<{
      admin_name: string; action: string; entity_type: string; summary: string; created_at: string;
    }>("SELECT admin_name, action, entity_type, summary, created_at FROM activities ORDER BY created_at DESC, id DESC LIMIT 5000");
    csv = toCsv(
      ["When (IST)", "Who", "Action", "Area", "Summary"],
      rows.map((row) => [formatDateTime(row.created_at), row.admin_name, row.action, row.entity_type, row.summary]),
    );
  }

  const stamp = new Date().toISOString().slice(0, 10);
  logActivity({
    adminId: admin.id,
    adminName: admin.name,
    action: "data.export",
    entityType: "export",
    entityId: null,
    summary: `Exported ${EXPORTS[type]} to CSV`,
  });

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="researchnest-${EXPORTS[type]}-${stamp}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
