"use client";

import { usePathname } from "next/navigation";

type Props = {
  locale: string;
  userName: string;
  statusLabel?: string;
  urbanistClassName: string;
};

export function StudentDashboardHomeGreeting({ locale, userName, statusLabel, urbanistClassName }: Props) {
  const pathname = usePathname();
  const home = `/${locale}/parcours/etudiant`;
  const onHome = pathname === home || pathname === `${home}/`;

  if (!onHome) return null;

  return (
    <header className={`${urbanistClassName} flex items-center justify-between px-3 py-1`}>
      <h1 className="text-2xl font-bold leading-[134%] text-[#14415F]">
        {locale === "fr" ? "Bonjour" : "Hello"}, {userName} <span aria-hidden>👋</span>
      </h1>
      {statusLabel ? (
        <span className="inline-flex h-6 items-center gap-1 rounded-xl bg-[#F5A52426] px-1.5 py-1 text-xs font-medium leading-[134%] text-[#DC952A]">
          <svg width="11" height="11" viewBox="0 0 11 11" fill="none" aria-hidden>
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M9.37499 5.25C9.37499 7.52817 7.52817 9.37499 5.25 9.37499C2.97182 9.37499 1.125 7.52817 1.125 5.25C1.125 2.97182 2.97182 1.125 5.25 1.125C7.52817 1.125 9.37499 2.97182 9.37499 5.25ZM10.5 5.25C10.5 8.14949 8.14949 10.5 5.25 10.5C2.3505 10.5 0 8.14949 0 5.25C0 2.3505 2.3505 0 5.25 0C8.14949 0 10.5 2.3505 10.5 5.25ZM5.8125 2.625C5.8125 2.31434 5.56066 2.0625 5.25 2.0625C4.93934 2.0625 4.6875 2.31434 4.6875 2.625V5.25C4.6875 5.42705 4.77086 5.59377 4.9125 5.7L6.4125 6.825C6.66102 7.01139 7.0136 6.96102 7.2 6.7125C7.38639 6.46397 7.33602 6.11139 7.0875 5.925L5.8125 4.96875V2.625Z"
              fill="#DC952A"
            />
          </svg>
          {statusLabel}
        </span>
      ) : null}
    </header>
  );
}
