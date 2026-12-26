import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

export function CtaBand({
  eyebrow = "Start a conversation",
  title = "Let's move your research forward.",
  text = "Share your research topic, current draft (if available), academic discipline, and target publication. We will help identify the support you need and prepare a project-specific proposal.",
  primaryLabel = "Request a consultation",
  primaryHref = "/contact",
  secondaryLabel,
  secondaryHref = "/pricing",
}: {
  eyebrow?: string;
  title?: string;
  text?: string;
  primaryLabel?: string;
  primaryHref?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
}) {
  return (
    <section className="cta-band">
      <div className="cta-band-pattern" aria-hidden="true" />
      <div className="container cta-band-inner">
        <div className="cta-band-copy">
          <p className="eyebrow eyebrow--light">{eyebrow}</p>
          <h2 className="cta-band-title">{title}</h2>
        </div>
        <div className="cta-band-side">
          <p>{text}</p>
          <div className="cta-band-actions">
            <Link href={primaryHref} className="btn btn-light">
              {primaryLabel}
              <ArrowUpRight size={16} strokeWidth={2.3} aria-hidden="true" />
            </Link>
            {secondaryLabel ? (
              <Link href={secondaryHref} className="btn btn-ghost-light">
                {secondaryLabel}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
