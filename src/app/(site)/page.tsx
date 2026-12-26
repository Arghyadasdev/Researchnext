import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  FileText,
  Presentation,
  ShieldCheck,
} from "lucide-react";
import { CtaBand } from "@/components/site/CtaBand";
import { FaqList } from "@/components/site/FaqList";
import { HeroArt } from "@/components/site/HeroArt";
import {
  ADDITIONAL_SERVICES,
  FAQS,
  HOME_FAQ_INDEXES,
  INTEGRITY_PRINCIPLES,
  PACKAGES,
  PROCESS_STEPS,
} from "@/lib/content";
import { SERVICE_NAV_LINKS } from "@/lib/content";
import { ORGANIZATION_JSON_LD } from "@/lib/seo";

export const metadata: Metadata = {
  title: {
    absolute: "ResearchNest | Journal Papers, Book Chapters & Conference Research Support",
  },
  description:
    "ResearchNest offers academic research guidance, journal manuscript support, book chapter development, conference paper preparation, editing, analysis support, and publication-readiness services.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "ResearchNest | From Research Idea to Publication-Ready Work",
    description:
      "Structured research guidance, journal manuscript support, book chapter development, conference paper preparation, and publication-readiness services.",
    url: "/",
  },
};

const serviceCards = [
  {
    number: "01",
    slug: "journal-research",
    icon: FileText,
    kicker: "Journal papers",
    title: "Journal Research Papers",
    text: "Develop and refine research manuscripts for suitable scholarly journals. Support may cover research planning, literature review strategy, methodology consultation, analysis support, academic editing, journal-scope assessment, formatting, and submission preparation.",
    points: ["Planning & methodology", "Analysis & editing", "Journal fit & submission"],
    linkLabel: "Explore journal research",
    tone: "teal",
  },
  {
    number: "02",
    slug: "book-chapters",
    icon: BookOpen,
    kicker: "Book chapters",
    title: "Academic Book Chapters",
    text: "Turn a well-defined academic theme into a coherent, properly structured book chapter. Support may include chapter planning, literature mapping, section development guidance, reference checks, language editing, and publisher or editor formatting requirements.",
    points: ["Chapter planning & outline", "Literature & framework", "Publisher formatting"],
    linkLabel: "Explore book chapters",
    tone: "gold",
  },
  {
    number: "03",
    slug: "conference-papers",
    icon: Presentation,
    kicker: "Conference papers",
    title: "Conference Papers",
    text: "Prepare a focused research contribution for an academic conference. Support may include abstract refinement, paper structure, methodology and results presentation, conference-template formatting, poster or slide support, and submission-readiness checks.",
    points: ["Abstract & track fit", "Template & editing", "Poster or slide support"],
    linkLabel: "Explore conference papers",
    tone: "blue",
  },
];

const homeFaqs = HOME_FAQ_INDEXES.map((index) => FAQS[index]).filter(Boolean);

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANIZATION_JSON_LD) }}
      />

      {/* Hero */}
      <section className="home-hero">
        <div className="home-hero-bg" aria-hidden="true" />
        <div className="container home-hero-grid">
          <div className="home-hero-copy">
            <p className="hero-badge">
              <span className="hero-badge-dot" />
              Academic research support · Idea to submission
            </p>
            <h1 className="hero-title">
              Research begins with an <em>idea.</em> Progress happens with the{" "}
              <span className="hero-highlight">right guidance.</span>
            </h1>
            <p className="hero-lead">
              ResearchNest supports researchers at every stage of the academic publication journey — from refining a
              research question and planning a study to improving a manuscript and preparing it for journal, book, or
              conference submission.
            </p>
            <div className="hero-actions">
              <Link href="/contact" className="btn btn-primary btn-lg">
                Start your research journey
                <ArrowUpRight size={18} strokeWidth={2.3} aria-hidden="true" />
              </Link>
              <Link href="#services" className="btn btn-secondary btn-lg">
                Explore our services
                <ArrowRight size={17} strokeWidth={2.2} aria-hidden="true" />
              </Link>
            </div>
            <ul className="hero-promise" aria-label="Our promise">
              <li><Check size={15} strokeWidth={2.6} aria-hidden="true" /> Structured guidance</li>
              <li><Check size={15} strokeWidth={2.6} aria-hidden="true" /> Transparent scope</li>
              <li><Check size={15} strokeWidth={2.6} aria-hidden="true" /> Research integrity</li>
            </ul>
            <p className="hero-tracks">
              Research papers. Book chapters. Conference publications.{" "}
              <strong>One research partner.</strong>
            </p>
          </div>

          <div className="home-hero-visual">
            <HeroArt />
          </div>
        </div>

        <div className="container">
          <div className="hero-rail">
            <div className="hero-rail-item">
              <span>01</span>
              <div><strong>Journal papers</strong><small>Develop, refine, submit</small></div>
            </div>
            <div className="hero-rail-item">
              <span>02</span>
              <div><strong>Book chapters</strong><small>Structure, source, polish</small></div>
            </div>
            <div className="hero-rail-item">
              <span>03</span>
              <div><strong>Conference papers</strong><small>Focus, format, present</small></div>
            </div>
            <div className="hero-rail-item">
              <span>04</span>
              <div><strong>Research support</strong><small>Targeted help, as needed</small></div>
            </div>
          </div>
        </div>
      </section>

      {/* Intro */}
      <section className="section intro-section">
        <div className="container intro-grid">
          <div className="intro-heading">
            <p className="eyebrow">The ResearchNest approach</p>
            <h2 className="section-title">
              Your research journey, <em>supported at every stage.</em>
            </h2>
          </div>
          <div className="intro-body">
            <p className="intro-lead">
              Good research takes more than writing. It requires a clear question, a sound methodology, reliable evidence,
              appropriate analysis, accurate references, and a manuscript prepared for its intended audience.
            </p>
            <p>
              ResearchNest brings these elements into a coordinated support process. Whether you are planning a new study,
              developing a chapter, preparing a conference submission, or revising a journal manuscript, we help you
              understand the next step and work towards a professional, submission-ready outcome.
            </p>
            <div className="intro-pillars">
              <div className="intro-pillar">
                <span className="intro-pillar-num">01</span>
                <strong>Clear question</strong>
                <small>A focused scope with purpose</small>
              </div>
              <div className="intro-pillar">
                <span className="intro-pillar-num">02</span>
                <strong>Reliable evidence</strong>
                <small>Sources and methods you can defend</small>
              </div>
              <div className="intro-pillar">
                <span className="intro-pillar-num">03</span>
                <strong>Submission-ready</strong>
                <small>Prepared for the right audience</small>
              </div>
            </div>
            <Link href="/about" className="text-link">
              Why we exist <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Core services */}
      <section className="section section-white services-section" id="services">
        <div className="container">
          <div className="section-head section-head--split">
            <div>
              <p className="eyebrow">Core services</p>
              <h2 className="section-title">
                One partner. Three paths to a <em>stronger submission.</em>
              </h2>
            </div>
            <div className="section-head-side">
              <p>
                Choose the track that fits your work today. Each engagement is scoped around your discipline, stage, target
                publication, and timeline.
              </p>
              <Link href="/research-support" className="text-link">
                View all research support <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="service-cards">
            {serviceCards.map((card) => {
              const Icon = card.icon;
              return (
                <article key={card.slug} className={`service-card service-card--${card.tone}`}>
                  <div className="service-card-top">
                    <span className="service-card-number">{card.number}</span>
                    <span className="service-card-icon">
                      <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
                    </span>
                  </div>
                  <p className="service-card-kicker">{card.kicker}</p>
                  <h3>{card.title}</h3>
                  <p className="service-card-text">{card.text}</p>
                  <ul className="service-card-points">
                    {card.points.map((point) => (
                      <li key={point}>
                        <Check size={13} strokeWidth={2.8} aria-hidden="true" />
                        {point}
                      </li>
                    ))}
                  </ul>
                  <Link href={`/${card.slug}`} className="service-card-link">
                    {card.linkLabel}
                    <span><ArrowUpRight size={16} strokeWidth={2.2} aria-hidden="true" /></span>
                  </Link>
                </article>
              );
            })}
          </div>

          <div className="services-foot">
            <p>
              Need something more specific — editing, formatting, a reference audit, or analysis support?
            </p>
            <Link href="/research-support" className="text-link">
              Explore focused research support <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="section section-navy process-section">
        <div className="process-pattern" aria-hidden="true" />
        <div className="container">
          <div className="section-head section-head--split section-head--light">
            <div>
              <p className="eyebrow eyebrow--light">How we work</p>
              <h2 className="section-title">
                A clear process. From first discussion to <em>final checks.</em>
              </h2>
            </div>
            <div className="section-head-side">
              <p>
                No vague hand-offs or moving targets. Every project follows six considered steps, with a written scope and
                review points you can rely on.
              </p>
              <Link href="/process" className="text-link text-link--light">
                See how we work <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="process-grid">
            {PROCESS_STEPS.map((step) => (
              <article key={step.number} className="process-card">
                <span className="process-card-number">{step.number}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.short}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Additional support */}
      <section className="section support-section">
        <div className="container support-grid">
          <div className="support-intro">
            <p className="eyebrow">Additional research support</p>
            <h2 className="section-title">
              The right help, <em>right where you need it.</em>
            </h2>
            <p>
              Not every project needs an end-to-end engagement. These focused services can be purchased independently or
              included in a larger project where appropriate.
            </p>
            <div className="support-callout">
              <ShieldCheck size={20} aria-hidden="true" />
              <p>Exact deliverables depend on your discipline, source materials, and agreed project scope.</p>
            </div>
            <Link href="/research-support" className="btn btn-primary">
              Explore all support
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <ol className="support-list">
            {ADDITIONAL_SERVICES.map((service, index) => (
              <li key={service.title} className="support-item">
                <span className="support-item-num">{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <h3>{service.title}</h3>
                  <p>{service.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Pricing preview */}
      <section className="section section-white pricing-preview">
        <div className="container">
          <div className="section-head section-head--center">
            <p className="eyebrow">Pricing &amp; packages</p>
            <h2 className="section-title">
              Research support that <em>fits your project.</em>
            </h2>
            <p className="section-head-copy">
              Indicative professional-service pricing starts at <strong>₹15,000</strong> and may extend to{" "}
              <strong>₹1,00,000 or more</strong> for advanced, technically demanding projects. Every project receives a
              written scope and quote after an initial assessment.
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
            Ranges are planning estimates, not fixed quotations. Third-party charges such as journal, open-access,
            conference, or publisher fees are separate unless expressly stated.{" "}
            <Link href="/pricing" className="text-link">
              View full pricing <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </p>
        </div>
      </section>

      {/* Integrity */}
      <section className="section integrity-section">
        <div className="container">
          <div className="integrity-panel">
            <div className="integrity-lead">
              <p className="eyebrow eyebrow--light">Research integrity</p>
              <h2 className="section-title">
                Research quality begins with <em>research integrity.</em>
              </h2>
              <p>
                ResearchNest is committed to supporting responsible scholarly work. All projects must be based on genuine
                sources, accurate records, and transparent contributions.
              </p>
              <Link href="/research-integrity" className="btn btn-light">
                Read our integrity commitment
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </div>
            <div className="integrity-grid">
              {INTEGRITY_PRINCIPLES.slice(0, 6).map((principle, index) => (
                <div key={principle.title} className="integrity-item">
                  <span className="integrity-item-num">{String(index + 1).padStart(2, "0")}</span>
                  <h3>{principle.title}</h3>
                  <p>{principle.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="section section-white faq-preview">
        <div className="container faq-grid">
          <div className="faq-intro">
            <p className="eyebrow">Questions, answered</p>
            <h2 className="section-title">
              Before you <em>begin.</em>
            </h2>
            <p>
              A few things researchers often ask about working with us. If your question is not here, write to us — we are
              happy to give you a straight answer.
            </p>
            <div className="faq-contact-card">
              <span>Still unsure where to start?</span>
              <Link href="/contact" className="text-link">
                Talk to our team <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>
          <div>
            <FaqList items={homeFaqs} groupName="home-faqs" />
            <div className="faq-more">
              <Link href="/faqs" className="btn btn-secondary">
                Read all FAQs
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <CtaBand
        eyebrow="Your next chapter"
        title="Let's move your research forward."
        primaryLabel="Request a consultation"
        secondaryLabel="Explore services"
        secondaryHref="/research-support"
      />
    </>
  );
}
