import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChartColumn,
  Check,
  Compass,
  FileCheck2,
  FileText,
  Library,
  ListChecks,
  PenLine,
  Presentation,
  RotateCcw,
  Search,
  Target,
} from "lucide-react";
import { CtaBand } from "@/components/site/CtaBand";
import { PageHero } from "@/components/site/PageHero";
import { ADDITIONAL_SERVICES, SERVICE_PAGES } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Research Methodology & Data Analysis Support",
  description:
    "Focused academic research support: topic consultation, literature review guidance, methodology consultation, data analysis support, academic editing, formatting, reference management, journal-fit assessment, revision support, and research presentations.",
  path: "/research-support",
});

const addonIcons = [
  Search,
  Library,
  Compass,
  ChartColumn,
  PenLine,
  FileCheck2,
  ListChecks,
  Target,
  RotateCcw,
  Presentation,
];

const steps = [
  {
    number: "01",
    title: "Choose what you need",
    text: "Tell us the task, the manuscript or materials involved, and your deadline. If you are unsure, describe the problem and we will help define it.",
  },
  {
    number: "02",
    title: "Share the right materials",
    text: "Send your draft, dataset, target guidelines, or reviewer comments through our secure enquiry form. We confirm what is needed before work begins.",
  },
  {
    number: "03",
    title: "Receive a written scope",
    text: "We confirm deliverables, exclusions, timeline, review rounds, and fees in writing. Work starts only once you approve the scope.",
  },
];

export default function ResearchSupportPage() {
  return (
    <>
      <PageHero
        eyebrow="Additional research support"
        crumbs={[{ label: "Home", href: "/" }, { label: "Services", href: "/research-support" }, { label: "Research Support" }]}
        title={
          <>
            Focused research support, <em>when and where you need it.</em>
          </>
        }
        lead="These services can be purchased independently or included in a larger project where appropriate. The exact deliverables depend on the discipline, source materials, and agreed project scope."
      >
        <div className="hero-actions">
          <Link href="/contact" className="btn btn-primary btn-lg">
            Discuss your research
            <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
          <Link href="#support-list" className="btn btn-secondary btn-lg">
            Explore the services
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </PageHero>

      <section className="section section-white" id="support-list">
        <div className="container">
          <div className="section-head section-head--split">
            <div>
              <p className="eyebrow">Ten ways to move forward</p>
              <h2 className="section-title">
                Support built around a <em>specific task.</em>
              </h2>
            </div>
            <div className="section-head-side">
              <p>
                Each focused service has a clear purpose. Combine them when a project needs more than one piece, or start with
                the single task that is holding you up.
              </p>
            </div>
          </div>

          <div className="addons-grid">
            {ADDITIONAL_SERVICES.map((service, index) => {
              const Icon = addonIcons[index] ?? Search;
              return (
                <article key={service.title} className="addon-card">
                  <div className="addon-card-top">
                    <span className="addon-icon"><Icon size={21} strokeWidth={1.8} aria-hidden="true" /></span>
                    <span className="addon-num">{String(index + 1).padStart(2, "0")}</span>
                  </div>
                  <div className="addon-card-body">
                    <span className="addon-tag">{service.tag}</span>
                    <h3>{service.title}</h3>
                    <p>{service.text}</p>
                  </div>
                  <Link href="/contact" className="addon-link">
                    Enquire about this support <ArrowUpRight size={15} aria-hidden="true" />
                  </Link>
                </article>
              );
            })}
          </div>

          <p className="addons-note">
            Not sure which service fits? Send us your topic, current stage, and goal — we will suggest a sensible scope, even
            if that means recommending a smaller piece of work.
          </p>
        </div>
      </section>

      <section className="section section-cream">
        <div className="container">
          <div className="section-head section-head--center">
            <p className="eyebrow">How focused support works</p>
            <h2 className="section-title">
              Simple to start. <em>Clear to finish.</em>
            </h2>
          </div>
          <div className="focused-steps">
            {steps.map((step) => (
              <article key={step.number} className="focused-step">
                <span className="focused-step-num">{step.number}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </article>
            ))}
          </div>
          <div className="focused-checks">
            <span><Check size={14} aria-hidden="true" /> No fabricated data or results</span>
            <span><Check size={14} aria-hidden="true" /> No guaranteed acceptance claims</span>
            <span><Check size={14} aria-hidden="true" /> Scope and exclusions confirmed in writing</span>
            <span><Check size={14} aria-hidden="true" /> Third-party fees shown separately</span>
          </div>
        </div>
      </section>

      <section className="section section-white">
        <div className="container">
          <div className="section-head section-head--split">
            <div>
              <p className="eyebrow">Looking for end-to-end help?</p>
              <h2 className="section-title">
                Explore our <em>core research tracks.</em>
              </h2>
            </div>
            <div className="section-head-side">
              <p>If you need support across the whole manuscript journey, start with one of these three core services.</p>
            </div>
          </div>
          <div className="crosssell-grid">
            {SERVICE_PAGES.map((service) => (
              <Link key={service.slug} href={`/${service.slug}`} className="crosssell-card">
                <span className="crosssell-num">{service.number}</span>
                <h3>{service.navLabel}</h3>
                <p>{service.tagline}</p>
                <span className="crosssell-link">
                  {service.priceRange} · <strong>Explore</strong>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <CtaBand
        eyebrow="One clear next step"
        title="Tell us what you're working on."
        text="Share the task, the discipline, the materials you already have, and your ideal timeline. We will respond with a sensible scope or a focused recommendation."
        primaryLabel="Request a consultation"
        secondaryLabel="See our process"
        secondaryHref="/process"
      />
    </>
  );
}
