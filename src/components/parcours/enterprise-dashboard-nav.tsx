"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { DashboardNavSettingsIcon } from "@/components/parcours/dashboard-nav-settings-icon";

type NavKey = "home" | "matching" | "offers" | "settings";

const labels: Record<string, Record<NavKey, string>> = {
  fr: {
    home: "Home",
    matching: "Matching",
    offers: "Mes offres",
    settings: "Paramètres",
  },
  en: {
    home: "Home",
    matching: "Matching",
    offers: "My job postings",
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
    case "matching":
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
    case "offers":
      return (
        <svg width="15" height="13" viewBox="0 0 15 13" fill="none" aria-hidden>
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M5.93934 2.56066L6.37868 3H7H12C12.8284 3 13.5 3.67157 13.5 4.5V9.5C13.5 10.3284 12.8284 11 12 11H3C2.17157 11 1.5 10.3284 1.5 9.5V3C1.5 2.17157 2.17157 1.5 3 1.5H4.25736C4.65518 1.5 5.03672 1.65804 5.31802 1.93934L5.93934 2.56066ZM0 3C0 1.34315 1.34315 0 3 0H4.25736C5.05301 0 5.81607 0.316071 6.37868 0.87868L7 1.5H12C13.6569 1.5 15 2.84315 15 4.5V9.5C15 11.1569 13.6569 12.5 12 12.5H3C1.34315 12.5 0 11.1569 0 9.5V3ZM4.25 5C3.83579 5 3.5 5.33579 3.5 5.75C3.5 6.16421 3.83579 6.5 4.25 6.5H10.75C11.1642 6.5 11.5 6.16421 11.5 5.75C11.5 5.33579 11.1642 5 10.75 5H4.25Z"
            fill={fill}
          />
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

export function EnterpriseDashboardNav({ locale, urbanistClassName }: Props) {
  const pathname = usePathname() ?? "";
  const lang = locale === "en" ? "en" : "fr";
  const t = labels[lang];

  const base = `/${locale}/parcours/entreprise`;
  const isHome = pathname === base || pathname === `${base}/`;
  const isMatching = pathname.includes("/matching");
  const isOffers = pathname.includes("/mes-offres");
  const isSettings = pathname.includes("/parametres");

  const items: { key: NavKey; href: string; disabled?: boolean }[] = [
    { key: "home", href: base },
    { key: "matching", href: `${base}/matching` },
    { key: "offers", href: `${base}/mes-offres` },
    { key: "settings", href: `${base}/parametres` },
  ];

  return (
    <nav className="mt-8 flex flex-col gap-1.5" aria-label="Entreprise dashboard">
      {items.map((item) => {
        const active =
          item.key === "home"
            ? isHome
            : item.key === "matching"
              ? isMatching
              : item.key === "offers"
                ? isOffers
                : item.key === "settings"
                  ? isSettings
                  : false;
        const content = (
          <>
            <span className="inline-flex size-4 shrink-0 items-center justify-center">
              {navIcon(item.key, active)}
            </span>
            <span>{t[item.key]}</span>
          </>
        );
        const className = `${urbanistClassName} inline-flex h-9 min-h-9 w-[239px] items-center gap-3 rounded-2xl border px-3 py-1.5 text-sm font-medium leading-[143%] ${
          active
            ? "border-[#E4E4E7] bg-[#F4F4F5] text-[#18181B]"
            : "border-transparent bg-transparent text-[#71717A] hover:bg-[#F8F8FA]"
        } ${item.disabled ? "pointer-events-none opacity-50" : ""}`;

        if (item.disabled) {
          return (
            <span key={item.key} className={className} aria-current={active ? "page" : undefined}>
              {content}
            </span>
          );
        }

        return (
          <Link
            key={item.key}
            href={item.href}
            className={className}
            aria-current={active ? "page" : undefined}
          >
            {content}
          </Link>
        );
      })}
    </nav>
  );
}
