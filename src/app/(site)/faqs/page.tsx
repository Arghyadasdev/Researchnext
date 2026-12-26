import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Mail, MessageSquare } from "lucide-react";
import { CtaBand } from "@/components/site/CtaBand";
import { FaqList } from "@/components/site/FaqList";
import { PageHero } from "@/components/site/PageHero";
import { CONTACT_EMAIL } from "@/lib/format";
import { FAQS } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "FAQs",
  description:
    "Answers to common questions about ResearchNest services, pricing, timelines, journal selection, data analysis, confidentiality, research integrity, and how to get started.",
  path: "/faqs",
});

const CATEGORY_ORDER = ["Services", "Pricing & timelines", "Integrity", "Confidentiality", "Getting started"];

export default function FaqsPage() {
  const categories = CATEGORY_ORDER.map((category) => ({
    category,
    items: FAQS.filter((faq) => faq.category === category),
  })).filter((group) => group.items.length > 0);

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      <PageHero
        eyebrow="Frequently asked questions"
        crumbs={[{ label: "Home", href: "/" }, { label: "FAQs" }]}
        title={
          <>
            Questions researchers ask, <em>answered clearly.</em>
          </>
        }
        lead="From first ideas to final submission, here are straight answers about how ResearchNest works, what things cost, and where we draw the line on research integrity."
      />

      <section className="section section-white">
        <div className="container faq-page-grid">
          <aside className="faq-aside">
            <div className="faq-aside-card">
              <span className="faq-aside-icon"><MessageSquare size={20} aria-hidden="true" /></span>
              <h2>Still have a question?</h2>
              <p>
                If your situation is not covered here, send us a short note. We will give you a direct, practical answer — no
                obligation.
              </p>
              <Link href="/contact" className="btn btn-primary btn-block">
                Ask us a question
                <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
              <a href={`mailto:${CONTACT_EMAIL}`} className="faq-aside-email">
                <Mail size={15} aria-hidden="true" /> {CONTACT_EMAIL}
              </a>
            </div>
            <nav className="faq-aside-nav" aria-label="FAQ topics">
              <p>Jump to a topic</p>
              {categories.map((group) => (
                <a key={group.category} href={`#${group.category.toLowerCase().replace(/[^a-z]+/g, "-")}`}>
                  {group.category}
                  <ArrowRight size={14} aria-hidden="true" />
                </a>
              ))}
            </nav>
          </aside>

          <div className="faq-groups">
            {categories.map((group, groupIndex) => {
              const groupId = group.category.toLowerCase().replace(/[^a-z]+/g, "-");
              return (
                <section key={group.category} id={groupId} className="faq-group">
                  <div className="faq-group-head">
                    <span>{String(groupIndex + 1).padStart(2, "0")}</span>
                    <h2>{group.category}</h2>
                  </div>
                  <FaqList
                    items={group.items}
                    groupName={`faq-${groupId}`}
                    openFirst={groupIndex === 0}
                  />
                </section>
              );
            })}
          </div>
        </div>
      </section>

      <CtaBand
        eyebrow="No obligation"
        title="Not sure which support you need?"
        text="Tell us what you are working on and where you feel stuck. We will review it and suggest a sensible next step."
        primaryLabel="Ask a question"
        secondaryLabel="View pricing"
        secondaryHref="/pricing"
      />
    </>
  );
}
