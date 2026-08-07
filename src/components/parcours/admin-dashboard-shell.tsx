"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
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
  collapseSidebarLabel: _collapseSidebarLabel,
  logoutAriaLabel,
  children,
}: Props) {
  const loc = locale === "en" ? "en" : "fr";
  const pathname = usePathname();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const isEn = locale === "en";
  const openLabel = isEn ? "Open menu" : "Ouvrir le menu";
  const closeLabel = isEn ? "Close menu" : "Fermer le menu";

  useEffect(() => {
    setMobileNavOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileNavOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [mobileNavOpen]);

  const sidebar = (
    <aside className="flex h-full w-[271px] max-w-[85vw] shrink-0 flex-col rounded-2xl border-r border-[#E4E4E7] bg-white px-4 pb-4 pt-6">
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
            className="inline-flex size-6 items-center justify-center rounded-md text-[#18181B] lg:hidden"
            aria-label={closeLabel}
            onClick={() => setMobileNavOpen(false)}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
              <path d="M3 3L11 11M11 3L3 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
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
  );

  return (
    <main className="min-h-screen bg-[#EAF4FB] p-3 sm:p-4">
      <div className="flex min-h-[calc(100vh-1.5rem)] gap-3 sm:min-h-[calc(100vh-2rem)] sm:gap-4">
        <div className="hidden lg:flex">{sidebar}</div>

        {mobileNavOpen ? (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button
              type="button"
              className="absolute inset-0 bg-black/40"
              aria-label={closeLabel}
              onClick={() => setMobileNavOpen(false)}
            />
            <div className="absolute inset-y-0 left-0 p-3">{sidebar}</div>
          </div>
        ) : null}

        <section className={`${urbanist.className} flex min-h-0 min-w-0 flex-1 flex-col gap-4`}>
          <div className="flex items-center gap-3 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#DEDEE0] bg-white px-3 text-sm font-medium text-[#14415F]"
              aria-label={openLabel}
            >
              <svg width="16" height="12" viewBox="0 0 16 12" fill="none" aria-hidden>
                <path d="M1 1H15M1 6H15M1 11H15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              Menu
            </button>
          </div>
          {children}
        </section>
      </div>
    </main>
  );
}
