"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Urbanist } from "next/font/google";
import type { CompanyProfilePayload } from "@/lib/onboarding/company-types";
import {
  type CompanyProfileExtended,
  type CompanyMediaItem,
  type CultureCard,
  type SocialLink,
  type TeamMember,
} from "@/lib/onboarding/company-profile-extended";
import {
  detectSocialPlatform,
  SOCIAL_PLATFORM_IDS,
  socialPlatformLabel,
  socialPlatformPlaceholder,
  type SocialPlatformId,
} from "@/lib/onboarding/social-platforms";
import { getCultureChoiceLabel } from "@/lib/onboarding/company-culture-label";
import { getCompanySizeLabel, getIndustryLabel } from "@/lib/onboarding/company-sector-labels";
import { EnterpriseOfferGridCard } from "@/components/parcours/enterprise-offer-grid-card";

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

type OfferMini = {
  id: string;
  title: string;
  candidatesCount: number;
  createdAt: string;
  published: boolean;
  applicantPreviewAvatarUrls?: string[];
};

type Props = {
  locale: string;
  initialProfile: CompanyProfilePayload;
  initialExtended: CompanyProfileExtended;
  variant?: "owner" | "public";
  backHref?: string;
  initialOffers?: OfferMini[];
};

function safeImageSrc(value: string | null | undefined, fallback?: string): string | undefined {
  const v = typeof value === "string" ? value.trim() : "";
  if (v.length > 0) return v;
  return fallback;
}

function BackIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path d="M12.6667 8H3.33341" stroke="#1E293B" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8 12.6665L3.33333 7.99984L8 3.33317" stroke="#1E293B" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function BriefcaseIcon() {
  return (
    <svg width="19" height="17" viewBox="0 0 19 17" fill="none" aria-hidden>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M2.5 16.6667C1.12167 16.6667 0 15.545 0 14.1667V5.83333C0 4.455 1.12167 3.33333 2.5 3.33333H5V2.5C5 1.12167 6.12167 0 7.5 0H10.8333C12.2117 0 13.3333 1.12167 13.3333 2.5V3.33333H15.8333C17.2117 3.33333 18.3333 4.455 18.3333 5.83333V14.1667C18.3333 15.545 17.2117 16.6667 15.8333 16.6667H2.5ZM11.6667 3.33333V2.5C11.6667 2.04083 11.2933 1.66667 10.8333 1.66667H7.5C7.04083 1.66667 6.66667 2.04083 6.66667 2.5V3.33333H11.6667ZM6.66667 5H11.6667V15H6.66667V5ZM5 5H2.5C2.04083 5 1.66667 5.37417 1.66667 5.83333V14.1667C1.66667 14.6267 2.04083 15 2.5 15H5V5ZM13.3333 5V15H15.8333C16.2933 15 16.6667 14.6267 16.6667 14.1667V5.83333C16.6667 5.37417 16.2933 5 15.8333 5H13.3333Z"
        fill="#64748B"
      />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg width="15" height="19" viewBox="0 0 15 19" fill="none" aria-hidden>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M4.16667 7.5C4.16667 9.33833 5.66167 10.8333 7.5 10.8333C9.33833 10.8333 10.8333 9.33833 10.8333 7.5C10.8333 5.66167 9.33833 4.16667 7.5 4.16667C5.66167 4.16667 4.16667 5.66167 4.16667 7.5ZM5.83333 7.5C5.83333 6.58083 6.58083 5.83333 7.5 5.83333C8.41917 5.83333 9.16667 6.58083 9.16667 7.5C9.16667 8.41917 8.41917 9.16667 7.5 9.16667C6.58083 9.16667 5.83333 8.41917 5.83333 7.5Z"
        fill="#64748B"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M7 18.1667C7.14833 18.2783 7.32417 18.3333 7.5 18.3333C7.67583 18.3333 7.85167 18.2783 8 18.1667C8.28583 17.9525 15 12.855 15 7.5C15 3.365 11.6358 0 7.5 0C3.365 0 0 3.365 0 7.5C0 12.855 6.71417 17.9525 7 18.1667ZM1.66667 7.5C1.66667 4.28333 4.28333 1.66667 7.5 1.66667C10.7158 1.66667 13.3333 4.28333 13.3333 7.5C13.3333 11.26 8.99667 15.1883 7.5 16.4325C6.00333 15.1883 1.66667 11.26 1.66667 7.5Z"
        fill="#64748B"
      />
    </svg>
  );
}

function UsersIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M3.33325 5.83317C3.33325 8.13067 5.20242 9.99984 7.49992 9.99984C9.79742 9.99984 11.6666 8.13067 11.6666 5.83317C11.6666 3.53567 9.79742 1.6665 7.49992 1.6665C5.20242 1.6665 3.33325 3.53567 3.33325 5.83317ZM4.99992 5.83317C4.99992 4.45484 6.12158 3.33317 7.49992 3.33317C8.87825 3.33317 9.99992 4.45484 9.99992 5.83317C9.99992 7.2115 8.87825 8.33317 7.49992 8.33317C6.12158 8.33317 4.99992 7.2115 4.99992 5.83317Z"
        fill="#64748B"
      />
      <path
        d="M12.4999 17.4998C12.4999 17.9607 12.8724 18.3332 13.3333 18.3332C13.7941 18.3332 14.1666 17.9607 14.1666 17.4998V15.8332C14.1666 13.5357 12.2974 11.6665 9.99992 11.6665H4.99992C2.70242 11.6665 0.833252 13.5357 0.833252 15.8332V17.4998C0.833252 17.9607 1.20659 18.3332 1.66659 18.3332C2.12659 18.3332 2.49992 17.9607 2.49992 17.4998V15.8332C2.49992 14.4548 3.62158 13.3332 4.99992 13.3332H9.99992C11.3783 13.3332 12.4999 14.4548 12.4999 15.8332V17.4998Z"
        fill="#64748B"
      />
      <path
        d="M18.3333 18.3332C17.8724 18.3332 17.4999 17.9607 17.4999 17.4998V15.8332C17.4991 14.6948 16.7283 13.6998 15.6249 13.4148C15.1791 13.2998 14.9116 12.8448 15.0266 12.3998C15.1416 11.954 15.5966 11.6832 16.0416 11.8015C17.8808 12.2765 19.1658 13.9348 19.1666 15.8323V17.4998C19.1666 17.9607 18.7941 18.3332 18.3333 18.3332Z"
        fill="#64748B"
      />
      <path
        d="M12.5257 9.27314C12.6216 9.6498 12.9616 9.8998 13.3324 9.8998C13.4007 9.8998 13.4707 9.89147 13.5399 9.87397C15.0149 9.49564 16.1657 8.34563 16.5432 6.87063C17.1124 4.6448 15.7657 2.37064 13.5399 1.80064C13.0957 1.68564 12.6399 1.95564 12.5257 2.40147C12.4124 2.8473 12.6807 3.30147 13.1266 3.41564C14.4616 3.7573 15.2699 5.12147 14.9282 6.4573C14.7024 7.3423 14.0116 8.0323 13.1266 8.25897C12.6807 8.37313 12.4116 8.8273 12.5257 9.27314Z"
        fill="#64748B"
      />
    </svg>
  );
}

function PreviewEyeIcon() {
  return (
    <svg width="22" height="16" viewBox="0 0 22 16" fill="none" aria-hidden>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M7 8C7 10.206 8.794 12 11 12C13.206 12 15 10.206 15 8C15 5.794 13.206 4 11 4C8.794 4 7 5.794 7 8ZM9 8C9 6.897 9.897 6 11 6C12.103 6 13 6.897 13 8C13 9.103 12.103 10 11 10C9.897 10 9 9.103 9 8Z"
        fill="#94A3B8"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M0.081 8.394C0.214 8.705 3.428 16 11 16C18.572 16 21.786 8.705 21.919 8.394C22.027 8.143 22.027 7.857 21.919 7.606C21.786 7.295 18.572 0 11 0C3.428 0 0.214 7.295 0.081 7.606C-0.027 7.857 -0.027 8.143 0.081 8.394ZM11 14C5.602 14 2.831 9.406 2.109 8C2.831 6.594 5.602 2 11 2C16.399 2 19.171 6.596 19.892 8C19.17 9.406 16.398 14 11 14Z"
        fill="#94A3B8"
      />
    </svg>
  );
}

function GlobeCultureIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden>
      <path
        d="M21 11C21 16.5228 16.5228 21 11 21M21 11C21 5.47715 16.5228 1 11 1M21 11H1M11 21C5.47715 21 1 16.5228 1 11M11 21C13.5013 18.2616 14.9228 14.708 15 11C14.9228 7.29203 13.5013 3.73835 11 1M11 21C8.49872 18.2616 7.07725 14.708 7 11C7.07725 7.29203 8.49872 3.73835 11 1M1 11C1 5.47715 5.47715 1 11 1"
        stroke="#2399D4"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PlusIconSmall() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      <path
        d="M8.00009 13.8183C8.00009 14.2205 8.32591 14.5455 8.72736 14.5455C9.12882 14.5455 9.45463 14.2205 9.45463 13.8183V9.45463H13.8183C14.2205 9.45463 14.5455 9.12882 14.5455 8.72736C14.5455 8.32591 14.2205 8.00009 13.8183 8.00009H9.45463V3.63645C9.45463 3.235 9.12882 2.90918 8.72736 2.90918C8.32591 2.90918 8.00009 3.235 8.00009 3.63645V8.00009H3.63645C3.235 8.00009 2.90918 8.32591 2.90918 8.72736C2.90918 9.12882 3.235 9.45463 3.63645 9.45463H8.00009V13.8183Z"
        fill="currentColor"
      />
    </svg>
  );
}

function SeeAllArrowIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M1.25 8C1.25 7.58579 1.58579 7.25 2 7.25L12.1893 7.25L9.46967 4.53033C9.17678 4.23744 9.17678 3.76256 9.46967 3.46967C9.76256 3.17678 10.2374 3.17678 10.5303 3.46967L14.5303 7.46967C14.8232 7.76256 14.8232 8.23744 14.5303 8.53033L10.5303 12.5303C10.2374 12.8232 9.76256 12.8232 9.46967 12.5303C9.17678 12.2374 9.17678 11.7626 9.46967 11.4697L12.1893 8.75L2 8.75C1.58579 8.75 1.25 8.41421 1.25 8Z"
        fill="currentColor"
      />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="#0A66C2" aria-hidden>
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

function BehanceIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="#0057FF" aria-hidden>
      <path d="M6.938 4.503c.702 0 1.34.06 1.92.188.577.13 1.07.33 1.485.61.41.28.733.65.96 1.12.225.47.34 1.05.34 1.73 0 .74-.17 1.36-.507 1.86-.338.5-.837.9-1.502 1.22.906.26 1.576.72 2.022 1.37.448.66.665 1.45.665 2.36 0 .75-.13 1.39-.41 1.93-.28.55-.67 1.01-1.16 1.39-.49.38-1.065.67-1.72.86A7.157 7.157 0 018.24 19.5H1V4.503h5.938zm-.34 5.77c.595 0 1.065-.145 1.42-.44.35-.295.526-.75.526-1.36 0-.33-.065-.61-.19-.84-.127-.23-.3-.42-.51-.56-.215-.14-.46-.245-.742-.308a4.01 4.01 0 00-.888-.09H3.93v3.598h2.668zm.18 6.07c.342 0 .66-.04.954-.12.297-.085.555-.21.77-.39.22-.18.39-.41.515-.7.125-.29.185-.64.185-1.05 0-.84-.235-1.455-.71-1.845-.474-.39-1.1-.585-1.88-.585H3.93v4.69h2.848zm10.81.72c.463.46 1.13.69 2.01.69.625 0 1.165-.155 1.62-.47.453-.315.73-.645.828-1.01h2.532c-.406 1.25-1.03 2.14-1.87 2.68-.84.54-1.855.81-3.046.81-.825 0-1.57-.13-2.23-.4-.66-.27-1.22-.65-1.68-1.14-.46-.5-.815-1.095-1.065-1.79-.25-.695-.375-1.46-.375-2.29 0-.806.13-1.555.39-2.25.26-.69.627-1.285 1.1-1.78.472-.49 1.035-.875 1.69-1.15.655-.275 1.38-.41 2.17-.41.886 0 1.668.17 2.345.51.677.34 1.24.795 1.69 1.37.45.58.77 1.24.96 2 .192.76.254 1.56.19 2.4h-7.565c.04.97.298 1.68.762 2.13zm3.517-5.74c-.373-.41-.96-.615-1.755-.615-.5 0-.915.085-1.245.255-.33.17-.597.385-.796.64-.2.254-.34.527-.42.816-.083.29-.13.563-.14.814h5.185c-.09-.847-.454-1.5-.828-1.91zM15.375 6.7h5.41V7.955h-5.41V6.7z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="#E4405F" aria-hidden>
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="#1877F2" aria-hidden>
      <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="#0F172A" aria-hidden>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function YouTubeIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="#FF0000" aria-hidden>
      <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

function TikTokIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="#0F172A" aria-hidden>
      <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.69a8.18 8.18 0 004.78 1.52V6.76a4.85 4.85 0 01-1.01-.07z" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="#0F172A" aria-hidden>
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

function WebLinkIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2z"
        stroke="#0F172A"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"
        stroke="#0F172A"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const SOCIAL_TILE_CLASS =
  "flex size-20 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white transition hover:bg-[#F8FAFC]";

function SocialPlatformIcon({ platform, compact = false }: { platform: SocialPlatformId; compact?: boolean }) {
  const sizeClass = compact ? "size-4 [&_svg]:size-full" : "size-6 [&_svg]:size-full";
  const wrap = (icon: ReactNode) => <span className={`inline-flex shrink-0 items-center justify-center ${sizeClass}`}>{icon}</span>;

  if (platform === "linkedin") return wrap(<LinkedInIcon />);
  if (platform === "behance") return wrap(<BehanceIcon />);
  if (platform === "instagram") return wrap(<InstagramIcon />);
  if (platform === "facebook") return wrap(<FacebookIcon />);
  if (platform === "x") return wrap(<XIcon />);
  if (platform === "youtube") return wrap(<YouTubeIcon />);
  if (platform === "tiktok") return wrap(<TikTokIcon />);
  if (platform === "github") return wrap(<GitHubIcon />);
  return wrap(<WebLinkIcon />);
}

function CameraIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"
        stroke="white"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="13" r="4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const PROFILE_EDIT_BUTTON_BASE_CLASS =
  "inline-flex box-border h-[32px] shrink-0 appearance-none items-center justify-center gap-2 overflow-hidden rounded-full border-2 border-[#E2E8F0] bg-white px-[13.09px] text-base font-medium leading-none text-[#1E293B] shadow-[0px_0.73px_1.45px_rgba(15,23,42,0.05),inset_0px_-1.45px_0px_rgba(15,23,42,0.05),inset_0px_0px_0px_0.73px_rgba(15,23,42,0.08)]";

function ProfileEditButton({
  children,
  onClick,
  fixedWidth = true,
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  fixedWidth?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${urbanist.className} ${PROFILE_EDIT_BUTTON_BASE_CLASS} ${fixedWidth ? "w-[88.091px]" : ""} ${className}`}
    >
      {children}
    </button>
  );
}

export function EnterpriseCompanyProfileClient({
  locale,
  initialProfile,
  initialExtended,
  variant = "owner",
  backHref,
  initialOffers = [],
}: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isEn = locale === "en";
  const preview = variant === "owner" && searchParams.get("preview") === "1";
  const readOnly = preview || variant === "public";

  const [profile, setProfile] = useState(initialProfile);
  const [extended, setExtended] = useState(initialExtended);
  const [aboutExpanded, setAboutExpanded] = useState(false);
  const [aboutDialogOpen, setAboutDialogOpen] = useState(false);
  const [aboutDraft, setAboutDraft] = useState("");
  const [socialAddDialogOpen, setSocialAddDialogOpen] = useState(false);
  const [socialEditDialogOpen, setSocialEditDialogOpen] = useState(false);
  const [socialDraftPlatform, setSocialDraftPlatform] = useState<SocialPlatformId>("linkedin");
  const [socialDraftUrl, setSocialDraftUrl] = useState("");
  const [socialEditWebsite, setSocialEditWebsite] = useState("");
  const [socialEditLinks, setSocialEditLinks] = useState<SocialLink[]>([]);
  const [teamAddDialogOpen, setTeamAddDialogOpen] = useState(false);
  const [teamEditDialogOpen, setTeamEditDialogOpen] = useState(false);
  const [teamDraftName, setTeamDraftName] = useState("");
  const [teamDraftRole, setTeamDraftRole] = useState("");
  const [teamDraftPhotoUrl, setTeamDraftPhotoUrl] = useState("");
  const [teamEditMembers, setTeamEditMembers] = useState<TeamMember[]>([]);
  const [uploadingTeamPhoto, setUploadingTeamPhoto] = useState(false);
  const [cultureAddDialogOpen, setCultureAddDialogOpen] = useState(false);
  const [cultureEditDialogOpen, setCultureEditDialogOpen] = useState(false);
  const [cultureDraftTitle, setCultureDraftTitle] = useState("");
  const [cultureDraftBody, setCultureDraftBody] = useState("");
  const [cultureEditCards, setCultureEditCards] = useState<CultureCard[]>([]);
  const [benefitsAddDialogOpen, setBenefitsAddDialogOpen] = useState(false);
  const [benefitsEditDialogOpen, setBenefitsEditDialogOpen] = useState(false);
  const [benefitsDraftText, setBenefitsDraftText] = useState("");
  const [benefitsEditItems, setBenefitsEditItems] = useState<string[]>([]);
  const [benefitsExpanded, setBenefitsExpanded] = useState(false);
  const [offers, setOffers] = useState<OfferMini[]>([]);
  const [saving, setSaving] = useState(false);
  const [logoUrl, setLogoUrl] = useState(initialProfile.logoUrl ?? "");
  const [logoError, setLogoError] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [selectedMediaIndex, setSelectedMediaIndex] = useState(0);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaFileInputRef = useRef<HTMLInputElement>(null);
  const mainVideoRef = useRef<HTMLVideoElement>(null);
  const teamPhotoInputRef = useRef<HTMLInputElement>(null);
  const teamPhotoTargetRef = useRef<"add" | number>("add");

  const base = `/${locale}/parcours/entreprise`;
  const backLink = backHref ?? base;

  const handleLogoUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/enterprise/upload-logo", { method: "POST", body: form });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) return;
      setLogoError(false);
      setLogoUrl(data.url);
      await fetch("/api/enterprise/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ company_profile: { logoUrl: data.url } }),
      });
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }, []);

  const persistExtended = useCallback(async (patch: Partial<CompanyProfileExtended>) => {
    setSaving(true);
    try {
      const res = await fetch("/api/enterprise/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ company_profile_extended: patch }),
      });
      const data = (await res.json()) as { company_profile_extended?: CompanyProfileExtended };
      if (res.ok && data.company_profile_extended) {
        setExtended(data.company_profile_extended);
      }
      return res.ok;
    } finally {
      setSaving(false);
    }
  }, []);

  const handleMediaUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      setUploadingMedia(true);
      try {
        const form = new FormData();
        form.append("file", file);
        const res = await fetch("/api/enterprise/upload-media", { method: "POST", body: form });
        const data = (await res.json()) as { url?: string; type?: "image" | "video"; error?: string };
        if (!res.ok || !data.url || !data.type) return;
        const item: CompanyMediaItem = {
          id: crypto.randomUUID(),
          url: data.url,
          type: data.type,
        };
        const nextItems = [...extended.mediaItems, item];
        const ok = await persistExtended({ mediaItems: nextItems });
        if (ok) setSelectedMediaIndex(nextItems.length - 1);
      } finally {
        setUploadingMedia(false);
        if (mediaFileInputRef.current) mediaFileInputRef.current.value = "";
      }
    },
    [extended.mediaItems, persistExtended],
  );

  const persistProfile = useCallback(async (patch: Partial<CompanyProfilePayload>) => {
    setSaving(true);
    try {
      const res = await fetch("/api/enterprise/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ company_profile: patch }),
      });
      const data = (await res.json()) as { company_profile?: CompanyProfilePayload };
      if (res.ok && data.company_profile) {
        setProfile(data.company_profile);
      }
      return res.ok;
    } finally {
      setSaving(false);
    }
  }, []);

  const openAboutDialog = () => {
    setAboutDraft(profile.hiringDescription);
    setAboutDialogOpen(true);
  };

  const saveAbout = async () => {
    const ok = await persistProfile({ hiringDescription: aboutDraft.trim() });
    if (ok) setAboutDialogOpen(false);
  };

  const openSocialAddDialog = () => {
    setSocialDraftPlatform("linkedin");
    setSocialDraftUrl("");
    setSocialAddDialogOpen(true);
  };

  const openSocialEditDialog = () => {
    setSocialEditWebsite(profile.website);
    setSocialEditLinks(extended.socialLinks.map((link) => ({ ...link })));
    setSocialEditDialogOpen(true);
  };

  const saveSocialAdd = async () => {
    const url = socialDraftUrl.trim();
    if (!url) return;

    setSaving(true);
    try {
      if (socialDraftPlatform === "web") {
        const res = await fetch("/api/enterprise/profile", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ company_profile: { website: url } }),
        });
        const data = (await res.json()) as { company_profile?: CompanyProfilePayload };
        if (res.ok && data.company_profile) {
          setProfile(data.company_profile);
          setSocialAddDialogOpen(false);
        }
        return;
      }

      const next: SocialLink = {
        id: crypto.randomUUID(),
        platform: socialDraftPlatform,
        url,
      };
      const ok = await persistExtended({ socialLinks: [...extended.socialLinks, next] });
      if (ok) setSocialAddDialogOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const saveSocialEdit = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/enterprise/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          company_profile: { website: socialEditWebsite.trim() },
          company_profile_extended: { socialLinks: socialEditLinks },
        }),
      });
      const data = (await res.json()) as {
        company_profile?: CompanyProfilePayload;
        company_profile_extended?: CompanyProfileExtended;
      };
      if (res.ok) {
        if (data.company_profile) setProfile(data.company_profile);
        if (data.company_profile_extended) setExtended(data.company_profile_extended);
        setSocialEditDialogOpen(false);
      }
    } finally {
      setSaving(false);
    }
  };

  const socialDisplayItems = useMemo(() => {
    const items: { id: string; platform: SocialPlatformId; url: string }[] = [];
    if (profile.website.trim()) {
      items.push({ id: "website", platform: "web", url: profile.website.trim() });
    }
    for (const link of extended.socialLinks) {
      if (link.platform === "web" && profile.website.trim()) continue;
      items.push({ id: link.id, platform: link.platform, url: link.url });
    }
    return items;
  }, [profile.website, extended.socialLinks]);

  const uploadTeamPhoto = useCallback(async (file: File): Promise<string | null> => {
    const form = new FormData();
    form.append("file", file);
    const res = await fetch("/api/enterprise/upload-media", { method: "POST", body: form });
    const data = (await res.json()) as { url?: string; type?: string; error?: string };
    if (!res.ok || !data.url || data.type !== "image") return null;
    return data.url;
  }, []);

  const handleTeamPhotoUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      setUploadingTeamPhoto(true);
      try {
        const url = await uploadTeamPhoto(file);
        if (!url) return;
        const target = teamPhotoTargetRef.current;
        if (target === "add") {
          setTeamDraftPhotoUrl(url);
        } else {
          setTeamEditMembers((prev) =>
            prev.map((member, index) => (index === target ? { ...member, photoUrl: url } : member)),
          );
        }
      } finally {
        setUploadingTeamPhoto(false);
        if (teamPhotoInputRef.current) teamPhotoInputRef.current.value = "";
      }
    },
    [uploadTeamPhoto],
  );

  const openTeamAddDialog = () => {
    setTeamDraftName("");
    setTeamDraftRole("");
    setTeamDraftPhotoUrl("");
    teamPhotoTargetRef.current = "add";
    setTeamAddDialogOpen(true);
  };

  const openTeamEditDialog = () => {
    setTeamEditMembers(extended.teamMembers.map((member) => ({ ...member })));
    setTeamEditDialogOpen(true);
  };

  const saveTeamAdd = async () => {
    const name = teamDraftName.trim();
    if (!name) return;
    const member: TeamMember = {
      id: crypto.randomUUID(),
      name,
      role: teamDraftRole.trim(),
      photoUrl: teamDraftPhotoUrl.trim() || undefined,
    };
    const ok = await persistExtended({ teamMembers: [...extended.teamMembers, member] });
    if (ok) setTeamAddDialogOpen(false);
  };

  const saveTeamEdit = async () => {
    const next = teamEditMembers
      .map((member) => ({
        ...member,
        name: member.name.trim(),
        role: member.role.trim(),
        photoUrl: member.photoUrl?.trim() || undefined,
      }))
      .filter((member) => member.name.length > 0);
    const ok = await persistExtended({ teamMembers: next });
    if (ok) setTeamEditDialogOpen(false);
  };

  const triggerTeamPhotoUpload = (target: "add" | number) => {
    teamPhotoTargetRef.current = target;
    teamPhotoInputRef.current?.click();
  };

  const openCultureAddDialog = () => {
    setCultureDraftTitle("");
    setCultureDraftBody("");
    setCultureAddDialogOpen(true);
  };

  const openCultureEditDialog = () => {
    if (extended.cultureCards.length > 0) {
      setCultureEditCards(extended.cultureCards.map((card) => ({ ...card })));
    } else if (profile.cultureType) {
      setCultureEditCards([
        {
          id: "onboarding-culture",
          title: getCultureChoiceLabel(locale, profile.cultureType),
          body: isEn
            ? "Culture selected during onboarding. Add more detail with “Ajouter”."
            : "Culture choisie lors de l’onboarding. Complétez avec « Ajouter ».",
        },
      ]);
    } else {
      setCultureEditCards([]);
    }
    setCultureEditDialogOpen(true);
  };

  const saveCultureAdd = async () => {
    const title = cultureDraftTitle.trim();
    if (!title) return;
    const card: CultureCard = {
      id: crypto.randomUUID(),
      title,
      body: cultureDraftBody.trim(),
    };
    const ok = await persistExtended({ cultureCards: [...extended.cultureCards, card] });
    if (ok) setCultureAddDialogOpen(false);
  };

  const saveCultureEdit = async () => {
    const next = cultureEditCards
      .map((card) => ({
        id: card.id === "onboarding-culture" ? crypto.randomUUID() : card.id,
        title: card.title.trim(),
        body: card.body.trim(),
      }))
      .filter((card) => card.title.length > 0);
    const ok = await persistExtended({ cultureCards: next });
    if (ok) setCultureEditDialogOpen(false);
  };

  const openBenefitsAddDialog = () => {
    setBenefitsDraftText("");
    setBenefitsAddDialogOpen(true);
  };

  const openBenefitsEditDialog = () => {
    if (extended.benefits.length > 0) {
      setBenefitsEditItems([...extended.benefits]);
    } else if (profile.hiringSoftSkills.length > 0) {
      setBenefitsEditItems([...profile.hiringSoftSkills]);
    } else {
      setBenefitsEditItems([]);
    }
    setBenefitsEditDialogOpen(true);
  };

  const saveBenefitsAdd = async () => {
    const line = benefitsDraftText.trim();
    if (!line) return;
    const ok = await persistExtended({ benefits: [...extended.benefits, line] });
    if (ok) setBenefitsAddDialogOpen(false);
  };

  const saveBenefitsEdit = async () => {
    const next = benefitsEditItems.map((item) => item.trim()).filter((item) => item.length > 0);
    const ok = await persistExtended({ benefits: next });
    if (ok) setBenefitsEditDialogOpen(false);
  };

  useEffect(() => {
    if (variant === "public") {
      setOffers(initialOffers);
      return;
    }
    const load = async () => {
      const res = await fetch("/api/enterprise/offers");
      if (res.ok) {
        const data = (await res.json()) as { offers?: OfferMini[] };
        setOffers(Array.isArray(data.offers) ? data.offers : []);
      }
    };
    void load();
  }, [variant, initialOffers]);

  const industryLabel = useMemo(() => getIndustryLabel(profile, locale), [profile, locale]);
  const sizeLabel = useMemo(() => getCompanySizeLabel(profile, locale), [profile, locale]);
  const websiteDomain = useMemo(() => {
    const w = profile.website.trim();
    if (!w) return "";
    try {
      const url = w.startsWith("http") ? w : `https://${w}`;
      return new URL(url).hostname.replace(/^www\./, "");
    } catch {
      return "";
    }
  }, [profile.website]);
  const locationLabel = profile.city.trim()
    ? isEn
      ? profile.city.trim()
      : `${profile.city.trim()}, France`
    : "—";

  const aboutText =
    profile.hiringDescription.trim().length > 0
      ? profile.hiringDescription.trim()
      : isEn
        ? "No company description yet."
        : "Aucune description d'entreprise pour le moment.";
  const aboutShort = aboutText.length > 220 ? `${aboutText.slice(0, 220)}…` : aboutText;

  const benefitsList =
    extended.benefits.length > 0 ? extended.benefits : profile.hiringSoftSkills.length > 0 ? profile.hiringSoftSkills : [];

  const cultureDisplay: CultureCard[] = useMemo(() => {
    if (extended.cultureCards.length > 0) return extended.cultureCards;
    if (profile.cultureType) {
      return [
        {
          id: "onboarding-culture",
          title: getCultureChoiceLabel(locale, profile.cultureType),
          body: isEn
            ? "Culture selected during onboarding. Add more detail with “Ajouter”."
            : "Culture choisie lors de l’onboarding. Complétez avec « Ajouter ».",
        },
      ];
    }
    return [];
  }, [extended.cultureCards, profile.cultureType, profile, locale, isEn]);

  const mediaItems = extended.mediaItems;
  const safeMediaIndex = mediaItems.length > 0 ? Math.min(selectedMediaIndex, mediaItems.length - 1) : 0;
  const selectedMedia = mediaItems[safeMediaIndex] ?? null;

  const toggleVisible = () => void persistExtended({ profileVisible: !extended.profileVisible });

  const triggerMediaUpload = () => mediaFileInputRef.current?.click();

  const playMainVideo = () => {
    const video = mainVideoRef.current;
    if (!video) return;
    void video.play();
    setVideoPlaying(true);
  };

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "—";
    return d.toLocaleDateString(isEn ? "en-GB" : "fr-FR");
  };

  const secondaryBtn = PROFILE_EDIT_BUTTON_BASE_CLASS;

  const primaryAjouter =
    "inline-flex h-[32px] items-center justify-center gap-2 overflow-hidden rounded-full border-2 border-[#14415E] bg-[#14415F] px-[13.09px] text-base font-medium leading-none text-white shadow-[0px_0.73px_1.45px_rgba(15,23,42,0.05),inset_0px_-1.45px_0px_rgba(255,255,255,0.12)]";

  return (
    <div className={`${urbanist.className} flex min-h-0 flex-1 flex-col gap-6 pb-8`}>
      <div>
        <Link
          href={backLink}
          className={`${urbanist.className} inline-flex items-center gap-2 text-base font-semibold leading-[150%] text-[#0F172A]`}
        >
          <span className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-lg border border-[#E2E8F0] bg-white">
            <BackIcon />
          </span>
          {isEn ? "Back" : "Retour"}
        </Link>
      </div>

      <section className="rounded-[24px] bg-white px-10 pb-6 pt-6">
        <div className="flex min-w-0 flex-1 items-start gap-4">
          <div className="relative shrink-0">
            {logoUrl && !logoError ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={logoUrl}
                alt={profile.companyName}
                className="size-[90px] rounded-full border-[3px] border-[#E2E8F0] bg-white object-cover shadow-sm"
                onError={() => setLogoError(true)}
              />
            ) : websiteDomain && !logoError ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={`https://logo.clearbit.com/${websiteDomain}`}
                alt={profile.companyName}
                className="size-[90px] rounded-full border-[3px] border-[#E2E8F0] bg-white object-contain shadow-sm"
                onError={() => setLogoError(true)}
              />
            ) : (
              <div
                className="flex size-[90px] items-center justify-center rounded-full border-[3px] border-white bg-gradient-to-br from-[#14415E] to-[#1A6FA3] text-2xl font-bold text-white ring-[2.76px] ring-white/40"
                aria-hidden
              >
                {profile.companyName.trim().slice(0, 1).toUpperCase() || "E"}
              </div>
            )}
            {!readOnly && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                aria-label={isEn ? "Change photo" : "Changer la photo"}
                className="absolute inset-0 flex items-center justify-center rounded-full bg-black/50 opacity-0 transition-opacity hover:opacity-100 disabled:cursor-wait"
              >
                {uploading ? (
                  <svg className="size-6 animate-spin text-white" viewBox="0 0 24 24" fill="none" aria-hidden>
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                ) : (
                  <CameraIcon />
                )}
              </button>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={(e) => void handleLogoUpload(e)}
            />
          </div>
          <div className="min-w-0">
            <h1 className="text-[30px] font-bold leading-[160%] text-[#0F172A]">
              {profile.companyName.trim() || (isEn ? "Company" : "Entreprise")}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium leading-[160%] text-[#64748B]">
              <span className="inline-flex items-center gap-2">
                <BriefcaseIcon />
                {industryLabel}
              </span>
              <span className="inline-flex items-center gap-2">
                <PinIcon />
                {locationLabel}
              </span>
              <span className="inline-flex items-center gap-2">
                <UsersIcon />
                {sizeLabel}
              </span>
            </div>
          </div>
        </div>
      </section>

      {variant === "owner" ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className={`${urbanist.className} text-sm text-[#64748B]`}>
            {isEn ? "Last updated" : "Dernière mise à jour"} : {new Date().toLocaleDateString(isEn ? "en-GB" : "fr-FR")}
          </p>
          {!preview ? (
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2">
                <span className="text-base font-medium text-[#334155]">
                  {isEn ? "Make my profile visible" : "Rendre mon profil visible"}
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={extended.profileVisible}
                  onClick={() => void toggleVisible()}
                  disabled={saving}
                  className={`relative h-[17px] w-[27px] rounded-full px-0.5 py-0.5 ${extended.profileVisible ? "bg-[#157AB4]" : "bg-[#CBD5E1]"}`}
                >
                  <span
                    className={`block size-[13px] rounded-full bg-white shadow ${extended.profileVisible ? "ml-auto" : ""}`}
                  />
                </button>
              </div>
              <button
                type="button"
                onClick={() => router.push(`/${locale}/parcours/entreprise/profil?preview=1`)}
                className="inline-flex h-11 items-center gap-2 rounded-xl border-2 border-[#CBD5E1] bg-white px-[18px] text-base font-medium text-[#64748B]"
              >
                <PreviewEyeIcon />
                {isEn ? "Preview" : "Aperçu"}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => router.push(`/${locale}/parcours/entreprise/profil`)}
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-4 text-sm font-medium text-[#334155]"
            >
              {isEn ? "Exit preview" : "Quitter l’aperçu"}
            </button>
          )}
        </div>
      ) : null}

      <section className="rounded-2xl bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold leading-[160%] text-[#0F172A]">{isEn ? "About us" : "A propos de nous"}</h2>
          {!readOnly ? (
            <div className="flex items-center gap-2">
              <ProfileEditButton onClick={openAboutDialog}>
                {isEn ? "Edit" : "Modifier"}
              </ProfileEditButton>
            </div>
          ) : null}
        </div>
        <p className={`mt-4 text-lg font-medium leading-[160%] text-[#334155] ${aboutExpanded ? "" : "line-clamp-4"}`}>
          {aboutExpanded ? aboutText : aboutShort}
        </p>
        {aboutText.length > 220 ? (
          <button
            type="button"
            className="mt-2 text-sm font-medium text-[#157AB4]"
            onClick={() => setAboutExpanded((v) => !v)}
          >
            {aboutExpanded ? (isEn ? "Show less" : "Voir moins") : isEn ? "Show more" : "Voir plus"}
          </button>
        ) : null}
      </section>

      <section className="rounded-2xl bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold leading-[160%] text-[#0F172A]">{isEn ? "Social networks" : "Réseaux"}</h2>
          {!readOnly ? (
            <div className="flex items-center gap-2">
              <ProfileEditButton onClick={openSocialEditDialog}>
                {isEn ? "Edit" : "Modifier"}
              </ProfileEditButton>
              <button type="button" className={primaryAjouter} onClick={openSocialAddDialog}>
                <PlusIconSmall />
                {isEn ? "Add" : "Ajouter"}
              </button>
            </div>
          ) : null}
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          {socialDisplayItems.length === 0 ? (
            <p className="text-sm font-medium text-[#64748B]">
              {isEn ? "No social links yet." : "Aucun réseau ajouté pour le moment."}
            </p>
          ) : (
            socialDisplayItems.map((item) => (
              <a
                key={item.id}
                href={item.url.startsWith("http") ? item.url : `https://${item.url}`}
                target="_blank"
                rel="noreferrer"
                className={SOCIAL_TILE_CLASS}
                title={socialPlatformLabel(item.platform, isEn)}
              >
                <SocialPlatformIcon platform={item.platform} />
              </a>
            ))
          )}
        </div>
      </section>

      <section className="rounded-2xl bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold leading-[160%] text-[#0F172A]">Media</h2>
          {!readOnly ? (
            <div className="flex items-center gap-2">
              <ProfileEditButton onClick={() => router.push(`/${locale}/onboarding/entreprise/identification`)}>
                {isEn ? "Edit" : "Modifier"}
              </ProfileEditButton>
              <button
                type="button"
                className={primaryAjouter}
                onClick={triggerMediaUpload}
                disabled={uploadingMedia}
              >
                {uploadingMedia ? (isEn ? "Uploading…" : "Envoi…") : isEn ? "Add" : "Ajouter"}
              </button>
              <input
                ref={mediaFileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime"
                className="hidden"
                onChange={(e) => void handleMediaUpload(e)}
              />
            </div>
          ) : null}
        </div>
        {mediaItems.length === 0 ? (
          <div className="mt-6 flex min-h-[300px] items-center justify-center rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-6 text-center">
            <p className="max-w-sm text-sm leading-relaxed text-[#64748B]">
              {isEn
                ? "No media yet. Use “Add” to upload photos or videos from your device."
                : "Aucun média pour le moment. Utilisez « Ajouter » pour importer vos photos ou vidéos."}
            </p>
          </div>
        ) : (
          <div className="mt-6 flex gap-3">
            <div className="flex w-[100px] shrink-0 flex-col gap-3">
              {mediaItems.slice(0, 5).map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedMediaIndex(i);
                    setVideoPlaying(false);
                  }}
                  className={`relative size-[100px] shrink-0 overflow-hidden rounded-xl ${safeMediaIndex === i ? "ring-2 ring-[#14415E]" : ""}`}
                >
                  {item.type === "video" ? (
                    <video
                      src={item.url}
                      muted
                      playsInline
                      preload="metadata"
                      className="size-full object-cover"
                    />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.url} alt="" className="size-full object-cover" />
                  )}
                  {item.type === "video" ? (
                    <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/20">
                      <span className="flex size-8 items-center justify-center rounded-full bg-black/50 text-xs text-white">▶</span>
                    </span>
                  ) : null}
                </button>
              ))}
            </div>
            {/* Figma: 5×100px thumbs + 4×12px gaps = 548px main height */}
            <div className="relative h-[548px] min-w-0 flex-1 overflow-hidden rounded-xl bg-[#0f172a]/5">
              {selectedMedia?.type === "video" ? (
                <>
                  <video
                    ref={mainVideoRef}
                    src={selectedMedia.url}
                    controls={videoPlaying}
                    playsInline
                    preload="metadata"
                    className="size-full object-cover"
                    onPause={() => setVideoPlaying(false)}
                    onEnded={() => setVideoPlaying(false)}
                  />
                  {!videoPlaying ? (
                    <button
                      type="button"
                      onClick={playMainVideo}
                      className="absolute inset-0 flex items-center justify-center"
                      aria-label={isEn ? "Play video" : "Lire la vidéo"}
                    >
                      <span className="flex size-14 items-center justify-center rounded-full bg-[#14415E] text-white">▶</span>
                    </button>
                  ) : null}
                </>
              ) : selectedMedia ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={selectedMedia.url} alt="" className="size-full object-cover" />
              ) : null}
            </div>
          </div>
        )}
      </section>

      <section className="rounded-2xl bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold leading-[160%] text-[#0F172A]">{isEn ? "Team" : "Equipe"}</h2>
          {!readOnly ? (
            <div className="flex items-center gap-2">
              <ProfileEditButton onClick={openTeamEditDialog}>
                {isEn ? "Edit" : "Modifier"}
              </ProfileEditButton>
              <button type="button" className={primaryAjouter} onClick={openTeamAddDialog}>
                <PlusIconSmall />
                {isEn ? "Add" : "Ajouter"}
              </button>
              <input
                ref={teamPhotoInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                onChange={(e) => void handleTeamPhotoUpload(e)}
              />
            </div>
          ) : null}
        </div>
        {extended.teamMembers.length === 0 ? (
          <div className="mt-4 flex min-h-[240px] items-center justify-center rounded-2xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-6 text-center">
            <p className="max-w-sm text-sm leading-relaxed text-[#64748B]">
              {isEn
                ? "No team members yet. Use “Add” to introduce your team."
                : "Aucun membre pour le moment. Utilisez « Ajouter » pour présenter votre équipe."}
            </p>
          </div>
        ) : (
          <div className="mt-4 flex gap-4 overflow-x-auto pb-1">
            {extended.teamMembers.map((m) => (
              <div
                key={m.id}
                className="relative h-[240px] w-[180px] shrink-0 overflow-hidden rounded-2xl bg-[#CBD5E1]"
              >
                {m.photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={m.photoUrl} alt={m.name} className="absolute inset-0 size-full object-cover" />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-[#94A3B8] to-[#64748B]" aria-hidden />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <p className="text-base font-bold leading-tight text-white">{m.name}</p>
                  {m.role ? (
                    <p className="mt-1 text-sm font-normal leading-tight text-white/90">{m.role}</p>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-2xl bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold leading-[160%] text-[#0F172A]">
            {isEn ? "Company culture" : "Culture de l’entreprise"}
          </h2>
          {!readOnly ? (
            <div className="flex items-center gap-2">
              <ProfileEditButton onClick={openCultureEditDialog}>
                {isEn ? "Edit" : "Modifier"}
              </ProfileEditButton>
              <button type="button" className={primaryAjouter} onClick={openCultureAddDialog}>
                <PlusIconSmall />
                {isEn ? "Add" : "Ajouter"}
              </button>
            </div>
          ) : null}
        </div>
        {cultureDisplay.length === 0 ? (
          <div className="mt-6 flex min-h-[120px] items-center justify-center rounded-lg border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-6 text-center">
            <p className="max-w-sm text-sm leading-relaxed text-[#64748B]">
              {isEn
                ? "No culture cards yet. Use “Add” to describe your company values."
                : "Aucune culture renseignée. Utilisez « Ajouter » pour décrire vos valeurs."}
            </p>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cultureDisplay.map((c) => (
              <div
                key={c.id}
                className={`${urbanist.className} flex items-center gap-3 rounded-lg border border-[#E2E8F0] bg-white p-4`}
              >
                <span className="inline-flex shrink-0 items-center justify-center">
                  <GlobeCultureIcon />
                </span>
                <div className="min-w-0">
                  <p className="text-base font-bold leading-[160%] text-[#0F172A]">{c.title}</p>
                  {c.body ? (
                    <p className="mt-1 line-clamp-3 text-sm font-medium leading-[160%] text-[#64748B]">{c.body}</p>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-2xl bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold leading-[160%] text-[#0F172A]">
            {isEn ? "Employee benefits" : "Les avantages salariés"}
          </h2>
          {!readOnly ? (
            <div className="flex items-center gap-2">
              <ProfileEditButton onClick={openBenefitsEditDialog}>
                {isEn ? "Edit" : "Modifier"}
              </ProfileEditButton>
              <button type="button" className={primaryAjouter} onClick={openBenefitsAddDialog}>
                <PlusIconSmall />
                {isEn ? "Add" : "Ajouter"}
              </button>
            </div>
          ) : null}
        </div>
        {benefitsList.length === 0 ? (
          <div className="mt-4 flex min-h-[80px] items-center justify-center rounded-lg border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-6 text-center">
            <p className="max-w-sm text-sm leading-relaxed text-[#64748B]">
              {isEn
                ? "No benefits listed yet. Use “Add” to describe your perks."
                : "Aucun avantage renseigné. Utilisez « Ajouter » pour décrire vos avantages."}
            </p>
          </div>
        ) : (
          <>
            <ul className={`${urbanist.className} mt-4 space-y-2 ${benefitsExpanded ? "" : "max-h-28 overflow-hidden"}`}>
              {benefitsList.map((b, i) => (
                <li key={`${b}-${i}`} className="flex items-start gap-2 text-sm font-medium leading-[160%] text-[#334155]">
                  <span className="mt-[0.45rem] size-1.5 shrink-0 rounded-full bg-[#334155]" />
                  {b}
                </li>
              ))}
            </ul>
            {benefitsList.length > 4 ? (
              <button
                type="button"
                className={`${urbanist.className} mt-2 text-sm font-medium text-[#2399D4]`}
                onClick={() => setBenefitsExpanded((v) => !v)}
              >
                {benefitsExpanded ? (isEn ? "Show less" : "Voir moins") : isEn ? "Show more" : "Voir plus"}
              </button>
            ) : null}
          </>
        )}
      </section>

      <section className="rounded-2xl bg-[#1E293B] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className={`${urbanist.className} text-lg font-bold leading-[160%] text-white`}>
            {variant === "public"
              ? isEn
                ? "Open positions"
                : "Postes à pourvoir"
              : isEn
                ? "Job offers"
                : "Mes offres d’emploi"}
          </h2>
          <div className="flex items-center gap-2">
            {variant === "owner" && !readOnly ? (
              <Link
                href={`/${locale}/parcours/entreprise/mes-offres?add=1`}
                className={`${urbanist.className} inline-flex h-[32px] items-center justify-center gap-2 overflow-hidden rounded-full bg-[#157AB4] px-4 text-base font-medium leading-none text-white transition hover:bg-[#136ba0]`}
              >
                <PlusIconSmall />
                {isEn ? "Add" : "Ajouter"}
              </Link>
            ) : null}
            <Link
              href={
                variant === "public"
                  ? `/${locale}/parcours/etudiant/offres`
                  : `/${locale}/parcours/entreprise/mes-offres`
              }
              className={`${urbanist.className} inline-flex h-[32px] items-center justify-center gap-2 overflow-hidden rounded-full bg-white px-4 text-base font-medium leading-none text-[#0F172A] transition hover:bg-slate-50`}
            >
              {isEn ? "See all" : "Tout voir"}
              <SeeAllArrowIcon />
            </Link>
          </div>
        </div>
        {offers.length === 0 ? (
          <p className={`${urbanist.className} mt-6 text-sm font-medium text-white/70`}>
            {isEn ? "No offers yet." : "Aucune offre pour le moment."}
          </p>
        ) : (
          <div className="mt-6 grid auto-cols-[minmax(300px,340px)] grid-flow-col gap-4 overflow-x-auto pb-1">
            {offers.slice(0, 6).map((o) => (
              <EnterpriseOfferGridCard
                key={o.id}
                title={o.title}
                candidatesCount={o.candidatesCount}
                createdAtLabel={formatDate(o.createdAt)}
                published={o.published}
                isEn={isEn}
                applicantPreviewAvatarUrls={o.applicantPreviewAvatarUrls}
                showViewButton={variant === "public"}
                showApplicationStats={variant !== "public"}
                onView={
                  variant === "public"
                    ? () => router.push(`/${locale}/parcours/etudiant/offres?detail=${o.id}`)
                    : undefined
                }
                surface="white"
              />
            ))}
          </div>
        )}
      </section>

      {preview && variant === "owner" ? (
        <p className="text-center text-xs text-[#64748B]">
          {isEn ? "Preview mode — actions are hidden." : "Mode aperçu — les actions sont masquées."}
        </p>
      ) : null}

      {aboutDialogOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#020617]/45 p-4 backdrop-blur-[3px]">
          <div
            className="w-full max-w-[560px] rounded-3xl bg-white p-6 shadow-[0_10px_30px_rgba(15,23,42,0.2)]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="about-dialog-title"
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <h3 id="about-dialog-title" className="text-lg font-bold text-[#18181B]">
                {isEn ? "About us" : "À propos de nous"}
              </h3>
              <button
                type="button"
                onClick={() => setAboutDialogOpen(false)}
                className="inline-flex size-8 items-center justify-center rounded-full text-[#94A3B8] hover:bg-[#F1F5F9]"
                aria-label={isEn ? "Close" : "Fermer"}
              >
                ✕
              </button>
            </div>
            <textarea
              value={aboutDraft}
              onChange={(e) => setAboutDraft(e.target.value)}
              rows={8}
              placeholder={
                isEn
                  ? "Describe your company, mission, and what makes you unique…"
                  : "Décrivez votre entreprise, votre mission et ce qui vous distingue…"
              }
              className="w-full resize-y rounded-xl border border-[#CBD5E1] p-3 text-base font-medium leading-[160%] text-[#334155] outline-none focus:border-[#157AB4] focus:ring-2 focus:ring-[#157AB4]/20"
            />
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAboutDialogOpen(false)}
                className={secondaryBtn}
                disabled={saving}
              >
                {isEn ? "Cancel" : "Annuler"}
              </button>
              <button
                type="button"
                onClick={() => void saveAbout()}
                disabled={saving}
                className="inline-flex h-[32px] items-center justify-center gap-2 overflow-hidden rounded-full border-2 border-[#14415E] bg-[#14415F] px-[13.09px] text-base font-medium leading-none text-white disabled:opacity-60"
              >
                {saving ? (isEn ? "Saving…" : "Enregistrement…") : isEn ? "Save" : "Enregistrer"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {socialAddDialogOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#020617]/45 p-4 backdrop-blur-[3px]">
          <div
            className="w-full max-w-[480px] rounded-3xl bg-white p-6 shadow-[0_10px_30px_rgba(15,23,42,0.2)]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="social-add-dialog-title"
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <h3 id="social-add-dialog-title" className="text-lg font-bold text-[#18181B]">
                {isEn ? "Add a link" : "Ajouter un lien"}
              </h3>
              <button
                type="button"
                onClick={() => setSocialAddDialogOpen(false)}
                className="inline-flex size-8 items-center justify-center rounded-full text-[#94A3B8] hover:bg-[#F1F5F9]"
                aria-label={isEn ? "Close" : "Fermer"}
              >
                ✕
              </button>
            </div>

            <p className="mb-2 text-sm font-medium text-[#64748B]">{isEn ? "Platform" : "Plateforme"}</p>
            <div className="mb-4 flex flex-wrap gap-2">
              {SOCIAL_PLATFORM_IDS.map((platform) => (
                <button
                  key={platform}
                  type="button"
                  onClick={() => setSocialDraftPlatform(platform)}
                  className={`inline-flex h-9 items-center gap-2 rounded-full border px-3 text-sm font-medium transition ${
                    socialDraftPlatform === platform
                      ? "border-[#14415E] bg-[#E7F4FB] text-[#14415F]"
                      : "border-[#E2E8F0] bg-white text-[#334155] hover:bg-[#F8FAFC]"
                  }`}
                >
                  <SocialPlatformIcon platform={platform} compact />
                  {socialPlatformLabel(platform, isEn)}
                </button>
              ))}
            </div>

            <label className="mb-2 block text-sm font-medium text-[#64748B]" htmlFor="social-add-url">
              URL
            </label>
            <input
              id="social-add-url"
              type="url"
              value={socialDraftUrl}
              onChange={(e) => {
                const value = e.target.value;
                setSocialDraftUrl(value);
                if (value.trim()) setSocialDraftPlatform(detectSocialPlatform(value.trim()));
              }}
              placeholder={socialPlatformPlaceholder(socialDraftPlatform, isEn)}
              className="w-full rounded-xl border border-[#CBD5E1] px-3 py-2.5 text-base font-medium text-[#334155] outline-none focus:border-[#157AB4] focus:ring-2 focus:ring-[#157AB4]/20"
            />

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSocialAddDialogOpen(false)}
                className={secondaryBtn}
                disabled={saving}
              >
                {isEn ? "Cancel" : "Annuler"}
              </button>
              <button
                type="button"
                onClick={() => void saveSocialAdd()}
                disabled={saving || !socialDraftUrl.trim()}
                className={primaryAjouter}
              >
                <PlusIconSmall />
                {saving ? (isEn ? "Adding…" : "Ajout…") : isEn ? "Add" : "Ajouter"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {socialEditDialogOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#020617]/45 p-4 backdrop-blur-[3px]">
          <div
            className="w-full max-w-[560px] rounded-3xl bg-white p-6 shadow-[0_10px_30px_rgba(15,23,42,0.2)]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="social-edit-dialog-title"
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <h3 id="social-edit-dialog-title" className="text-lg font-bold text-[#18181B]">
                {isEn ? "Social networks" : "Réseaux"}
              </h3>
              <button
                type="button"
                onClick={() => setSocialEditDialogOpen(false)}
                className="inline-flex size-8 items-center justify-center rounded-full text-[#94A3B8] hover:bg-[#F1F5F9]"
                aria-label={isEn ? "Close" : "Fermer"}
              >
                ✕
              </button>
            </div>

            <label className="mb-2 block text-sm font-medium text-[#64748B]" htmlFor="social-edit-website">
              {isEn ? "Website" : "Site web"}
            </label>
            <input
              id="social-edit-website"
              type="url"
              value={socialEditWebsite}
              onChange={(e) => setSocialEditWebsite(e.target.value)}
              placeholder="https://"
              className="mb-4 w-full rounded-xl border border-[#CBD5E1] px-3 py-2.5 text-base font-medium text-[#334155] outline-none focus:border-[#157AB4] focus:ring-2 focus:ring-[#157AB4]/20"
            />

            {socialEditLinks.length > 0 ? (
              <div className="flex flex-col gap-3">
                <p className="text-sm font-medium text-[#64748B]">{isEn ? "Social links" : "Liens réseaux"}</p>
                {socialEditLinks.map((link, index) => (
                  <div key={link.id} className="flex items-center gap-2">
                    <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white">
                      <SocialPlatformIcon platform={link.platform} />
                    </span>
                    <input
                      type="url"
                      value={link.url}
                      onChange={(e) => {
                        const url = e.target.value;
                        setSocialEditLinks((prev) =>
                          prev.map((item, i) =>
                            i === index ? { ...item, url, platform: detectSocialPlatform(url) } : item,
                          ),
                        );
                      }}
                      className="min-w-0 flex-1 rounded-xl border border-[#CBD5E1] px-3 py-2.5 text-sm font-medium text-[#334155] outline-none focus:border-[#157AB4] focus:ring-2 focus:ring-[#157AB4]/20"
                    />
                    <button
                      type="button"
                      onClick={() => setSocialEditLinks((prev) => prev.filter((_, i) => i !== index))}
                      className="inline-flex size-9 shrink-0 items-center justify-center rounded-full text-[#94A3B8] hover:bg-[#FEE2E2] hover:text-[#DC2626]"
                      aria-label={isEn ? "Remove link" : "Supprimer le lien"}
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            ) : null}

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSocialEditDialogOpen(false)}
                className={secondaryBtn}
                disabled={saving}
              >
                {isEn ? "Cancel" : "Annuler"}
              </button>
              <button
                type="button"
                onClick={() => void saveSocialEdit()}
                disabled={saving}
                className="inline-flex h-[32px] items-center justify-center gap-2 overflow-hidden rounded-full border-2 border-[#14415E] bg-[#14415F] px-[13.09px] text-base font-medium leading-none text-white disabled:opacity-60"
              >
                {saving ? (isEn ? "Saving…" : "Enregistrement…") : isEn ? "Save" : "Enregistrer"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {teamAddDialogOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#020617]/45 p-4 backdrop-blur-[3px]">
          <div
            className="w-full max-w-[480px] rounded-3xl bg-white p-6 shadow-[0_10px_30px_rgba(15,23,42,0.2)]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="team-add-dialog-title"
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <h3 id="team-add-dialog-title" className="text-lg font-bold text-[#18181B]">
                {isEn ? "Add a team member" : "Ajouter un membre"}
              </h3>
              <button
                type="button"
                onClick={() => setTeamAddDialogOpen(false)}
                className="inline-flex size-8 items-center justify-center rounded-full text-[#94A3B8] hover:bg-[#F1F5F9]"
                aria-label={isEn ? "Close" : "Fermer"}
              >
                ✕
              </button>
            </div>

            <button
              type="button"
              onClick={() => triggerTeamPhotoUpload("add")}
              disabled={uploadingTeamPhoto}
              className="relative mx-auto mb-5 flex h-[200px] w-[160px] overflow-hidden rounded-2xl bg-[#F1F5F9] ring-1 ring-[#E2E8F0] transition hover:ring-[#14415E]"
            >
              {teamDraftPhotoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={teamDraftPhotoUrl} alt="" className="size-full object-cover" />
              ) : (
                <span className="flex size-full flex-col items-center justify-center gap-2 px-4 text-center text-sm font-medium text-[#64748B]">
                  {uploadingTeamPhoto
                    ? isEn
                      ? "Uploading…"
                      : "Envoi…"
                    : isEn
                      ? "Upload photo"
                      : "Importer une photo"}
                </span>
              )}
            </button>

            <label className="mb-2 block text-sm font-medium text-[#64748B]" htmlFor="team-add-name">
              {isEn ? "Name" : "Nom"}
            </label>
            <input
              id="team-add-name"
              type="text"
              value={teamDraftName}
              onChange={(e) => setTeamDraftName(e.target.value)}
              placeholder={isEn ? "Andrea Small" : "Andrea Small"}
              className="mb-4 w-full rounded-xl border border-[#CBD5E1] px-3 py-2.5 text-base font-medium text-[#334155] outline-none focus:border-[#157AB4] focus:ring-2 focus:ring-[#157AB4]/20"
            />

            <label className="mb-2 block text-sm font-medium text-[#64748B]" htmlFor="team-add-role">
              {isEn ? "Role" : "Rôle"}
            </label>
            <input
              id="team-add-role"
              type="text"
              value={teamDraftRole}
              onChange={(e) => setTeamDraftRole(e.target.value)}
              placeholder={isEn ? "Designer" : "Designer"}
              className="w-full rounded-xl border border-[#CBD5E1] px-3 py-2.5 text-base font-medium text-[#334155] outline-none focus:border-[#157AB4] focus:ring-2 focus:ring-[#157AB4]/20"
            />

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setTeamAddDialogOpen(false)}
                className={secondaryBtn}
                disabled={saving}
              >
                {isEn ? "Cancel" : "Annuler"}
              </button>
              <button
                type="button"
                onClick={() => void saveTeamAdd()}
                disabled={saving || !teamDraftName.trim()}
                className={primaryAjouter}
              >
                <PlusIconSmall />
                {saving ? (isEn ? "Adding…" : "Ajout…") : isEn ? "Add" : "Ajouter"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {teamEditDialogOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#020617]/45 p-4 backdrop-blur-[3px]">
          <div
            className="w-full max-w-[560px] rounded-3xl bg-white p-6 shadow-[0_10px_30px_rgba(15,23,42,0.2)]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="team-edit-dialog-title"
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <h3 id="team-edit-dialog-title" className="text-lg font-bold text-[#18181B]">
                {isEn ? "Team" : "Equipe"}
              </h3>
              <button
                type="button"
                onClick={() => setTeamEditDialogOpen(false)}
                className="inline-flex size-8 items-center justify-center rounded-full text-[#94A3B8] hover:bg-[#F1F5F9]"
                aria-label={isEn ? "Close" : "Fermer"}
              >
                ✕
              </button>
            </div>

            {teamEditMembers.length === 0 ? (
              <p className="text-sm text-[#64748B]">
                {isEn ? "No team members to edit." : "Aucun membre à modifier."}
              </p>
            ) : (
              <div className="flex max-h-[420px] flex-col gap-4 overflow-y-auto pr-1">
                {teamEditMembers.map((member, index) => (
                  <div key={member.id} className="flex gap-3 rounded-2xl border border-[#E2E8F0] p-3">
                    <button
                      type="button"
                      onClick={() => triggerTeamPhotoUpload(index)}
                      disabled={uploadingTeamPhoto}
                      className="relative h-[88px] w-[72px] shrink-0 overflow-hidden rounded-xl bg-[#F1F5F9] ring-1 ring-[#E2E8F0]"
                    >
                      {member.photoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={member.photoUrl} alt="" className="size-full object-cover" />
                      ) : (
                        <span className="flex size-full items-center justify-center text-[10px] font-medium text-[#94A3B8]">
                          {isEn ? "Photo" : "Photo"}
                        </span>
                      )}
                    </button>
                    <div className="min-w-0 flex-1 space-y-2">
                      <input
                        type="text"
                        value={member.name}
                        onChange={(e) =>
                          setTeamEditMembers((prev) =>
                            prev.map((item, i) => (i === index ? { ...item, name: e.target.value } : item)),
                          )
                        }
                        placeholder={isEn ? "Name" : "Nom"}
                        className="w-full rounded-xl border border-[#CBD5E1] px-3 py-2 text-sm font-medium text-[#334155] outline-none focus:border-[#157AB4] focus:ring-2 focus:ring-[#157AB4]/20"
                      />
                      <input
                        type="text"
                        value={member.role}
                        onChange={(e) =>
                          setTeamEditMembers((prev) =>
                            prev.map((item, i) => (i === index ? { ...item, role: e.target.value } : item)),
                          )
                        }
                        placeholder={isEn ? "Role" : "Rôle"}
                        className="w-full rounded-xl border border-[#CBD5E1] px-3 py-2 text-sm font-medium text-[#334155] outline-none focus:border-[#157AB4] focus:ring-2 focus:ring-[#157AB4]/20"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setTeamEditMembers((prev) => prev.filter((_, i) => i !== index))}
                      className="inline-flex size-9 shrink-0 self-start items-center justify-center rounded-full text-[#94A3B8] hover:bg-[#FEE2E2] hover:text-[#DC2626]"
                      aria-label={isEn ? "Remove member" : "Supprimer le membre"}
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setTeamEditDialogOpen(false)}
                className={secondaryBtn}
                disabled={saving}
              >
                {isEn ? "Cancel" : "Annuler"}
              </button>
              <button
                type="button"
                onClick={() => void saveTeamEdit()}
                disabled={saving}
                className="inline-flex h-[32px] items-center justify-center gap-2 overflow-hidden rounded-full border-2 border-[#14415E] bg-[#14415F] px-[13.09px] text-base font-medium leading-none text-white disabled:opacity-60"
              >
                {saving ? (isEn ? "Saving…" : "Enregistrement…") : isEn ? "Save" : "Enregistrer"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {cultureAddDialogOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#020617]/45 p-4 backdrop-blur-[3px]">
          <div
            className="w-full max-w-[480px] rounded-3xl bg-white p-6 shadow-[0_10px_30px_rgba(15,23,42,0.2)]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="culture-add-dialog-title"
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <h3 id="culture-add-dialog-title" className="text-lg font-bold text-[#18181B]">
                {isEn ? "Add a culture card" : "Ajouter une culture"}
              </h3>
              <button
                type="button"
                onClick={() => setCultureAddDialogOpen(false)}
                className="inline-flex size-8 items-center justify-center rounded-full text-[#94A3B8] hover:bg-[#F1F5F9]"
                aria-label={isEn ? "Close" : "Fermer"}
              >
                ✕
              </button>
            </div>

            <label className="mb-2 block text-sm font-medium text-[#64748B]" htmlFor="culture-add-title">
              {isEn ? "Label" : "Libellé"}
            </label>
            <input
              id="culture-add-title"
              type="text"
              value={cultureDraftTitle}
              onChange={(e) => setCultureDraftTitle(e.target.value)}
              placeholder={isEn ? "Innovation" : "Innovation"}
              className="mb-4 w-full rounded-xl border border-[#CBD5E1] px-3 py-2.5 text-base font-medium text-[#334155] outline-none focus:border-[#157AB4] focus:ring-2 focus:ring-[#157AB4]/20"
            />

            <label className="mb-2 block text-sm font-medium text-[#64748B]" htmlFor="culture-add-body">
              {isEn ? "Description" : "Description"}
            </label>
            <textarea
              id="culture-add-body"
              value={cultureDraftBody}
              onChange={(e) => setCultureDraftBody(e.target.value)}
              rows={4}
              placeholder={
                isEn
                  ? "Describe what this value means for your company…"
                  : "Décrivez ce que cette valeur représente pour votre entreprise…"
              }
              className="w-full resize-y rounded-xl border border-[#CBD5E1] p-3 text-base font-medium leading-[160%] text-[#334155] outline-none focus:border-[#157AB4] focus:ring-2 focus:ring-[#157AB4]/20"
            />

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCultureAddDialogOpen(false)}
                className={secondaryBtn}
                disabled={saving}
              >
                {isEn ? "Cancel" : "Annuler"}
              </button>
              <button
                type="button"
                onClick={() => void saveCultureAdd()}
                disabled={saving || !cultureDraftTitle.trim()}
                className={primaryAjouter}
              >
                <PlusIconSmall />
                {saving ? (isEn ? "Adding…" : "Ajout…") : isEn ? "Add" : "Ajouter"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {cultureEditDialogOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#020617]/45 p-4 backdrop-blur-[3px]">
          <div
            className="w-full max-w-[560px] rounded-3xl bg-white p-6 shadow-[0_10px_30px_rgba(15,23,42,0.2)]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="culture-edit-dialog-title"
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <h3 id="culture-edit-dialog-title" className="text-lg font-bold text-[#18181B]">
                {isEn ? "Company culture" : "Culture de l’entreprise"}
              </h3>
              <button
                type="button"
                onClick={() => setCultureEditDialogOpen(false)}
                className="inline-flex size-8 items-center justify-center rounded-full text-[#94A3B8] hover:bg-[#F1F5F9]"
                aria-label={isEn ? "Close" : "Fermer"}
              >
                ✕
              </button>
            </div>

            {cultureEditCards.length === 0 ? (
              <p className="text-sm text-[#64748B]">
                {isEn ? "No culture cards to edit." : "Aucune culture à modifier."}
              </p>
            ) : (
              <div className="flex max-h-[420px] flex-col gap-4 overflow-y-auto pr-1">
                {cultureEditCards.map((card, index) => (
                  <div key={card.id} className="flex gap-3 rounded-2xl border border-[#E2E8F0] p-3">
                    <span className="inline-flex shrink-0 items-center justify-center self-start">
                      <GlobeCultureIcon />
                    </span>
                    <div className="min-w-0 flex-1 space-y-2">
                      <input
                        type="text"
                        value={card.title}
                        onChange={(e) =>
                          setCultureEditCards((prev) =>
                            prev.map((item, i) => (i === index ? { ...item, title: e.target.value } : item)),
                          )
                        }
                        placeholder={isEn ? "Label" : "Libellé"}
                        className="w-full rounded-xl border border-[#CBD5E1] px-3 py-2 text-sm font-medium text-[#334155] outline-none focus:border-[#157AB4] focus:ring-2 focus:ring-[#157AB4]/20"
                      />
                      <textarea
                        value={card.body}
                        onChange={(e) =>
                          setCultureEditCards((prev) =>
                            prev.map((item, i) => (i === index ? { ...item, body: e.target.value } : item)),
                          )
                        }
                        rows={3}
                        placeholder={isEn ? "Description" : "Description"}
                        className="w-full resize-y rounded-xl border border-[#CBD5E1] p-3 text-sm font-medium leading-[160%] text-[#334155] outline-none focus:border-[#157AB4] focus:ring-2 focus:ring-[#157AB4]/20"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setCultureEditCards((prev) => prev.filter((_, i) => i !== index))}
                      className="inline-flex size-9 shrink-0 self-start items-center justify-center rounded-full text-[#94A3B8] hover:bg-[#FEE2E2] hover:text-[#DC2626]"
                      aria-label={isEn ? "Remove card" : "Supprimer la carte"}
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCultureEditDialogOpen(false)}
                className={secondaryBtn}
                disabled={saving}
              >
                {isEn ? "Cancel" : "Annuler"}
              </button>
              <button
                type="button"
                onClick={() => void saveCultureEdit()}
                disabled={saving}
                className="inline-flex h-[32px] items-center justify-center gap-2 overflow-hidden rounded-full border-2 border-[#14415E] bg-[#14415F] px-[13.09px] text-base font-medium leading-none text-white disabled:opacity-60"
              >
                {saving ? (isEn ? "Saving…" : "Enregistrement…") : isEn ? "Save" : "Enregistrer"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {benefitsAddDialogOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#020617]/45 p-4 backdrop-blur-[3px]">
          <div
            className="w-full max-w-[480px] rounded-3xl bg-white p-6 shadow-[0_10px_30px_rgba(15,23,42,0.2)]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="benefits-add-dialog-title"
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <h3 id="benefits-add-dialog-title" className="text-lg font-bold text-[#18181B]">
                {isEn ? "Add a benefit" : "Ajouter un avantage"}
              </h3>
              <button
                type="button"
                onClick={() => setBenefitsAddDialogOpen(false)}
                className="inline-flex size-8 items-center justify-center rounded-full text-[#94A3B8] hover:bg-[#F1F5F9]"
                aria-label={isEn ? "Close" : "Fermer"}
              >
                ✕
              </button>
            </div>

            <label className="mb-2 block text-sm font-medium text-[#64748B]" htmlFor="benefits-add-text">
              {isEn ? "Benefit" : "Avantage"}
            </label>
            <input
              id="benefits-add-text"
              type="text"
              value={benefitsDraftText}
              onChange={(e) => setBenefitsDraftText(e.target.value)}
              placeholder={isEn ? "e.g. 1–2 remote work days" : "ex. Entre 1-2 jours de télétravail"}
              className="w-full rounded-xl border border-[#CBD5E1] px-3 py-2.5 text-base font-medium text-[#334155] outline-none focus:border-[#157AB4] focus:ring-2 focus:ring-[#157AB4]/20"
            />

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setBenefitsAddDialogOpen(false)}
                className={secondaryBtn}
                disabled={saving}
              >
                {isEn ? "Cancel" : "Annuler"}
              </button>
              <button
                type="button"
                onClick={() => void saveBenefitsAdd()}
                disabled={saving || !benefitsDraftText.trim()}
                className={primaryAjouter}
              >
                <PlusIconSmall />
                {saving ? (isEn ? "Adding…" : "Ajout…") : isEn ? "Add" : "Ajouter"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {benefitsEditDialogOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#020617]/45 p-4 backdrop-blur-[3px]">
          <div
            className="w-full max-w-[560px] rounded-3xl bg-white p-6 shadow-[0_10px_30px_rgba(15,23,42,0.2)]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="benefits-edit-dialog-title"
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <h3 id="benefits-edit-dialog-title" className="text-lg font-bold text-[#18181B]">
                {isEn ? "Employee benefits" : "Les avantages salariés"}
              </h3>
              <button
                type="button"
                onClick={() => setBenefitsEditDialogOpen(false)}
                className="inline-flex size-8 items-center justify-center rounded-full text-[#94A3B8] hover:bg-[#F1F5F9]"
                aria-label={isEn ? "Close" : "Fermer"}
              >
                ✕
              </button>
            </div>

            {benefitsEditItems.length === 0 ? (
              <p className="text-sm text-[#64748B]">
                {isEn ? "No benefits to edit." : "Aucun avantage à modifier."}
              </p>
            ) : (
              <div className="flex max-h-[420px] flex-col gap-3 overflow-y-auto pr-1">
                {benefitsEditItems.map((item, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <span className="size-1.5 shrink-0 rounded-full bg-[#334155]" aria-hidden />
                    <input
                      type="text"
                      value={item}
                      onChange={(e) =>
                        setBenefitsEditItems((prev) =>
                          prev.map((line, i) => (i === index ? e.target.value : line)),
                        )
                      }
                      className="min-w-0 flex-1 rounded-xl border border-[#CBD5E1] px-3 py-2 text-sm font-medium text-[#334155] outline-none focus:border-[#157AB4] focus:ring-2 focus:ring-[#157AB4]/20"
                    />
                    <button
                      type="button"
                      onClick={() => setBenefitsEditItems((prev) => prev.filter((_, i) => i !== index))}
                      className="inline-flex size-9 shrink-0 items-center justify-center rounded-full text-[#94A3B8] hover:bg-[#FEE2E2] hover:text-[#DC2626]"
                      aria-label={isEn ? "Remove benefit" : "Supprimer l’avantage"}
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setBenefitsEditDialogOpen(false)}
                className={secondaryBtn}
                disabled={saving}
              >
                {isEn ? "Cancel" : "Annuler"}
              </button>
              <button
                type="button"
                onClick={() => void saveBenefitsEdit()}
                disabled={saving}
                className="inline-flex h-[32px] items-center justify-center gap-2 overflow-hidden rounded-full border-2 border-[#14415E] bg-[#14415F] px-[13.09px] text-base font-medium leading-none text-white disabled:opacity-60"
              >
                {saving ? (isEn ? "Saving…" : "Enregistrement…") : isEn ? "Save" : "Enregistrer"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
