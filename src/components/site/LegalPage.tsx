import Link from "next/link";
import { Mail } from "lucide-react";
import { CONTACT_EMAIL } from "@/lib/format";
import { PageHero } from "./PageHero";

export interface LegalSection {
  id: string;
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
}

export function LegalPage({
  eyebrow,
  title,
  lead,
  updated,
  sections,
}: {
  eyebrow: string;
  title: React.ReactNode;
  lead: string;
  updated: string;
  sections: LegalSection[];
}) {
  return (
    <>
      <PageHero
        eyebrow={eyebrow}
        crumbs={[{ label: "Home", href: "/" }, { label: eyebrow }]}
        title={title}
        lead={lead}
      />
      <section className="section section-white legal-section-wrap">
        <div className="container legal-layout">
          <aside className="legal-aside">
            <nav className="legal-toc" aria-label="On this page">
              <p>On this page</p>
              {sections.map((section, index) => (
                <a key={section.id} href={`#${section.id}`}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  {section.heading}
                </a>
              ))}
            </nav>
            <div className="legal-help">
              <Mail size={18} aria-hidden="true" />
              <p>
                Questions about this policy?
                <br />
                <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
              </p>
            </div>
          </aside>

          <div className="legal-content">
            <p className="legal-updated">Last updated: {updated}</p>
            {sections.map((section, index) => (
              <section key={section.id} id={section.id} className="legal-block">
                <div className="legal-block-head">
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <h2>{section.heading}</h2>
                </div>
                {section.paragraphs?.map((paragraph) => (
                  <p key={paragraph.slice(0, 48)}>{paragraph}</p>
                ))}
                {section.bullets && section.bullets.length > 0 ? (
                  <ul>
                    {section.bullets.map((bullet) => (
                      <li key={bullet.slice(0, 48)}>{bullet}</li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
            <div className="legal-footer-note">
              <p>
                This policy forms part of the ResearchNest website and service terms. For any clarification, write to{" "}
                <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> or use our{" "}
                <Link href="/contact">contact form</Link>.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
