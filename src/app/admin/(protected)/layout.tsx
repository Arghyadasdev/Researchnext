import { AdminShell } from "@/components/admin/AdminShell";
import { requireAdmin } from "@/lib/auth";
import { oneRow } from "@/lib/db";
import { getMailConfig } from "@/lib/email";

export const dynamic = "force-dynamic";

export default async function AdminProtectedLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const mail = getMailConfig();
  const newCount = Number(oneRow<{ c: number }>("SELECT COUNT(*) AS c FROM enquiries WHERE status = 'new'")?.c ?? 0);

  return (
    <AdminShell
      admin={{ name: admin.name, email: admin.email, role: admin.role }}
      mail={{ provider: mail.provider, configured: mail.configured, label: mail.label }}
      newCount={newCount}
    >
      {children}
    </AdminShell>
  );
}
