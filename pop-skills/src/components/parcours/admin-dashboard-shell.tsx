import Image from "next/image";
import { Urbanist } from "next/font/google";
import { AdminDashboardNav } from "@/components/parcours/admin-dashboard-nav";
import { AdminLogoutIconButton } from "@/components/parcours/admin-logout-icon-button";
import { DashboardSidebarAvatar } from "@/components/ui/dashboard-sidebar-avatar";

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["400", "500", "700", "800"],
  display: "swap",
});

type Props = {
  locale: string;
  adminName: string;
  accountEmail: string;
  avatarUrl?: string;
  collapseSidebarLabel: string;
  logoutAriaLabel: string;
  children: React.ReactNode;
};

export function AdminDashboardShell({
  locale,
  adminName,
  accountEmail,
  avatarUrl,
  collapseSidebarLabel,
  logoutAriaLabel,
  children,
}: Props) {
  const loc = locale === "en" ? "en" : "fr";

  return (
    <main className="min-h-screen bg-[#EAF4FB] p-4">
      <div className="flex min-h-[calc(100vh-2rem)] gap-4">
        <aside className="flex w-[271px] shrink-0 flex-col rounded-2xl border-r border-[#E4E4E7] bg-white px-4 pb-4 pt-6">
          <div>
            <div className="flex items-center justify-between">
              <Image
                src="/logos/logo_pop_skill_2.png"
                alt="PopSkills"
                width={110}
                height={29}
                className="h-[29px] w-auto object-contain object-left"
                priority
              />
              <button
                type="button"
                className="inline-flex size-6 items-center justify-center rounded-md text-[#18181B]"
                aria-label={collapseSidebarLabel}
              >
                <svg width="14" height="12" viewBox="0 0 14 12" fill="none" aria-hidden>
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M9 1.5H3C2.17157 1.5 1.5 2.17157 1.5 3V9C1.5 9.82843 2.17157 10.5 3 10.5H9L9 1.5ZM10.5 1.5H11C11.8284 1.5 12.5 2.17157 12.5 3V9C12.5 9.82843 11.8284 10.5 11 10.5H10.5L10.5 1.5ZM14 3C14 1.34315 12.6569 0 11 0H3C1.34315 0 -9.53674e-07 1.34315 -9.53674e-07 3V9C-9.53674e-07 10.6569 1.34315 12 3 12H11C12.6569 12 14 10.6569 14 9V3Z"
                    fill="#18181B"
                  />
                </svg>
              </button>
            </div>

            <AdminDashboardNav locale={locale} urbanistClassName={urbanist.className} />
          </div>

          <div className="mt-auto flex min-w-0 items-center gap-2 rounded-xl border border-[#E4E4E7] bg-white p-3">
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              <DashboardSidebarAvatar imageUrl={avatarUrl} />
              <div className={`min-w-0 ${urbanist.className}`}>
                <p className="truncate text-sm font-medium text-[#18181B]">{adminName}</p>
                <p className="truncate text-xs text-[#71717A]">{accountEmail}</p>
              </div>
            </div>
            <AdminLogoutIconButton locale={loc} ariaLabel={logoutAriaLabel} />
          </div>
        </aside>

        <section className={`${urbanist.className} flex min-h-0 min-w-0 flex-1 flex-col gap-4`}>
          {children}
        </section>
      </div>
    </main>
  );
}
