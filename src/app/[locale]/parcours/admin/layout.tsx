import { redirect } from "next/navigation";
import { AdminDashboardShell } from "@/components/parcours/admin-dashboard-shell";
import { getAdminSession } from "@/lib/admin-auth";
import { dicebearPersonasAvatarUrl } from "@/lib/student-avatar-url";

export default async function ParcoursAdminLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const loc = locale === "en" ? "en" : "fr";
  const session = await getAdminSession();
  if (!session) {
    const next = encodeURIComponent(`/${loc}/parcours/admin`);
    redirect(`/${loc}/auth/admin/login?next=${next}`);
  }

  const email = session.email;
  const adminName =
    loc === "en" ? "PopSkills Admin" : "Administrateur PopSkills";

  return (
    <AdminDashboardShell
      locale={locale}
      adminName={adminName}
      accountEmail={email}
      avatarUrl={dicebearPersonasAvatarUrl(email)}
      collapseSidebarLabel={loc === "en" ? "Toggle sidebar" : "Réduire le menu"}
      logoutAriaLabel={loc === "en" ? "Log out" : "Déconnexion"}
    >
      {children}
    </AdminDashboardShell>
  );
}
