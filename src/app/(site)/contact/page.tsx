import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Clock,
  FileText,
  Mail,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { EnquiryForm } from "@/components/site/EnquiryForm";
import { PageHero } from "@/components/site/PageHero";
import { CONTACT_EMAIL, SERVICE_KEYS } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description:
    "Tell ResearchNest about your research topic, discipline, current stage, target publication, and timeline. Submit an enquiry and receive a considered next step.",
  path: "/contact",
});

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const rawService = typeof params.service === "string" ? params.service : "";
  const initialService = (SERVICE_KEYS as readonly string[]).includes(rawService) ? rawService : "";

  return (
    <>
      <PageHero
        eyebrow="Contact ResearchNest"
        crumbs={[{ label: "Home", href: "/" }, { label: "Contact" }]}
        title={
          <>
            Let&apos;s discuss <em>your research.</em>
          </>
        }
        lead="Every research project starts somewhere. Tell us what you are working on and what kind of support you need — a full draft, a chapter in progress, or just an idea worth exploring."
      >
        <div className="contact-hero-chips">
          <span><Clock size={15} aria-hidden="true" /> We aim to respond within one working day</span>
          <span><ShieldCheck size={15} aria-hidden="true" /> Confidential, no-obligation enquiry</span>
          <span><Sparkles size={15} aria-hidden="true" /> A considered next step, not a sales call</span>
        </div>
      </PageHero>

      <section className="section section-white contact-section">
        <div className="container contact-layout">
          <div className="contact-main">
            <EnquiryForm initialService={initialService} />
          </div>

          <aside className="contact-aside" aria-label="Contact information and next steps">
            <div className="contact-card contact-card--navy">
              <p className="eyebrow eyebrow--light">What happens next</p>
              <h2>From a brief to a clear plan.</h2>
              <ol className="contact-steps">
                <li>
                  <span>01</span>
                  <div>
                    <strong>We review your brief</strong>
                    <p>Your topic, stage, target publication, and timeline are read by our team.</p>
                  </div>
                </li>
                <li>
                  <span>02</span>
                  <div>
                    <strong>We check scope &amp; feasibility</strong>
                    <p>We identify the support that fits and confirm what is realistic within your timeline.</p>
                  </div>
                </li>
                <li>
                  <span>03</span>
                  <div>
                    <strong>You receive a written next step</strong>
                    <p>If there is a fit, we send a clear scope, deliverables, schedule, and fee proposal.</p>
                  </div>
                </li>
              </ol>
            </div>

            <div className="contact-card">
              <span className="contact-card-icon"><Mail size={19} aria-hidden="true" /></span>
              <h2>Prefer to write directly?</h2>
              <p>
                Email your topic, discipline, project type, current stage, target publication, and expected timeline to:
              </p>
              <a href={`mailto:${CONTACT_EMAIL}`} className="contact-email-link">
                {CONTACT_EMAIL}
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
              <p className="contact-small">We aim to reply within one working day (Monday–Saturday, IST).</p>
            </div>

            <div className="contact-card">
              <span className="contact-card-icon"><ShieldCheck size={19} aria-hidden="true" /></span>
              <h2>Before you share</h2>
              <ul className="contact-tips">
                <li>Do not send passwords, unnecessary personal identifiers, or sensitive participant data.</li>
                <li>Remove identifying details from any uploaded dataset or draft excerpt.</li>
                <li>Project information is handled under our agreed confidentiality process.</li>
              </ul>
              <Link href="/privacy-policy" className="text-link">
                Read our Privacy Policy <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>

            <div className="contact-card contact-card--soft">
              <span className="contact-card-icon"><FileText size={19} aria-hidden="true" /></span>
              <h2>Looking for numbers first?</h2>
              <p>See indicative ranges, package options, and what shapes a final quotation.</p>
              <Link href="/pricing" className="text-link">
                View pricing &amp; packages <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
