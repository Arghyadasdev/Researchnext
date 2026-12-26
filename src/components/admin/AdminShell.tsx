"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  ExternalLink,
  FileText,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Search,
  Settings,
  Users,
  X,
} from "lucide-react";
import { logoutAction } from "@/app/admin/actions";
import { Logo } from "@/components/site/Logo";
import { adminRoleLabel, initials } from "@/lib/format";

const NAV_ITEMS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/enquiries", label: "Enquiries", icon: Inbox, badgeKey: "enquiries" },
  { href: "/admin/projects", label: "Projects", icon: FolderKanban },
  { href: "/admin/papers", label: "Manuscripts", icon: FileText },
  { href: "/admin/outbox", label: "Outbox", icon: Mail },
  { href: "/admin/activity", label: "Activity", icon: Activity },
  { href: "/admin/team", label: "Team", icon: Users, ownerOnly: true },
  { href: "/admin/settings", label: "Settings", icon: Settings },
] as const;

export function AdminShell({
  admin,
  mail,
  newCount,
  children,
}: {
  admin: { name: string; email: string; role: string };
  mail: { provider: string; configured: boolean; label: string };
  newCount: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(true);
        window.requestAnimationFrame(() => {
          searchRef.current?.focus();
          searchRef.current?.select();
        });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const isOwner = admin.role === "owner";
  const visibleNav = NAV_ITEMS.filter((item) => !("ownerOnly" in item && item.ownerOnly) || isOwner);

  return (
    <div className="admin-shell">
      <div
        className={`admin-backdrop ${open ? "is-open" : ""}`}
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />
      <aside className={`admin-sidebar ${open ? "is-open" : ""}`} aria-label="Admin navigation">
        <div className="admin-brand-row">
          <Logo tone="light" href="/admin" />
          <button type="button" className="admin-sidebar-close" onClick={() => setOpen(false)} aria-label="Close menu">
            <X size={19} aria-hidden="true" />
          </button>
        </div>

        <div className="admin-workspace-tag">
          <span>RN</span>
          <div>
            <strong>Team workspace</strong>
            <small>Enquiries · projects · manuscripts</small>
          </div>
        </div>

        <form className="admin-search-box" action="/admin/search" method="get" role="search">
          <Search size={15} aria-hidden="true" />
          <input
            ref={searchRef}
            type="search"
            name="q"
            placeholder="Search everything…"
            aria-label="Search the workspace"
            autoComplete="off"
          />
          <kbd title="Press Ctrl+K to search">Ctrl K</kbd>
        </form>

        <nav className="admin-nav" aria-label="Workspace navigation">
          <p className="admin-nav-label">Workspace</p>
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active =
              "exact" in item && item.exact
                ? pathname === item.href
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            const badge = "badgeKey" in item && item.badgeKey === "enquiries" && newCount > 0 ? newCount : null;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`admin-nav-link ${active ? "is-active" : ""}`}
                aria-current={active ? "page" : undefined}
              >
                <Icon size={18} strokeWidth={1.9} aria-hidden="true" />
                <span>{item.label}</span>
                {badge ? <em>{badge}</em> : null}
              </Link>
            );
          })}

          <p className="admin-nav-label admin-nav-label--spaced">Shortcuts</p>
          <Link href="/admin/projects/new" className="admin-nav-link admin-nav-link--soft">
            <span className="admin-nav-plus">+</span>
            <span>New project</span>
          </Link>
          <Link href="/admin/enquiries?status=new" className="admin-nav-link admin-nav-link--soft">
            <span className="admin-nav-plus">•</span>
            <span>New enquiries</span>
          </Link>
        </nav>

        <div className="admin-sidebar-bottom">
          <div className={`admin-mail-status ${mail.configured ? "is-live" : "is-outbox"}`}>
            <i aria-hidden="true" />
            <div>
              <strong>{mail.configured ? `Email via ${mail.label}` : "Outbox mode"}</strong>
              <small>{mail.configured ? "Live delivery is on" : "Configure Resend or SMTP"}</small>
            </div>
          </div>
          <Link href="/" target="_blank" className="admin-site-link">
            View public website <ExternalLink size={13} aria-hidden="true" />
          </Link>
          <div className="admin-user">
            <span className="admin-avatar">{initials(admin.name)}</span>
            <div className="admin-user-copy">
              <strong>
                {admin.name}
                <span className="admin-role-chip">{adminRoleLabel(admin.role)}</span>
              </strong>
              <small>{admin.email}</small>
            </div>
            <form action={logoutAction}>
              <button type="submit" className="admin-logout" aria-label="Sign out" title="Sign out">
                <LogOut size={16} aria-hidden="true" />
              </button>
            </form>
          </div>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-mobile-bar">
          <Logo href="/admin" />
          <div className="admin-mobile-actions">
            <Link href="/admin/search" className="admin-menu-btn" aria-label="Search workspace">
              <Search size={19} aria-hidden="true" />
            </Link>
            <button type="button" className="admin-menu-btn" onClick={() => setOpen(true)} aria-label="Open admin menu" aria-expanded={open}>
              <Menu size={20} aria-hidden="true" />
            </button>
          </div>
        </header>
        <div className="admin-content">{children}</div>
      </div>
    </div>
  );
}
