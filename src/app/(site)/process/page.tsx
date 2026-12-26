import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Flag, FileText, MessageSquare, PenLine, ShieldCheck } from "lucide-react";
import { CtaBand } from "@/components/site/CtaBand";
import { PageHero } from "@/components/site/PageHero";
import { PROCESS_STEPS } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Our Process",
  description:
    "See how ResearchNest works: share your research, scope and feasibility review, a written proposal with milestones, milestone-based development, quality and compliance checks, and a clear handover.",
  path: "/process",
});

const expectations = [
  {
    icon: FileText,
    title: "A written scope before work begins",
    text: "Deliverables, exclusions, timeline, fees, and review rounds are confirmed in writing, so there are no surprises mid-project.",
  },
  {
    icon: Flag,
    title: "Milestones you can follow",
    text: "Work moves through agreed stages. You see what is complete, what is next, and what is waiting on your input.",
  },
  {
    icon: MessageSquare,
    title: "Review opportunities built in",
    text: "You stay close to the work: supply or verify evidence, review outputs, and approve decisions before we move on.",
  },
  {
    icon: ShieldCheck,
    title: "Your research remains yours",
    text: "Decisions, data ownership, authorship, and final approval remain transparent and with the researcher.",
  },
];

export default function ProcessPage() {
  return (
    <>
      <PageHero
        eyebrow="How we work"
        crumbs={[{ label: "Home", href: "/" }, { label: "Our Process" }]}
        title={
          <>
            A clear process. From first discussion to <em>final checks.</em>
          </>
        }
        lead="Every research project starts somewhere different. Our six-step process brings structure to the work ahead, with a defined scope, visible milestones, and opportunities for you to review and steer."
      >
        <div className="hero-actions">
          <Link href="/contact" className="btn btn-primary btn-lg">
            Start with your research brief
            <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
          <Link href="/pricing" className="btn btn-secondary btn-lg">
            See indicative pricing
          </Link>
        </div>
      </PageHero>

      <section className="section section-white">
        <div className="container">
          <div className="process-timeline">
            {PROCESS_STEPS.map((step, index) => (
              <article key={step.number} className="timeline-step">
                <div className="timeline-marker">
                  <span className="timeline-number">{step.number}</span>
                  {index < PROCESS_STEPS.length - 1 ? <span className="timeline-line" aria-hidden="true" /> : null}
                </div>
                <div className="timeline-content">
                  <p className="timeline-kicker">Step {index + 1} of {PROCESS_STEPS.length}</p>
                  <h2>{step.title}</h2>
                  <p>{step.description}</p>
                </div>
                <div className="timeline-receive">
                  <span>What you receive</span>
                  <p>{step.receive}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-cream">
        <div className="container">
          <div className="section-head section-head--center">
            <p className="eyebrow">Working together</p>
            <h2 className="section-title">
              Structured support, <em>without the guesswork.</em>
            </h2>
            <p className="section-head-copy">
              Our process is designed to keep research decisions transparent, communication practical, and quality checks
              consistent from start to finish.
            </p>
          </div>
          <div className="expectation-grid">
            {expectations.map((item) => {
              const Icon = item.icon;
              return (
                <article key={item.title} className="expectation-card">
                  <span className="expectation-icon"><Icon size={21} strokeWidth={1.8} aria-hidden="true" /></span>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </article>
              );
            })}
          </div>
          <div className="process-integrity-line">
            <PenLine size={18} aria-hidden="true" />
            <p>
              ResearchNest provides guidance, editing, analysis support, and publication-readiness assistance. The original
              ideas, verified evidence, data, decisions, and intellectual contribution remain the researcher&apos;s.
            </p>
          </div>
        </div>
      </section>

      <CtaBand
        eyebrow="Step one starts here"
        title="Tell us about your research."
        text="Share your topic, discipline, current stage, target publication, and timeline. We will review the requirements and suggest a suitable scope of support."
        primaryLabel="Share your research brief"
        secondaryLabel="Read the FAQs"
        secondaryHref="/faqs"
      />
    </>
  );
}
