"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type NavKey = "home" | "profile" | "offers" | "applications" | "companies" | "settings";

const labels: Record<string, Record<NavKey, string>> = {
  fr: {
    home: "Home",
    profile: "Profil",
    offers: "Offres",
    applications: "Candidatures",
    companies: "Entreprises",
    settings: "Paramètres",
  },
  en: {
    home: "Home",
    profile: "Profile",
    offers: "Jobs",
    applications: "Applications",
    companies: "Companies",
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
    case "profile":
      return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M10 4.5C10 5.60457 9.10457 6.5 8 6.5C6.89543 6.5 6 5.60457 6 4.5C6 3.39543 6.89543 2.5 8 2.5C9.10457 2.5 10 3.39543 10 4.5ZM11.5 4.5C11.5 6.433 9.933 8 8 8C6.067 8 4.5 6.433 4.5 4.5C4.5 2.567 6.067 1 8 1C9.933 1 11.5 2.567 11.5 4.5ZM2.5 12.5C2.5 12.2955 2.72027 11.6911 3.81956 11.0413C4.83752 10.4395 6.31979 10 8 10C9.68021 10 11.1625 10.4395 12.1804 11.0413C13.2797 11.6911 13.5 12.2955 13.5 12.5C13.5 13.0523 13.0523 13.5 12.5 13.5H3.5C2.94772 13.5 2.5 13.0523 2.5 12.5ZM8 8.5C4.15 8.5 1 10.5 1 12.5C1 13.8807 2.11929 15 3.5 15H12.5C13.8807 15 15 13.8807 15 12.5C15 10.5 11.85 8.5 8 8.5Z"
            fill={fill}
          />
        </svg>
      );
    case "offers":
      return (
        <svg width="12" height="14" viewBox="0 0 12 14" fill="none" aria-hidden>
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M9 12.5H3C2.17157 12.5 1.5 11.8284 1.5 11L1.5 3C1.5 2.17157 2.17157 1.5 3 1.5L5 1.5V4C5 5.65685 6.34315 7 8 7H10.5V11C10.5 11.8284 9.82843 12.5 9 12.5ZM10.3033 5.5C10.2375 5.38462 10.1562 5.27752 10.0607 5.18198L6.81802 1.93934C6.72248 1.8438 6.61538 1.76248 6.5 1.69674V4C6.5 4.82843 7.17157 5.5 8 5.5H10.3033ZM11.1213 4.12132C11.6839 4.68393 12 5.44699 12 6.24264L12 11C12 12.6569 10.6569 14 9 14H3C1.34315 14 0 12.6569 0 11V3C0 1.34315 1.34315 0 3 0H5.75736C6.55301 0 7.31607 0.316071 7.87868 0.87868L11.1213 4.12132Z"
            fill={fill}
          />
        </svg>
      );
    case "applications":
      return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M6.43934 4.06066L6.87868 4.5H7.5H12.5C13.3284 4.5 14 5.17157 14 6V11C14 11.8284 13.3284 12.5 12.5 12.5H3.5C2.67157 12.5 2 11.8284 2 11V4.5C2 3.67157 2.67157 3 3.5 3H4.75736C5.15518 3 5.53672 3.15804 5.81802 3.43934L6.43934 4.06066ZM0.5 4.5C0.5 2.84315 1.84315 1.5 3.5 1.5H4.75736C5.55301 1.5 6.31607 1.81607 6.87868 2.37868L7.5 3H12.5C14.1569 3 15.5 4.34315 15.5 6V11C15.5 12.6569 14.1569 14 12.5 14H3.5C1.84315 14 0.5 12.6569 0.5 11V4.5ZM4.75 6.5C4.33579 6.5 4 6.83579 4 7.25C4 7.66421 4.33579 8 4.75 8H11.25C11.6642 8 12 7.66421 12 7.25C12 6.83579 11.6642 6.5 11.25 6.5H4.75Z"
            fill={fill}
          />
        </svg>
      );
    case "companies":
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
      return (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
          <path
            d="M8.14667 4.3335H7.85334C7.49971 4.3335 7.16058 4.47397 6.91053 4.72402C6.66048 4.97407 6.52 5.31321 6.52 5.66683V5.78683C6.51976 6.02065 6.45804 6.25029 6.34103 6.45272C6.22402 6.65515 6.05583 6.82325 5.85334 6.94016L5.56667 7.10683C5.36398 7.22385 5.13405 7.28546 4.9 7.28546C4.66595 7.28546 4.43603 7.22385 4.23334 7.10683L4.13334 7.0535C3.82738 6.87701 3.46389 6.82913 3.12267 6.92037C2.78145 7.01161 2.49037 7.23452 2.31333 7.54016L2.16667 7.7935C1.99018 8.09945 1.9423 8.46294 2.03354 8.80416C2.12478 9.14539 2.34769 9.43646 2.65333 9.6135L2.75333 9.68016C2.95485 9.79651 3.12241 9.96356 3.23937 10.1647C3.35632 10.3659 3.4186 10.5941 3.42 10.8268V11.1668C3.42093 11.4018 3.35977 11.6328 3.2427 11.8365C3.12563 12.0402 2.95681 12.2094 2.75333 12.3268L2.65333 12.3868C2.34769 12.5639 2.12478 12.8549 2.03354 13.1962C1.9423 13.5374 1.99018 13.9009 2.16667 14.2068L2.31333 14.4602C2.49037 14.7658 2.78145 14.9887 3.12267 15.08C3.46389 15.1712 3.82738 15.1233 4.13334 14.9468L4.23334 14.8935C4.43603 14.7765 4.66595 14.7149 4.9 14.7149C5.13405 14.7149 5.36398 14.7765 5.56667 14.8935L5.85334 15.0602C6.05583 15.1771 6.22402 15.3452 6.34103 15.5476C6.45804 15.75 6.51976 15.9797 6.52 16.2135V16.3335C6.52 16.6871 6.66048 17.0263 6.91053 17.2763C7.16058 17.5264 7.49971 17.6668 7.85334 17.6668H8.14667C8.50029 17.6668 8.83943 17.5264 9.08948 17.2763C9.33953 17.0263 9.48 16.6871 9.48 16.3335V16.2135C9.48024 15.9797 9.54197 15.75 9.65898 15.5476C9.77599 15.3452 9.94418 15.1771 10.1467 15.0602L10.4333 14.8935C10.636 14.7765 10.866 14.7149 11.1 14.7149C11.3341 14.7149 11.564 14.7765 11.7667 14.8935L11.8667 14.9468C12.1726 15.1233 12.5361 15.1712 12.8773 15.08C13.2186 14.9887 13.5096 14.7658 13.6867 14.4602L13.8333 14.2002C14.0098 13.8942 14.0577 13.5307 13.9665 13.1895C13.8752 12.8483 13.6523 12.5572 13.3467 12.3802L13.2467 12.3268C13.0432 12.2094 12.8744 12.0402 12.7573 11.8365C12.6402 11.6328 12.5791 11.4018 12.58 11.1668V10.8335C12.5791 10.5986 12.6402 10.3675 12.7573 10.1638C12.8744 9.96012 13.0432 9.79097 13.2467 9.6735L13.3467 9.6135C13.6523 9.43646 13.8752 9.14539 13.9665 8.80416C14.0577 8.46294 14.0098 8.09945 13.8333 7.7935L13.6867 7.54016C13.5096 7.23452 13.2186 7.01161 12.8773 6.92037C12.5361 6.82913 12.1726 6.87701 11.8667 7.0535L11.7667 7.10683C11.564 7.22385 11.3341 7.28546 11.1 7.28546C10.866 7.28546 10.636 7.22385 10.4333 7.10683L10.1467 6.94016C9.94418 6.82325 9.77599 6.65515 9.65898 6.45272C9.54197 6.25029 9.48024 6.02065 9.48 5.78683V5.66683C9.48 5.31321 9.33953 4.97407 9.08948 4.72402C8.83943 4.47397 8.50029 4.3335 8.14667 4.3335Z"
            stroke={fill}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M8 13C9.10457 13 10 12.1046 10 11C10 9.89543 9.10457 9 8 9C6.89543 9 6 9.89543 6 11C6 12.1046 6.89543 13 8 13Z"
            stroke={fill}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    default:
      return null;
  }
}

type Props = {
  locale: string;
  urbanistClassName: string;
};

export function StudentDashboardNav({ locale, urbanistClassName }: Props) {
  const pathname = usePathname() ?? "";
  const lang = locale === "en" ? "en" : "fr";
  const t = labels[lang];
  const base = `/${locale}/parcours/etudiant`;

  const items: { key: NavKey; href: string }[] = [
    { key: "home", href: base },
    { key: "profile", href: `${base}/profil` },
    { key: "offers", href: `${base}/offres` },
    { key: "applications", href: `${base}/candidatures` },
    { key: "companies", href: `${base}/entreprises` },
    { key: "settings", href: `${base}/parametres` },
  ];

  return (
    <nav className="mt-6 flex flex-col gap-1" aria-label="Student dashboard">
      {items.map((item) => {
        const active =
          item.href === base ? pathname === base || pathname === `${base}/` : pathname.includes(item.href.replace(base, ""));
        return (
          <Link
            key={item.key}
            href={item.href}
            className={`${urbanistClassName} inline-flex h-10 min-h-10 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium leading-[143%] transition-colors ${
              active
                ? "bg-[#F4F4F5] text-[#18181B]"
                : "text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#18181B]"
            }`}
            aria-current={active ? "page" : undefined}
          >
            <span className="inline-flex size-4 shrink-0 items-center justify-center">{navIcon(item.key, active)}</span>
            <span>{t[item.key]}</span>
          </Link>
        );
      })}
    </nav>
  );
}
