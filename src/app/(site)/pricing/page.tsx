import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Check, CheckCircle2, Info } from "lucide-react";
import { CtaBand } from "@/components/site/CtaBand";
import { PageHero } from "@/components/site/PageHero";
import {
  PACKAGES,
  PRICING_FACTORS,
  PRICING_FACTORS_NOTE,
  PRICING_TABLE,
  PRICING_TRANSPARENCY,
} from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Research Support Pricing",
  description:
    "Indicative ResearchNest pricing: research consultation from ₹15,000, conference paper support ₹15,000–₹40,000, book chapter support ₹20,000–₹55,000, journal manuscript support ₹30,000–₹75,000, and advanced support up to ₹1,00,000+.",
  path: "/pricing",
});

export default function PricingPage() {
  return (
    <>
      <PageHero
        eyebrow="Pricing & packages"
        crumbs={[{ label: "Home", href: "/" }, { label: "Pricing" }]}
        title={
          <>
            Research support that <em>fits your project.</em>
          </>
        }
        lead={
          <>
            Research projects differ in subject, complexity, methodology, length, data requirements, and publication
            expectations. Our indicative professional-service pricing starts at <strong>₹15,000</strong> and may extend to{" "}
            <strong>₹1,00,000 or more</strong> for advanced, technically demanding projects.
          </>
        }
      >
        <div className="hero-actions">
          <Link href="/contact" className="btn btn-primary btn-lg">
            Get a project-specific quote
            <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
          <Link href="#service-ranges" className="btn btn-secondary btn-lg">
            See indicative ranges
          </Link>
        </div>
        <p className="hero-fineprint">
          <Info size={14} aria-hidden="true" /> Ranges are planning estimates, not fixed quotations. Every project receives a
          written scope and quote after an initial assessment.
        </p>
      </PageHero>

      <section className="section section-white">
        <div className="container">
          <div className="section-head section-head--center">
            <p className="eyebrow">Suggested packages</p>
            <h2 className="section-title">
              Three ways to structure <em>your engagement.</em>
            </h2>
            <p className="section-head-copy">
              Packages are starting points, not rigid bundles. We shape the final scope around your manuscript, discipline,
              and goals.
            </p>
          </div>
          <div className="package-grid">
            {PACKAGES.map((pkg) => (
              <article key={pkg.name} className={`package-card ${pkg.featured ? "package-card--featured" : ""}`}>
                {pkg.featured ? <span className="package-ribbon">Most involved scopes</span> : null}
                <div className="package-top">
                  <h3>{pkg.name}</h3>
                  <p className="package-price">{pkg.price}</p>
                  <p className="package-note">{pkg.priceNote}</p>
                </div>
                <p className="package-for">{pkg.forWhom}</p>
                <p className="package-list-label">May include</p>
                <ul className="package-features">
                  {pkg.features.map((feature) => (
                    <li key={feature}>
                      <Check size={14} strokeWidth={2.7} aria-hidden="true" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link href="/contact" className={`btn ${pkg.featured ? "btn-light" : "btn-secondary"} btn-block`}>
                  Request a project quote
                  <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
          <p className="pricing-footnote">
            All packages are indicative. Final scope, deliverables, timeline, and payment milestones are confirmed in writing
            before work begins.
          </p>
        </div>
      </section>

      <section className="section section-cream" id="service-ranges">
        <div className="container pricing-ranges-grid">
          <div className="pricing-ranges-intro">
            <p className="eyebrow">Indicative service ranges</p>
            <h2 className="section-title">
              A clear starting point for <em>every conversation.</em>
            </h2>
            <p>{PRICING_FACTORS_NOTE}</p>
            <div className="pricing-range-card">
              <span>Typical range</span>
              <strong>₹15,000 <i>to</i> ₹1,00,000+</strong>
              <small>Final quote depends on your approved scope.</small>
            </div>
          </div>
          <div className="pricing-table-wrap">
            <table className="pricing-table">
              <caption className="sr-only">Indicative ResearchNest service ranges</caption>
              <thead>
                <tr>
                  <th scope="col">Service</th>
                  <th scope="col">Indicative price</th>
                </tr>
              </thead>
              <tbody>
                {PRICING_TABLE.map((row) => (
                  <tr key={row.service}>
                    <td>{row.service}</td>
                    <td>{row.price}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="pricing-table-note">
              <CheckCircle2 size={15} aria-hidden="true" /> Prices are in Indian Rupees (INR). Taxes, if applicable, will be
              shown in the quotation or invoice.
            </p>
          </div>
        </div>
      </section>

      <section className="section section-white">
        <div className="container">
          <div className="section-head section-head--split">
            <div>
              <p className="eyebrow">A considered quotation</p>
              <h2 className="section-title">
                What influences your <em>final quote?</em>
              </h2>
            </div>
            <div className="section-head-side">
              <p>
                No two research projects are the same. These are the practical factors we discuss before sending a written
                proposal.
              </p>
            </div>
          </div>

          <div className="pricing-factors-layout">
            <ol className="pricing-factors">
              {PRICING_FACTORS.map((factor, index) => (
                <li key={factor}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <p>{factor}</p>
                </li>
              ))}
            </ol>

            <aside className="transparency-panel">
              <p className="eyebrow eyebrow--light">Pricing transparency</p>
              <h3>What you can count on.</h3>
              <ul>
                {PRICING_TRANSPARENCY.map((item) => (
                  <li key={item}>
                    <Check size={14} strokeWidth={2.8} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="transparency-note">
                <strong>Third-party costs are separate.</strong>
                <p>
                  Journal publication charges, conference registration, book processing charges, open-access fees, and similar
                  expenses are not included unless a written proposal expressly states otherwise.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <CtaBand
        eyebrow="A quote shaped to your work"
        title="Tell us what you need. We'll scope it clearly."
        text="Share your research topic, current stage, target publication, expected timeline, and any available files. We will review the requirements and send a project-specific proposal."
        primaryLabel="Get a project-specific quote"
        secondaryLabel="Read the FAQs"
        secondaryHref="/faqs"
      />
    </>
  );
}
