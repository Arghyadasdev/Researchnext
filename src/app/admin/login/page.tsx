import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, FileText, Flag, Inbox, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/site/Logo";
import { ensureSeedAdmin, getAdmin } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = {
  title: "Team Sign In",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const features = [
  {
    icon: Inbox,
    title: "Enquiries that become projects",
    text: "Review each research brief and convert it into a managed workspace in one step.",
  },
  {
    icon: FileText,
    title: "Manuscripts and files in one place",
    text: "Move papers through every stage, upload versions, and choose what the client can see.",
  },
  {
    icon: Flag,
    title: "Milestones and updates that stay clear",
    text: "Track deadlines, share progress on a private client tracker, and send updates by email.",
  },
];

export default async function AdminLoginPage() {
  const admin = await getAdmin();
  if (admin) redirect("/admin");
  ensureSeedAdmin();

  return (
    <main className="login-shell">
      <section className="login-visual">
        <div className="login-visual-pattern" aria-hidden="true" />
        <div className="login-visual-inner">
          <Logo tone="light" />

          <div className="login-headline">
            <p className="eyebrow eyebrow--light">ResearchNest team workspace</p>
            <h1>
              Every project, <em>clearly in view.</em>
            </h1>
            <p>
              From the first enquiry to the final handover — manage clients, manuscripts, milestones, files, and client
              updates in one calm workspace.
            </p>
          </div>

          <div className="login-feature-list">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.title} className="login-feature">
                  <span><Icon size={18} aria-hidden="true" /></span>
                  <div>
                    <strong>{feature.title}</strong>
                    <small>{feature.text}</small>
                  </div>
                </div>
              );
            })}
          </div>

          <p className="login-visual-foot">
            <ShieldCheck size={15} aria-hidden="true" /> Private access · authorised team members only
          </p>
        </div>
      </section>

      <section className="login-panel">
        <div className="login-panel-inner">
          <Link href="/" className="login-back">
            <ArrowLeft size={15} aria-hidden="true" /> Back to website
          </Link>

          <div className="login-card">
            <p className="eyebrow">Team sign in</p>
            <h2>Welcome back.</h2>
            <p className="login-card-lead">Sign in to manage enquiries, projects, manuscripts, and client updates.</p>
            <LoginForm />
            <details className="login-demo">
              <summary>First time signing in?</summary>
              <p>
                Use the admin email and password configured in <code>.env.local</code>. If you have not changed them, the
                local preview defaults are listed in the project README.
              </p>
            </details>
          </div>

          <p className="login-copyright">© {new Date().getFullYear()} ResearchNest · Team workspace</p>
        </div>
      </section>
    </main>
  );
}
