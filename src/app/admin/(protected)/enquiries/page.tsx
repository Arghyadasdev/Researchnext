import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Inbox, Search, X } from "lucide-react";
import { ENQUIRY_STATUS_TONES, StatusBadge } from "@/components/ui/StatusBadge";
import {
  ENQUIRY_STATUSES,
  ENQUIRY_STATUS_LABELS,
  SERVICE_KEYS,
  SERVICE_LABELS,
  enquiryStageLabel,
  formatDate,
  initials,
  serviceLabel,
  truncate,
} from "@/lib/format";
import { enquiryStatusCounts, listEnquiries } from "@/lib/queries";

export const metadata: Metadata = { title: "Enquiries" };
export const dynamic = "force-dynamic";

export default async function AdminEnquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const rawStatus = typeof params.status === "string" ? params.status : "all";
  const rawService = typeof params.service === "string" ? params.service : "all";
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const status = (ENQUIRY_STATUSES as readonly string[]).includes(rawStatus) ? rawStatus : "all";
  const service = (SERVICE_KEYS as readonly string[]).includes(rawService) ? rawService : "all";

  const enquiries = listEnquiries({ status, service, q });
  const counts = enquiryStatusCounts();

  const buildStatusHref = (nextStatus: string) => {
    const sp = new URLSearchParams();
    if (nextStatus !== "all") sp.set("status", nextStatus);
    if (service !== "all") sp.set("service", service);
    if (q) sp.set("q", q);
    const qs = sp.toString();
    return `/admin/enquiries${qs ? `?${qs}` : ""}`;
  };

  const hasFilters = status !== "all" || service !== "all" || Boolean(q);

  return (
    <>
      <div className="admin-page-head">
        <div>
          <p className="admin-crumb">Workspace / Enquiries</p>
          <h1>Research enquiries</h1>
          <p className="admin-page-sub">
            Review incoming briefs, record your assessment, and turn the right ones into managed projects.
          </p>
        </div>
        <div className="admin-head-actions">
          <Link href="/contact" target="_blank" className="abtn abtn--secondary">
            Open contact form <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="admin-tabs" role="navigation" aria-label="Filter enquiries by status">
        <Link href={buildStatusHref("all")} className={`admin-tab ${status === "all" ? "is-active" : ""}`}>
          All <span>{counts.all ?? 0}</span>
        </Link>
        {ENQUIRY_STATUSES.map((key) => (
          <Link key={key} href={buildStatusHref(key)} className={`admin-tab ${status === key ? "is-active" : ""}`}>
            {ENQUIRY_STATUS_LABELS[key]} <span>{counts[key] ?? 0}</span>
          </Link>
        ))}
      </div>

      <form className="filter-bar" method="get" action="/admin/enquiries">
        {status !== "all" ? <input type="hidden" name="status" value={status} /> : null}
        <div className="filter-search">
          <Search size={15} aria-hidden="true" />
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Search name, email, reference, or topic…"
            aria-label="Search enquiries"
          />
        </div>
        <select name="service" defaultValue={service} aria-label="Filter by service" className="aselect filter-select">
          <option value="all">All services</option>
          {SERVICE_KEYS.map((key) => (
            <option key={key} value={key}>
              {SERVICE_LABELS[key]}
            </option>
          ))}
        </select>
        <button type="submit" className="abtn abtn--secondary">
          Apply filters
        </button>
        {hasFilters ? (
          <Link href="/admin/enquiries" className="abtn abtn--ghost abtn--sm">
            <X size={14} aria-hidden="true" /> Clear
          </Link>
        ) : null}
        <span className="filter-count">
          {enquiries.length} {enquiries.length === 1 ? "enquiry" : "enquiries"}
        </span>
      </form>

      <div className="acard acard--flush">
        {enquiries.length === 0 ? (
          <div className="aempty aempty--roomy">
            <span className="aempty-icon">
              <Inbox size={24} aria-hidden="true" />
            </span>
            <h3>{hasFilters ? "No enquiries match these filters" : "No enquiries yet"}</h3>
            <p>
              {hasFilters
                ? "Try clearing the search or choosing a different status or service."
                : "When someone submits the contact form, the enquiry will appear here and a notification will be prepared for your team."}
            </p>
            {hasFilters ? (
              <Link href="/admin/enquiries" className="abtn abtn--secondary abtn--sm">
                Clear filters
              </Link>
            ) : (
              <Link href="/contact" target="_blank" className="abtn abtn--secondary abtn--sm">
                Open contact form <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            )}
          </div>
        ) : (
          <>
            <div className="alist-head enquiry-grid">
              <span>Enquirer</span>
              <span>Research brief</span>
              <span>Support &amp; stage</span>
              <span>Received</span>
              <span>Status</span>
              <span aria-hidden="true" />
            </div>
            <ul className="alist">
              {enquiries.map((enquiry) => (
                <li key={enquiry.id}>
                  <Link href={`/admin/enquiries/${enquiry.id}`} className="enquiry-row enquiry-grid">
                    <div className="enquiry-person">
                      <span className="enquiry-avatar">{initials(enquiry.full_name)}</span>
                      <div>
                        <strong>{enquiry.full_name}</strong>
                        <small>{enquiry.email}</small>
                        <span className="enquiry-ref">{enquiry.reference}</span>
                      </div>
                    </div>
                    <div className="enquiry-brief">
                      <strong>{truncate(enquiry.topic, 82)}</strong>
                      <small>{enquiry.institution || "Independent researcher"}</small>
                    </div>
                    <div className="enquiry-support">
                      <span className="cell-primary">{serviceLabel(enquiry.service)}</span>
                      <small>{enquiryStageLabel(enquiry.stage)}</small>
                    </div>
                    <div className="enquiry-received">
                      <span className="cell-primary">{formatDate(enquiry.created_at)}</span>
                      <small>{enquiry.deadline ? `Needed by ${formatDate(enquiry.deadline)}` : "No deadline"}</small>
                    </div>
                    <div className="enquiry-status-cell">
                      <StatusBadge
                        label={ENQUIRY_STATUS_LABELS[enquiry.status as keyof typeof ENQUIRY_STATUS_LABELS] ?? enquiry.status}
                        tone={ENQUIRY_STATUS_TONES[enquiry.status] ?? "neutral"}
                      />
                      {enquiry.project_id ? <small>Project created</small> : null}
                    </div>
                    <span className="row-arrow">
                      <ArrowRight size={16} aria-hidden="true" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      <p className="admin-footnote">
        Showing up to 200 most recent enquiries. Received times are displayed in IST. New enquiries also trigger an email
        notification to your team and an acknowledgement to the researcher.
      </p>
    </>
  );
}
