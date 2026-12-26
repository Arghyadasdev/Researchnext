"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { NAV_LINKS, SERVICE_NAV_LINKS } from "@/lib/content";
import { CONTACT_EMAIL } from "@/lib/format";
import { Logo } from "./Logo";

export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setServicesOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [mobileOpen]);

  const isServiceRoute = SERVICE_NAV_LINKS.some((item) => pathname === item.href);

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
        <div className="container header-inner">
          <Logo />

          <nav className="desktop-nav" aria-label="Primary navigation">
            <ul className="nav-list">
              <li>
                <Link href="/" className={`nav-link ${pathname === "/" ? "is-active" : ""}`}>
                  Home
                </Link>
              </li>
              <li
                className={`nav-dropdown ${servicesOpen ? "is-open" : ""} ${isServiceRoute ? "is-current" : ""}`}
                onMouseLeave={() => setServicesOpen(false)}
                onKeyDown={(event) => {
                  if (event.key === "Escape") setServicesOpen(false);
                }}
              >
                <button
                  type="button"
                  className={`nav-link nav-dropdown-trigger ${isServiceRoute ? "is-active" : ""}`}
                  aria-expanded={servicesOpen}
                  aria-haspopup="true"
                  onClick={() => setServicesOpen((value) => !value)}
                >
                  Services
                  <ChevronDown size={14} strokeWidth={2.4} aria-hidden="true" />
                </button>
                <div className="nav-dropdown-menu">
                  <div className="nav-dropdown-panel">
                    <p className="dropdown-kicker">Where we help</p>
                    {SERVICE_NAV_LINKS.map((item, index) => (
                      <Link key={item.href} href={item.href} className="dropdown-item" onClick={() => setServicesOpen(false)}>
                        <span className="dropdown-index">0{index + 1}</span>
                        <span className="dropdown-copy">
                          <span className="dropdown-title">{item.label}</span>
                          <span className="dropdown-note">{item.note}</span>
                        </span>
                        <ArrowUpRight size={16} aria-hidden="true" />
                      </Link>
                    ))}
                    <div className="dropdown-footer">
                      <Link href="/pricing" onClick={() => setServicesOpen(false)}>
                        View pricing &amp; packages <ArrowRight size={14} aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </div>
              </li>
              {NAV_LINKS.slice(1).map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={`nav-link ${pathname === item.href ? "is-active" : ""}`}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="header-actions">
            <Link href="/contact" className="btn btn-primary btn-sm header-cta">
              Get a Research Consultation
              <ArrowUpRight size={15} strokeWidth={2.4} aria-hidden="true" />
            </Link>
            <button
              type="button"
              className="mobile-toggle"
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              aria-controls="mobile-drawer"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={21} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <div
        className={`mobile-backdrop ${mobileOpen ? "is-open" : ""}`}
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />
      <aside
        id="mobile-drawer"
        className={`mobile-drawer ${mobileOpen ? "is-open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
        aria-hidden={!mobileOpen}
      >
        <div className="mobile-drawer-head">
          <Logo />
          <button type="button" className="mobile-close" aria-label="Close navigation menu" onClick={() => setMobileOpen(false)}>
            <X size={21} aria-hidden="true" />
          </button>
        </div>
        <div className="mobile-drawer-body">
          <nav aria-label="Mobile navigation">
            <Link href="/" className={`mobile-link ${pathname === "/" ? "is-active" : ""}`}>
              Home
            </Link>
            <div className="mobile-services">
              <p className="mobile-label">Services</p>
              {SERVICE_NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`mobile-service-link ${pathname === item.href ? "is-active" : ""}`}
                >
                  <span>{item.label}</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              ))}
            </div>
            {NAV_LINKS.slice(1).map((item) => (
              <Link key={item.href} href={item.href} className={`mobile-link ${pathname === item.href ? "is-active" : ""}`}>
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mobile-drawer-foot">
            <Link href="/contact" className="btn btn-primary btn-block" onClick={() => setMobileOpen(false)}>
              Get a Research Consultation
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
            <p>
              Or email us at <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
