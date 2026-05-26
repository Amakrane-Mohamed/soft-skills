"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { DashboardNavSettingsIcon } from "@/components/parcours/dashboard-nav-settings-icon";

type NavKey = "home" | "talents" | "entreprises" | "settings";

const labels: Record<string, Record<NavKey, string>> = {
  fr: {
    home: "Home",
    talents: "Talents",
    entreprises: "Entreprises",
    settings: "Paramètres",
  },
  en: {
    home: "Home",
    talents: "Talents",
    entreprises: "Companies",
    settings: "Settings",
  },
};

function navIcon(key: NavKey, active: boolean) {
  const fill = active ? "#18181B" : "#71717A";

  switch (key) {
    case "home":
      return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M12.5 12.6178C12.8069 12.3432 13 11.944 13 11.4998V6.97698C13 6.51127 12.7837 6.07198 12.4146 5.78804L8.91457 3.09573C8.37539 2.68098 7.62461 2.68098 7.08543 3.09573L3.58543 5.78804C3.53929 5.82353 3.49554 5.86145 3.4543 5.90155C3.16561 6.18222 3 6.56948 3 6.97698V11.4998C3 11.944 3.19313 12.3432 3.5 12.6178C3.7638 12.8539 4.11167 12.9981 4.49316 12.9998C4.49544 12.9998 4.49772 12.9998 4.5 12.9998L5 12.9998V9.49976C5 8.39519 5.89543 7.49976 7 7.49976H9C10.1046 7.49976 11 8.39518 11 9.49976V12.9998H11.5C11.5023 12.9998 11.5046 12.9998 11.5068 12.9998C11.8883 12.9981 12.2362 12.8539 12.5 12.6178ZM14.5 11.4998C14.5 13.1566 13.1569 14.4998 11.5 14.4998H4.5C2.84315 14.4998 1.5 13.1566 1.5 11.4998V6.97698C1.5 6.04557 1.93261 5.16699 2.67087 4.5991L6.17087 1.9068C7.24922 1.07729 8.75078 1.07729 9.82913 1.9068L13.3291 4.5991C13.4214 4.67009 13.5089 4.74593 13.5914 4.82612C14.1688 5.38746 14.5 6.162 14.5 6.97698V11.4998ZM9.5 9.49976C9.5 9.22361 9.27614 8.99976 9 8.99976H7C6.72386 8.99976 6.5 9.22361 6.5 9.49976V12.9998H9.5V9.49976Z"
            fill={fill}
          />
        </svg>
      );
    case "talents":
      return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M5.5 6C6.32843 6 7 5.32843 7 4.5C7 3.67157 6.32843 3 5.5 3C4.67157 3 4 3.67157 4 4.5C4 5.32843 4.67157 6 5.5 6ZM5.5 7.5C7.15685 7.5 8.5 6.15685 8.5 4.5C8.5 2.84315 7.15685 1.5 5.5 1.5C3.84315 1.5 2.5 2.84315 2.5 4.5C2.5 6.15685 3.84315 7.5 5.5 7.5ZM2.47125 10.3859C1.69423 10.9255 1.5 11.4485 1.5 11.6923C1.5 12.1384 1.86162 12.5 2.30769 12.5H8.69231C9.13838 12.5 9.5 12.1384 9.5 11.6923C9.5 11.4485 9.30577 10.9255 8.52875 10.3859C7.79249 9.87456 6.71829 9.5 5.5 9.5C4.28171 9.5 3.20751 9.87456 2.47125 10.3859ZM0 11.6923C0 9.84615 2.475 8 5.5 8C6.68089 8 7.77796 8.28134 8.67669 8.7342C9.45014 8.28579 10.4333 8 11.5 8C13.975 8 16 9.53846 16 11.0769C16 12.139 15.139 13 14.0769 13H10.594C10.1778 13.604 9.4813 14 8.69231 14H2.30769C1.03319 14 0 12.9668 0 11.6923ZM10.9911 11.5H14.0769C14.3106 11.5 14.5 11.3106 14.5 11.0769C14.5 10.9743 14.4039 10.6048 13.8119 10.1861C13.2575 9.79397 12.437 9.5 11.5 9.5C10.9828 9.5 10.5012 9.58955 10.0802 9.73573C10.6064 10.2701 10.9342 10.8815 10.9911 11.5ZM12.5 5C12.5 5.55228 12.0523 6 11.5 6C10.9477 6 10.5 5.55228 10.5 5C10.5 4.44772 10.9477 4 11.5 4C12.0523 4 12.5 4.44772 12.5 5ZM14 5C14 6.38071 12.8807 7.5 11.5 7.5C10.1193 7.5 9 6.38071 9 5C9 3.61929 10.1193 2.5 11.5 2.5C12.8807 2.5 14 3.61929 14 5Z"
            fill={fill}
          />
        </svg>
      );
    case "entreprises":
      return (
        <svg width="16" height="16" viewBox="0 0 16 24" fill="none" aria-hidden>
          <path
            d="M4 17.6667V5.66671C4 5.31309 4.14048 4.97395 4.39052 4.7239C4.64057 4.47385 4.97971 4.33337 5.33333 4.33337H10.6667C11.0203 4.33337 11.3594 4.47385 11.6095 4.7239C11.8595 4.97395 12 5.31309 12 5.66671V17.6667H4Z"
            stroke={fill}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M4.00016 11H2.66683C2.31321 11 1.97407 11.1405 1.72402 11.3905C1.47397 11.6406 1.3335 11.9797 1.3335 12.3333V16.3333C1.3335 16.687 1.47397 17.0261 1.72402 17.2761C1.97407 17.5262 2.31321 17.6667 2.66683 17.6667H4.00016"
            stroke={fill}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M12 9H13.3333C13.687 9 14.0261 9.14048 14.2761 9.39052C14.5262 9.64057 14.6667 9.97971 14.6667 10.3333V16.3333C14.6667 16.687 14.5262 17.0261 14.2761 17.2761C14.0261 17.5262 13.687 17.6667 13.3333 17.6667H12"
            stroke={fill}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M6.6665 7H9.33317" stroke={fill} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <path
            d="M6.6665 9.66663H9.33317"
            stroke={fill}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M6.6665 12.3334H9.33317"
            stroke={fill}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M6.6665 15H9.33317" stroke={fill} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "settings":
      return <DashboardNavSettingsIcon stroke={fill} />;
    default:
      return null;
  }
}

type Props = {
  locale: string;
  urbanistClassName: string;
};

export function AdminDashboardNav({ locale, urbanistClassName }: Props) {
  const pathname = usePathname() ?? "";
  const lang = locale === "en" ? "en" : "fr";
  const t = labels[lang];
  const base = `/${locale}/parcours/admin`;

  const isHome = pathname === base || pathname === `${base}/`;
  const isTalents = pathname.includes("/talents");
  const isEntreprises = pathname.includes("/entreprises");
  const isSettings = pathname.includes("/parametres");

  const items: { key: NavKey; href: string }[] = [
    { key: "home", href: base },
    { key: "talents", href: `${base}/talents` },
    { key: "entreprises", href: `${base}/entreprises` },
    { key: "settings", href: `${base}/parametres` },
  ];

  return (
    <nav className="mt-8 flex flex-col gap-1.5" aria-label="Admin dashboard">
      {items.map((item) => {
        const active =
          item.key === "home"
            ? isHome
            : item.key === "talents"
              ? isTalents
              : item.key === "entreprises"
                ? isEntreprises
                : item.key === "settings"
                  ? isSettings
                  : false;

        return (
          <Link
            key={item.key}
            href={item.href}
            className={`${urbanistClassName} inline-flex h-9 min-h-9 w-[239px] items-center gap-3 rounded-2xl border px-3 py-1.5 text-sm font-medium leading-[143%] ${
              active
                ? "border-[#E4E4E7] bg-[#F4F4F5] text-[#18181B]"
                : "border-transparent bg-transparent text-[#71717A] hover:bg-[#F8F8FA]"
            }`}
            aria-current={active ? "page" : undefined}
          >
            <span className="inline-flex size-4 shrink-0 items-center justify-center">
              {navIcon(item.key, active)}
            </span>
            <span>{t[item.key]}</span>
          </Link>
        );
      })}
    </nav>
  );
}
