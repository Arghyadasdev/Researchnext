import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, FileSignature, FileText, FolderKanban, Inbox, Mail, ReceiptText, Search } from "lucide-react";
import { globalSearch } from "@/lib/queries";
import { formatINR, proposalStatusLabel, invoiceStatusLabel, projectStatusLabel } from "@/lib/format";

export const metadata: Metadata = { title: "Search" };
export const dynamic = "force-dynamic";

const EXAMPLES = ["proposal", "overdue", "journal", "conference", "draft", "RNP"];

export default async function AdminSearchPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 120) : "";
  const results = q.length >= 2 ? globalSearch(q) : null;
  const total = results
    ? results.enquiries.length +
      results.projects.length +
      results.papers.length +
      results.proposals.length +
      results.invoices.length +
      results.emails.length
    : 0;

  return (
    <>
      <div className="admin-page-head">
        <div>
          <p className="admin-crumb">Workspace / Search</p>
          <h1>Search the workspace</h1>
          <p className="admin-page-sub">
            Find enquiries, projects, manuscripts, proposals, invoices, and sent emails from one place.
          </p>
        </div>
      </div>

      <form className="gs-form" method="get" action="/admin/search" role="search">
        <Search size={19} aria-hidden="true" />
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Search by name, reference, topic, project code, invoice number…"
          aria-label="Search the workspace"
          autoFocus
          autoComplete="off"
        />
        <button type="submit" className="abtn abtn--primary">Search</button>
      </form>

      {!results ? (
        <div className="acard">
          <div className="acard-body gs-hints">
            <p className="amuted">
              Type at least two characters. Try one of these:
            </p>
            <div className="gs-example-row">
              {EXAMPLES.map((example) => (
                <Link key={example} href={`/admin/search?q=${encodeURIComponent(example)}`} className="gs-chip">
                  {example}
                </Link>
              ))}
            </div>
          </div>
        </div>
      ) : total === 0 ? (
        <div className="acard">
          <div className="aempty aempty--roomy">
            <span className="aempty-icon"><Search size={24} aria-hidden="true" /></span>
            <h3>No matches for “{q}”</h3>
            <p>Check the spelling, try a shorter phrase, or search by reference number or project code.</p>
          </div>
        </div>
      ) : (
        <>
          <p className="gs-summary">
            <strong>{total}</strong> {total === 1 ? "match" : "matches"} for “{q}”
          </p>

          {results.enquiries.length > 0 ? (
            <section className="acard">
              <div className="acard-head">
                <div>
                  <h2><Inbox size={17} aria-hidden="true" /> Enquiries</h2>
                  <p>{results.enquiries.length} matching brief{results.enquiries.length === 1 ? "" : "s"}.</p>
                </div>
              </div>
              <ul className="gs-list">
                {results.enquiries.map((item) => (
                  <li key={item.id}>
                    <Link href={`/admin/enquiries/${item.id}`} className="gs-row">
                      <div>
                        <strong>{item.full_name} <span className="enquiry-ref">{item.reference}</span></strong>
                        <small>{item.topic} · {item.email}</small>
                      </div>
                      <span className="admin-tag">{item.status}</span>
                      <ArrowRight size={15} aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {results.projects.length > 0 ? (
            <section className="acard">
              <div className="acard-head">
                <div>
                  <h2><FolderKanban size={17} aria-hidden="true" /> Projects</h2>
                  <p>{results.projects.length} matching project{results.projects.length === 1 ? "" : "s"}.</p>
                </div>
              </div>
              <ul className="gs-list">
                {results.projects.map((item) => (
                  <li key={item.id}>
                    <Link href={`/admin/projects/${item.id}`} className="gs-row">
                      <div>
                        <strong>{item.title} <span className="enquiry-ref">{item.code}</span></strong>
                        <small>{item.client_name} · {item.client_email}</small>
                      </div>
                      <span className="admin-tag">{projectStatusLabel(item.status)}</span>
                      <ArrowRight size={15} aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {results.papers.length > 0 ? (
            <section className="acard">
              <div className="acard-head">
                <div>
                  <h2><FileText size={17} aria-hidden="true" /> Manuscripts</h2>
                  <p>{results.papers.length} matching manuscript{results.papers.length === 1 ? "" : "s"}.</p>
                </div>
              </div>
              <ul className="gs-list">
                {results.papers.map((item) => (
                  <li key={item.id}>
                    <Link href={`/admin/papers/${item.id}`} className="gs-row">
                      <div>
                        <strong>{item.title}</strong>
                        <small>{item.project_code} · {item.target_outlet || "No target outlet yet"} · {item.stage.replace(/_/g, " ")}</small>
                      </div>
                      <ArrowRight size={15} aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {results.proposals.length > 0 ? (
            <section className="acard">
              <div className="acard-head">
                <div>
                  <h2><FileSignature size={17} aria-hidden="true" /> Proposals</h2>
                  <p>{results.proposals.length} matching proposal{results.proposals.length === 1 ? "" : "s"}.</p>
                </div>
              </div>
              <ul className="gs-list">
                {results.proposals.map((item) => (
                  <li key={item.id}>
                    <Link href={`/admin/projects/${item.project_id}#billing`} className="gs-row">
                      <div>
                        <strong>{item.title} <span className="enquiry-ref">{item.number}</span></strong>
                        <small>Project {item.project_code}</small>
                      </div>
                      <span className="admin-tag">{proposalStatusLabel(item.status)}</span>
                      <ArrowRight size={15} aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {results.invoices.length > 0 ? (
            <section className="acard">
              <div className="acard-head">
                <div>
                  <h2><ReceiptText size={17} aria-hidden="true" /> Invoices</h2>
                  <p>{results.invoices.length} matching invoice{results.invoices.length === 1 ? "" : "s"}.</p>
                </div>
              </div>
              <ul className="gs-list">
                {results.invoices.map((item) => (
                  <li key={item.id}>
                    <Link href={`/admin/projects/${item.project_id}#billing`} className="gs-row">
                      <div>
                        <strong>{item.title} <span className="enquiry-ref">{item.number}</span></strong>
                        <small>Project {item.project_code}</small>
                      </div>
                      <span className="admin-tag">{invoiceStatusLabel(item.status)}</span>
                      <ArrowRight size={15} aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {results.emails.length > 0 ? (
            <section className="acard">
              <div className="acard-head">
                <div>
                  <h2><Mail size={17} aria-hidden="true" /> Emails</h2>
                  <p>{results.emails.length} matching message{results.emails.length === 1 ? "" : "s"} in the outbox.</p>
                </div>
              </div>
              <ul className="gs-list">
                {results.emails.map((item) => (
                  <li key={item.id}>
                    <Link href={`/admin/outbox/${item.id}`} className="gs-row">
                      <div>
                        <strong>{item.subject}</strong>
                        <small>To {item.to_email}</small>
                      </div>
                      <span className="admin-tag">{item.status}</span>
                      <ArrowRight size={15} aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </>
      )}
    </>
  );
}
