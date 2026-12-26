import Link from "next/link";
import { ChevronRight } from "lucide-react";

export interface Crumb {
  label: string;
  href?: string;
}

export function PageHero({
  eyebrow,
  title,
  lead,
  crumbs,
  children,
  align = "left",
  tone = "cream",
}: {
  eyebrow: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  crumbs?: Crumb[];
  children?: React.ReactNode;
  align?: "left" | "center";
  tone?: "cream" | "navy";
}) {
  return (
    <section className={`page-hero page-hero--${tone} page-hero--${align}`}>
      <div className="page-hero-pattern" aria-hidden="true" />
      <div className="container page-hero-inner">
        {crumbs && crumbs.length > 0 ? (
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            {crumbs.map((crumb, index) => (
              <span key={`${crumb.label}-${index}`} className="breadcrumb-item">
                {index > 0 ? <ChevronRight size={13} aria-hidden="true" /> : null}
                {crumb.href ? <Link href={crumb.href}>{crumb.label}</Link> : <span aria-current="page">{crumb.label}</span>}
              </span>
            ))}
          </nav>
        ) : null}
        <p className={`eyebrow ${tone === "navy" ? "eyebrow--light" : ""}`}>{eyebrow}</p>
        <h1 className="page-hero-title">{title}</h1>
        {lead ? <div className="page-hero-lead">{lead}</div> : null}
        {children ? <div className="page-hero-extra">{children}</div> : null}
      </div>
    </section>
  );
}
