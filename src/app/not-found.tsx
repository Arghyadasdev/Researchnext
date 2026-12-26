import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";

export const metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <div className="site-shell">
      <SiteHeader />
      <main id="main">
        <section className="not-found">
          <div className="not-found-pattern" aria-hidden="true" />
          <div className="container not-found-inner">
            <span className="not-found-code">404</span>
            <span className="not-found-icon"><Compass size={26} aria-hidden="true" /></span>
            <p className="eyebrow">This page took a different path</p>
            <h1>We couldn&apos;t find that page.</h1>
            <p>
              The link may have changed, or the page may have moved. Let&apos;s get you back to something useful — explore
              our research services or start a conversation with us.
            </p>
            <div className="hero-actions">
              <Link href="/" className="btn btn-primary">
                <ArrowLeft size={16} aria-hidden="true" /> Back to homepage
              </Link>
              <Link href="/contact" className="btn btn-secondary">
                Contact ResearchNest
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
