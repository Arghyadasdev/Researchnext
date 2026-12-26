import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Compass, Eye, ShieldCheck, Sparkles } from "lucide-react";
import { CtaBand } from "@/components/site/CtaBand";
import { PageHero } from "@/components/site/PageHero";
import { VALUES, WHAT_WE_DO_NOT_OFFER } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "About Us",
  description:
    "ResearchNest makes responsible research development and scholarly communication more accessible, structured, and transparent — with clear scope, research integrity, and collaborative support.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About ResearchNest"
        crumbs={[{ label: "Home", href: "/" }, { label: "About Us" }]}
        title={
          <>
            Quality research deserves a clear process and <em>responsible support.</em>
          </>
        }
        lead="ResearchNest is built around a simple belief: quality research deserves a clear process and responsible support. We help researchers move through the academic publication journey with structure, transparency, and confidence."
      >
        <div className="hero-actions">
          <Link href="/contact" className="btn btn-primary btn-lg">
            Work with ResearchNest
            <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
          <Link href="/process" className="btn btn-secondary btn-lg">
            See how we work
          </Link>
        </div>
      </PageHero>

      <section className="section section-white">
        <div className="container about-story-grid">
          <div className="about-story-head">
            <p className="eyebrow">Why we exist</p>
            <h2 className="section-title">
              Research can be demanding. <em>Support should be clear.</em>
            </h2>
          </div>
          <div className="about-story-body">
            <p className="about-lead">
              Academic research can be demanding. Researchers may need help navigating literature, choosing an appropriate
              methodology, presenting evidence, responding to technical requirements, or preparing a manuscript for a
              particular publication format.
            </p>
            <p>
              ResearchNest aims to make that journey more organised through defined services, clear communication, and
              attention to research integrity. We support researchers through consultation, research-development guidance,
              analysis support where appropriate, editing, formatting, and publication-readiness services.
            </p>
            <p>
              We work collaboratively with the researcher. Your original ideas, verified evidence, data, decisions, and
              intellectual contribution remain central to every project — and your responsibility for the final work stays
              clear.
            </p>
            <div className="about-pullquote">
              <Sparkles size={20} aria-hidden="true" />
              <p>
                From shaping a research question to preparing a manuscript for submission, we help you understand the next
                step and move towards a professional, submission-ready outcome.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-cream">
        <div className="container">
          <div className="purpose-grid">
            <article className="purpose-card purpose-card--navy">
              <span className="purpose-icon"><Compass size={22} aria-hidden="true" /></span>
              <p className="eyebrow eyebrow--light">Our mission</p>
              <h2>To make responsible research development and scholarly communication more accessible, structured, and transparent.</h2>
              <p>
                Clear scope, honest guidance, and practical collaboration at every stage — so researchers can focus on the
                quality of their contribution.
              </p>
            </article>
            <article className="purpose-card purpose-card--light">
              <span className="purpose-icon"><Eye size={22} aria-hidden="true" /></span>
              <p className="eyebrow">Our vision</p>
              <h2>A trusted research-support partner for scholars and institutions seeking clarity, quality, and integrity.</h2>
              <p>
                A publication journey that feels more organised, more transparent, and more responsible — from the first idea
                to the final submission.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="section section-white">
        <div className="container">
          <div className="section-head section-head--center">
            <p className="eyebrow">Our values</p>
            <h2 className="section-title">
              How we choose to <em>work.</em>
            </h2>
            <p className="section-head-copy">
              These five commitments guide how we scope projects, communicate, and handle the trust researchers place in us.
            </p>
          </div>
          <div className="values-grid">
            {VALUES.map((value, index) => (
              <article key={value.title} className="value-card">
                <span className="value-num">{String(index + 1).padStart(2, "0")}</span>
                <h3>{value.title}</h3>
                <p>{value.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-cream">
        <div className="container">
          <div className="about-commitment">
            <div className="about-commitment-copy">
              <p className="eyebrow">Responsible support, in practice</p>
              <h2 className="section-title">
                Clarity about what we do — and <em>what we never do.</em>
              </h2>
              <p>
                ResearchNest provides guidance, editing, analysis support, and publication-readiness assistance. Our
                commitments are simple: genuine sources, accurate records, transparent contributions, and no promises we
                cannot keep.
              </p>
              <p className="about-commitment-warning">{WHAT_WE_DO_NOT_OFFER}</p>
              <div className="hero-actions">
                <Link href="/research-integrity" className="btn btn-primary">
                  Read our integrity policy
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link href="/faqs" className="btn btn-secondary">
                  Read the FAQs
                </Link>
              </div>
            </div>
            <div className="about-commitment-visual">
              <div className="commitment-badge">
                <ShieldCheck size={28} aria-hidden="true" />
                <span>Research integrity</span>
                <strong>Before shortcuts.</strong>
              </div>
              <ul className="commitment-list">
                <li>Scope, timeline, and fees confirmed in writing</li>
                <li>Deliverables and exclusions stated clearly</li>
                <li>Only genuine, verifiable sources and data</li>
                <li>Researcher approval at every milestone</li>
                <li>No acceptance, indexing, or citation guarantees</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <CtaBand
        eyebrow="Let's talk"
        title="Bring us your research question."
        text="Whether you have a full draft, a working outline, or just an idea worth exploring, tell us where you are. We will help you see the clearest next step."
        primaryLabel="Start a conversation"
        secondaryLabel="Explore services"
        secondaryHref="/research-support"
      />
    </>
  );
}
