import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  CheckCircle2,
  FileText,
  Layers,
  Presentation,
} from "lucide-react";
import type { ServiceContent } from "@/lib/content";
import { SERVICE_PAGES } from "@/lib/content";
import { CtaBand } from "./CtaBand";
import { PageHero } from "./PageHero";

const relatedMeta: Record<string, { icon: typeof FileText; label: string; note: string }> = {
  "/journal-research": { icon: FileText, label: "Journal Research", note: "Plan, develop, and prepare a journal manuscript." },
  "/book-chapters": { icon: BookOpen, label: "Book Chapters", note: "Build a coherent, well-sourced academic chapter." },
  "/conference-papers": { icon: Presentation, label: "Conference Papers", note: "Shape an abstract, paper, poster, or talk." },
  "/research-support": { icon: Layers, label: "Research Support", note: "Focused editing, formatting, analysis, and more." },
};

export function ServiceDetail({ service }: { service: ServiceContent }) {
  const related = [
    ...SERVICE_PAGES.filter((item) => item.slug !== service.slug).map((item) => `/${item.slug}`),
    "/research-support",
  ];
  const isJournal = service.slug === "journal-research";
  const isBook = service.slug === "book-chapters";

  return (
    <>
      <PageHero
        eyebrow={service.eyebrow}
        crumbs={[{ label: "Home", href: "/" }, { label: "Services", href: "/research-support" }, { label: service.navLabel }]}
        title={
          <>
            {service.title.replace(/ (Support|Preparation|Development).*$/, "")}{" "}
            <em>{service.title.match(/ (Support|Preparation|Development).*$/)?.[0]?.trim()}</em>
            <span className="page-hero-subline">{service.tagline}</span>
          </>
        }
        lead={service.intro}
      >
        <div className="hero-actions">
          <Link href="/contact" className="btn btn-primary btn-lg">
            {service.ctaLabel}
            <ArrowUpRight size={18} strokeWidth={2.3} aria-hidden="true" />
          </Link>
          <Link href="/pricing" className="btn btn-secondary btn-lg">
            View pricing
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </PageHero>

      <section className="service-meta-bar" aria-label="Service at a glance">
        <div className="container service-meta-grid">
          <div className="service-meta-item">
            <span>Indicative investment</span>
            <strong>{service.priceRange}</strong>
          </div>
          <div className="service-meta-item">
            <span>Typical timeline</span>
            <strong>{service.timeline}</strong>
          </div>
          <div className="service-meta-item">
            <span>Best suited for</span>
            <strong>{service.bestFor}</strong>
          </div>
          <div className="service-meta-item service-meta-item--accent">
            <span>Before work begins</span>
            <strong>A written scope, deliverables, timeline &amp; fee</strong>
          </div>
        </div>
      </section>

      <section className="section section-white">
        <div className="container">
          <div className="section-head section-head--split">
            <div>
              <p className="eyebrow">What we help with</p>
              <h2 className="section-title">
                {service.areasTitle.split(" ").slice(0, -1).join(" ")}{" "}
                <em>{service.areasTitle.split(" ").slice(-1)}</em>
              </h2>
            </div>
            <div className="section-head-side">
              <p>{service.areasIntro}</p>
            </div>
          </div>

          <div className="areas-grid">
            {service.areas.map((area, index) => (
              <article key={area.title} className="area-card">
                <div className="area-card-head">
                  <span className="area-card-num">{String(index + 1).padStart(2, "0")}</span>
                  <h3>{area.title}</h3>
                </div>
                <ul className="area-points">
                  {area.points.map((point) => (
                    <li key={point}>
                      <span className="area-point-mark">
                        <Check size={11} strokeWidth={3} aria-hidden="true" />
                      </span>
                      {point}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {service.structure ? (
        <section className="section section-cream">
          <div className="container structure-grid">
            <div className="structure-intro">
              <p className="eyebrow">Chapter blueprint</p>
              <h2 className="section-title">
                {service.structure.title.split(" ").slice(0, -1).join(" ")}{" "}
                <em>{service.structure.title.split(" ").slice(-1)}</em>
              </h2>
              <p>{service.structure.intro}</p>
              <div className="structure-note">
                <BookOpen size={18} aria-hidden="true" />
                <span>We always work from the publisher&apos;s or editor&apos;s supplied guidelines first.</span>
              </div>
            </div>
            <ol className="structure-list">
              {service.structure.items.map((item, index) => (
                <li key={item}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <p>{item}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      <section className={`section ${isBook ? "section-white" : "section-cream"}`}>
        <div className="container">
          <div className="deliverables-panel">
            <div className="deliverables-intro">
              <p className="eyebrow">Deliverables</p>
              <h2 className="section-title">
                {service.deliverablesTitle.split(" ").slice(0, -1).join(" ")}{" "}
                <em>{service.deliverablesTitle.split(" ").slice(-1)}</em>
              </h2>
              <p>{service.deliverablesIntro}</p>
              <div className="service-note">
                <AlertTriangle size={18} aria-hidden="true" />
                <div>
                  <strong>{service.noteTitle}</strong>
                  <p>{service.note}</p>
                </div>
              </div>
            </div>
            <div className="deliverables-grid">
              {service.deliverables.map((item) => (
                <div key={item.title} className="deliverable-card">
                  <CheckCircle2 size={19} aria-hidden="true" />
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section section-white related-section">
        <div className="container">
          <div className="section-head section-head--split">
            <div>
              <p className="eyebrow">Keep exploring</p>
              <h2 className="section-title">
                Other ways we can <em>help.</em>
              </h2>
            </div>
            <div className="section-head-side">
              <p>Every project is different. These related services may fit alongside {isJournal ? "your manuscript" : "your project"}.</p>
            </div>
          </div>
          <div className="related-grid">
            {related.map((href) => {
              const meta = relatedMeta[href];
              const Icon = meta.icon;
              return (
                <Link key={href} href={href} className="related-card">
                  <span className="related-card-icon"><Icon size={21} strokeWidth={1.8} aria-hidden="true" /></span>
                  <div>
                    <h3>{meta.label}</h3>
                    <p>{meta.note}</p>
                  </div>
                  <ArrowUpRight size={18} aria-hidden="true" />
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <CtaBand
        eyebrow="Start your manuscript"
        title="Let's find the right support for your paper."
        text="Share your topic, current stage, target journal, conference, or publisher, and your timeline. We will review the requirements and suggest a clear, written scope of support."
        primaryLabel={service.ctaLabel}
        primaryHref="/contact"
        secondaryLabel="See how we work"
        secondaryHref="/process"
      />
    </>
  );
}
