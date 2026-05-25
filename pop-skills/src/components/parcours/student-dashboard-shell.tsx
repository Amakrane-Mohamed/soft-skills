import Image from "next/image";
import Link from "next/link";
import { Urbanist } from "next/font/google";
import { StudentDashboardHomeGreeting } from "@/components/parcours/student-dashboard-home-greeting";
import { StudentDashboardNav } from "@/components/parcours/student-dashboard-nav";
import { DashboardSidebarAvatar } from "@/components/ui/dashboard-sidebar-avatar";

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
});

type Props = {
  locale: string;
  userName: string;
  accountEmail: string;
  avatarUrl?: string;
  collapseSidebarLabel: string;
  logoutAriaLabel: string;
  statusLabel?: string;
  children: React.ReactNode;
};

export function StudentDashboardShell({
  locale,
  userName,
  accountEmail,
  avatarUrl,
  collapseSidebarLabel,
  logoutAriaLabel,
  statusLabel,
  children,
}: Props) {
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
                    d="M9 1.5H3C2.17157 1.5 1.5 2.17157 1.5 3V9C1.5 9.82843 2.17157 10.5 3 10.5H9L9 1.5ZM10.5 1.5H11C11.8284 1.5 12.5 2.17157 12.5 3V9C12.5 9.82843 11.8284 10.5 11 10.5H10.5L10.5 1.5ZM14 3C14 1.34315 12.6569 0 11 0H3C1.34315 0 0 1.34315 0 3V9C0 10.6569 1.34315 12 3 12H11C12.6569 12 14 10.6569 14 9V3Z"
                    fill="#18181B"
                  />
                </svg>
              </button>
            </div>

            <StudentDashboardNav locale={locale} urbanistClassName={urbanist.className} />
          </div>

          <div className="mt-auto flex min-w-0 items-center gap-2 rounded-xl border border-[#E4E4E7] bg-white p-3">
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              <DashboardSidebarAvatar imageUrl={avatarUrl} />
              <div className={`${urbanist.className} min-w-0`}>
                <p className="truncate text-sm font-medium text-[#18181B]">{userName}</p>
                <p className="truncate text-xs text-[#71717A]">{accountEmail}</p>
              </div>
            </div>
            <Link href={`/${locale}/auth/logout`} className="shrink-0 text-[#52525B]" aria-label={logoutAriaLabel}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
                <path d="M6 2.5H4.5C3.94772 2.5 3.5 2.94772 3.5 3.5V12.5C3.5 13.0523 3.94772 13.5 4.5 13.5H6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                <path d="M9.5 5L12.5 8L9.5 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M12 8H7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </Link>
          </div>
        </aside>

        <section className={`${urbanist.className} flex min-h-0 min-w-0 flex-1 flex-col gap-4`}>
          <StudentDashboardHomeGreeting
            locale={locale}
            userName={userName}
            statusLabel={statusLabel}
            urbanistClassName={urbanist.className}
          />
          {children}
        </section>
      </div>
    </main>
  );
}
