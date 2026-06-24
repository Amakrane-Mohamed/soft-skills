"use client";

import { clearLocalEnterpriseState } from "@/lib/onboarding/enterprise-storage";
import { clearLocalStudentState } from "@/lib/onboarding/storage";

type Props = {
  locale: string;
  ariaLabel: string;
  className?: string;
};

export function DashboardLogoutLink({ locale, ariaLabel, className }: Props) {
  function onLogout() {
    clearLocalStudentState();
    clearLocalEnterpriseState();
    window.location.href = `/${locale}/auth/logout`;
  }

  return (
    <button
      type="button"
      onClick={onLogout}
      className={className ?? "shrink-0 text-[#52525B]"}
      aria-label={ariaLabel}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
        <path
          d="M6 2.5H4.5C3.94772 2.5 3.5 2.94772 3.5 3.5V12.5C3.5 13.0523 3.94772 13.5 4.5 13.5H6"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M9.5 5L12.5 8L9.5 11"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M12 8H7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </button>
  );
}
