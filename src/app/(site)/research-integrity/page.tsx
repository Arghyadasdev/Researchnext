import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CheckCircle2, ShieldCheck, X } from "lucide-react";
import { CtaBand } from "@/components/site/CtaBand";
import { PageHero } from "@/components/site/PageHero";
import { INTEGRITY_PRINCIPLES, WHAT_WE_DO_NOT_OFFER } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Research Integrity Policy",
  description:
    "ResearchNest's commitment to responsible scholarly work: originality, accurate evidence, transparent authorship, researcher accountability, ethical approvals, confidentiality, and no publication guarantees.",
  path: "/research-integrity",
});

const weDo = [
  "Provide research guidance, structured editing, analysis support, formatting, reference checks, and publication-readiness assistance within an agreed scope.",
  "Base work on genuine sources, accurate records, researcher-provided data, and transparent contributions.",
  "Confirm scope, deliverables, exclusions, timeline, and fees in writing before work begins.",
  "Ask the researcher to verify evidence, interpretations, analyses, and final manuscripts before submission.",
  "Flag concerns early when a request would conflict with responsible research practice or publication ethics.",
];

const weDoNot = [
  "Fabricate, falsify, or misleadingly alter data, results, images, or references.",
  "Write or present another person's work as original, or help disguise plagiarism.",
  "Offer purchased authorship, impersonation, or undisclosed ghostwriting.",
  "Promise journal acceptance, indexing, citations, or peer-review outcomes.",
  "Submit on your behalf without your explicit approval and without confirming the applicable rules.",
];

export default function ResearchIntegrityPage() {
  return (
    <>
      <PageHero
        eyebrow="Research integrity & responsible support"
        crumbs={[{ label: "Home", href: "/" }, { label: "Research Integrity" }]}
        title={
          <>
            Research quality begins with <em>research integrity.</em>
          </>
        }
        lead="ResearchNest is committed to supporting responsible scholarly work. All projects must be based on genuine sources, accurate records, and transparent contributions. These are the working principles behind every engagement."
      >
        <div className="hero-actions">
          <Link href="/contact" className="btn btn-primary btn-lg">
            Discuss your project
            <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
          <Link href="/process" className="btn btn-secondary btn-lg">
            See our process
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </PageHero>

      <section className="section section-white">
        <div className="container">
          <div className="section-head section-head--split">
            <div>
              <p className="eyebrow">Our working principles</p>
              <h2 className="section-title">
                Seven commitments that guide <em>every project.</em>
              </h2>
            </div>
            <div className="section-head-side">
              <p>
                Responsible support is not a disclaimer at the end of a document. It shapes what we accept, how we work, and
                what we ask you to verify.
              </p>
            </div>
          </div>

          <div className="principles-grid">
            {INTEGRITY_PRINCIPLES.map((principle, index) => (
              <article
                key={principle.title}
                className={`principle-card ${index === 0 ? "principle-card--featured" : ""}`}
              >
                <span className="principle-num">{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <h3>{principle.title}</h3>
                  <p>{principle.text}</p>
                </div>
                {index === 0 ? (
                  <span className="principle-icon" aria-hidden="true">
                    <ShieldCheck size={26} />
                  </span>
                ) : null}
              </article>
            ))}
          </div>

          <div className="integrity-statement">
            <ShieldCheck size={20} aria-hidden="true" />
            <p>
              <strong>In short:</strong> {WHAT_WE_DO_NOT_OFFER}
            </p>
          </div>
        </div>
      </section>

      <section className="section section-cream">
        <div className="container">
          <div className="section-head section-head--center">
            <p className="eyebrow">In practice</p>
            <h2 className="section-title">
              What we do — and <em>what we never do.</em>
            </h2>
          </div>
          <div className="do-dont-grid">
            <article className="do-card do-card--yes">
              <div className="do-card-head">
                <span><CheckCircle2 size={21} aria-hidden="true" /></span>
                <h3>How we support you</h3>
              </div>
              <ul>
                {weDo.map((item) => (
                  <li key={item}>
                    <CheckCircle2 size={16} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>
            <article className="do-card do-card--no">
              <div className="do-card-head">
                <span><X size={21} aria-hidden="true" /></span>
                <h3>What we will not do</h3>
              </div>
              <ul>
                {weDoNot.map((item) => (
                  <li key={item}>
                    <X size={16} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </div>
      </section>

      <section className="section section-white">
        <div className="container">
          <div className="accountability-panel">
            <div>
              <p className="eyebrow">Researcher accountability</p>
              <h2 className="section-title">
                Your work. Your contribution. <em>Your final approval.</em>
              </h2>
            </div>
            <div className="accountability-copy">
              <p>
                ResearchNest provides guidance, editing, analysis support, and publication-readiness assistance. The
                researcher is responsible for verifying the work, approving the final manuscript, and complying with
                institutional and publication requirements.
              </p>
              <p>
                Projects involving human participants, animals, sensitive data, or regulated research must have the necessary
                approvals and permissions in place before the relevant work begins. Authorship must reflect actual scholarly
                contributions and the relevant journal or publisher policy.
              </p>
              <Link href="/terms" className="text-link">
                Read our Terms of Service <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <CtaBand
        eyebrow="Responsible from day one"
        title="Have a project in mind? Let's scope it honestly."
        text="Tell us what you are working on and what support you are looking for. If there is a responsible way we can help, we will tell you. If there is not, we will tell you that too."
        primaryLabel="Start a conversation"
        secondaryLabel="Read the FAQs"
        secondaryHref="/faqs"
      />
    </>
  );
}
