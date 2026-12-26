import Link from "next/link";
import { ArrowUpRight, Mail, ShieldCheck } from "lucide-react";
import { SERVICE_NAV_LINKS } from "@/lib/content";
import { CONTACT_EMAIL } from "@/lib/format";
import { Logo } from "./Logo";

const companyLinks = [
  { href: "/", label: "Home" },
  { href: "/process", label: "Our Process" },
  { href: "/pricing", label: "Pricing & Packages" },
  { href: "/about", label: "About Us" },
  { href: "/faqs", label: "FAQs" },
  { href: "/contact", label: "Contact" },
];

const legalLinks = [
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Service" },
  { href: "/refund-policy", label: "Refund & Cancellation Policy" },
  { href: "/research-integrity", label: "Research Integrity Policy" },
];

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-glow" aria-hidden="true" />
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand-col">
            <Logo tone="light" />
            <p className="footer-tagline">From Research Idea to Publication-Ready Work.</p>
            <p className="footer-blurb">
              Structured research guidance, editorial support, and publication-readiness services for journal papers, book
              chapters, and conference papers.
            </p>
            <a href={`mailto:${CONTACT_EMAIL}`} className="footer-email">
              <Mail size={16} aria-hidden="true" />
              {CONTACT_EMAIL}
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
            <div>
              <Link href="/contact" className="btn btn-light btn-sm footer-cta">
                Start a conversation
              </Link>
            </div>
          </div>

          <div className="footer-col">
            <h3 className="footer-heading">Services</h3>
            <ul className="footer-links">
              {SERVICE_NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h3 className="footer-heading">Company</h3>
            <ul className="footer-links">
              {companyLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h3 className="footer-heading">Policies</h3>
            <ul className="footer-links">
              {legalLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
            <div className="footer-integrity-card">
              <ShieldCheck size={18} aria-hidden="true" />
              <p>Clear scope. Honest guidance. No guaranteed acceptance.</p>
            </div>
          </div>
        </div>

        <div className="footer-disclaimer">
          <p>
            <strong>Disclaimer:</strong> ResearchNest provides research guidance, editorial, analytical, and
            publication-preparation services within the scope agreed with each client. Publication and acceptance decisions
            are made solely by journals, conference committees, and publishers. Clients remain responsible for the accuracy
            of their research, data, approvals, authorship declarations, and final submissions.
          </p>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} ResearchNest. All rights reserved.</p>
          <p className="footer-bottom-note">Supporting Research. Strengthening Communication.</p>
          <Link href="/admin" className="footer-admin-link">
            Team sign in
          </Link>
        </div>
      </div>
    </footer>
  );
}
