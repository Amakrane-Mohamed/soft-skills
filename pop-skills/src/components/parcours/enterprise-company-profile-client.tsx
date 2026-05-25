"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Urbanist } from "next/font/google";
import type { CompanyProfilePayload } from "@/lib/onboarding/company-types";
import {
  type CompanyProfileExtended,
  type CultureCard,
  type SocialLink,
  type TeamMember,
} from "@/lib/onboarding/company-profile-extended";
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
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M22 12C22 17.5228 17.5228 22 12 22M22 12C22 6.47715 17.5228 2 12 2M22 12H2M12 22C6.47715 22 2 17.5228 2 12M12 22C14.5013 19.2616 15.9228 15.708 16 12C15.9228 8.29203 14.5013 4.73835 12 2M12 22C9.49872 19.2616 8.07725 15.708 8 12C8.07725 8.29203 9.49872 4.73835 12 2M2 12C2 6.47715 6.47715 2 12 2"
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

function WebLinkIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2z"
        stroke="#2399D4"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"
        stroke="#2399D4"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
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

export function EnterpriseCompanyProfileClient({ locale, initialProfile, initialExtended }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isEn = locale === "en";
  const preview = searchParams.get("preview") === "1";

  const [profile] = useState(initialProfile);
  const [extended, setExtended] = useState(initialExtended);
  const [aboutExpanded, setAboutExpanded] = useState(false);
  const [benefitsExpanded, setBenefitsExpanded] = useState(false);
  const [offers, setOffers] = useState<OfferMini[]>([]);
  const [saving, setSaving] = useState(false);
  const [logoUrl, setLogoUrl] = useState(initialProfile.logoUrl ?? "");
  const [logoError, setLogoError] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const base = `/${locale}/parcours/entreprise`;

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
    } finally {
      setSaving(false);
    }
  }, []);

  useEffect(() => {
    const load = async () => {
      const res = await fetch("/api/enterprise/offers");
      if (res.ok) {
        const data = (await res.json()) as { offers?: OfferMini[] };
        setOffers(Array.isArray(data.offers) ? data.offers : []);
      }
    };
    void load();
  }, []);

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

  const mediaUrls =
    extended.mediaUrls.length > 0
      ? extended.mediaUrls
      : ["https://picsum.photos/seed/a/100/100", "https://picsum.photos/seed/b/100/100", "https://picsum.photos/seed/c/100/100"];

  const mainMedia =
    extended.mediaUrls.length > 0 ? extended.mediaUrls[0] : "https://picsum.photos/seed/hero/873/500";

  const toggleVisible = () => void persistExtended({ profileVisible: !extended.profileVisible });

  const addSocial = () => {
    const url = window.prompt(isEn ? "Social / website URL" : "URL du réseau / site");
    if (!url?.trim()) return;
    const next: SocialLink = { id: crypto.randomUUID(), platform: "web", url: url.trim() };
    void persistExtended({ socialLinks: [...extended.socialLinks, next] });
  };

  const addTeam = () => {
    const name = window.prompt(isEn ? "Name" : "Nom");
    const role = window.prompt(isEn ? "Role" : "Rôle");
    if (!name?.trim()) return;
    const member: TeamMember = { id: crypto.randomUUID(), name: name.trim(), role: (role ?? "").trim() };
    void persistExtended({ teamMembers: [...extended.teamMembers, member] });
  };

  const addCulture = () => {
    const title = window.prompt(isEn ? "Title" : "Titre");
    const body = window.prompt(isEn ? "Description" : "Description");
    if (!title?.trim()) return;
    const card: CultureCard = { id: crypto.randomUUID(), title: title.trim(), body: (body ?? "").trim() };
    void persistExtended({ cultureCards: [...extended.cultureCards, card] });
  };

  const addBenefit = () => {
    const line = window.prompt(isEn ? "Benefit" : "Avantage");
    if (!line?.trim()) return;
    void persistExtended({ benefits: [...extended.benefits, line.trim()] });
  };

  const addMedia = () => {
    const url = window.prompt(isEn ? "Image URL" : "URL de l’image");
    if (!url?.trim()) return;
    void persistExtended({ mediaUrls: [...extended.mediaUrls, url.trim()] });
  };

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "—";
    return d.toLocaleDateString(isEn ? "en-GB" : "fr-FR");
  };

  const glassBtn =
    "inline-flex items-center justify-center gap-2 rounded-lg border-2 border-transparent bg-white px-[13px] py-[9px] text-base font-medium leading-[160%] text-[#1E293B] [background:linear-gradient(#FFFFFF,#FFFFFF),linear-gradient(180deg,rgba(255,255,255,0.12)_0%,rgba(255,255,255,0)_100%)] [background-clip:padding-box,border-box]";

  const primaryAjouter =
    "inline-flex items-center justify-center gap-2 rounded-lg border-2 border-[#14415E] bg-[#14415F] px-[13px] py-[9px] text-base font-medium leading-[160%] text-white [border-image:linear-gradient(180deg,rgba(255,255,255,0.12)_0%,rgba(255,255,255,0)_100%)_1]";

  return (
    <div className={`${urbanist.className} flex min-h-0 flex-1 flex-col gap-6 pb-8`}>
      <div>
        <Link
          href={base}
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
            {!preview && (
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

      <section className="rounded-2xl bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold leading-[160%] text-[#0F172A]">{isEn ? "About us" : "A propos de nous"}</h2>
          {!preview ? (
            <div className="flex items-center gap-2">
              <Link href={`/${locale}/onboarding/entreprise/recrutement`} className={glassBtn}>
                {isEn ? "Edit" : "Modifier"}
              </Link>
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

      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold leading-[160%] text-[#0F172A]">{isEn ? "Social networks" : "Réseaux"}</h2>
          {!preview ? (
            <div className="flex items-center gap-2">
              <Link href={`/${locale}/onboarding/entreprise/info`} className={glassBtn}>
                {isEn ? "Edit" : "Modifier"}
              </Link>
              <button type="button" className={primaryAjouter} onClick={() => void addSocial()}>
                {isEn ? "Add" : "Ajouter"}
              </button>
            </div>
          ) : null}
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          {profile.website.trim() ? (
            <a
              href={profile.website.startsWith("http") ? profile.website : `https://${profile.website}`}
              target="_blank"
              rel="noreferrer"
              className="flex h-20 w-[100px] flex-col items-center justify-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] transition hover:bg-[#F1F5F9]"
            >
              <WebLinkIcon />
              <span className="text-xs font-medium text-[#64748B]">Web</span>
            </a>
          ) : null}
          {extended.socialLinks.map((s) => (
            <a
              key={s.id}
              href={s.url.startsWith("http") ? s.url : `https://${s.url}`}
              target="_blank"
              rel="noreferrer"
              className="flex h-20 w-[100px] flex-col items-center justify-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] transition hover:bg-[#F1F5F9]"
            >
              {s.platform === "linkedin" && <LinkedInIcon />}
              {s.platform === "behance" && <BehanceIcon />}
              {s.platform === "instagram" && <InstagramIcon />}
              {s.platform === "web" && <WebLinkIcon />}
              <span className="text-xs font-medium capitalize text-[#64748B]">{s.platform}</span>
            </a>
          ))}
        </div>
      </section>

      <section className="rounded-2xl bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold leading-[160%] text-[#0F172A]">Media</h2>
          {!preview ? (
            <div className="flex items-center gap-2">
              <button type="button" className={glassBtn} onClick={() => router.push(`/${locale}/onboarding/entreprise/info`)}>
                {isEn ? "Edit" : "Modifier"}
              </button>
              <button type="button" className={primaryAjouter} onClick={() => void addMedia()}>
                {isEn ? "Add" : "Ajouter"}
              </button>
            </div>
          ) : null}
        </div>
        <div className="mt-6 flex gap-3">
          <div className="flex w-[100px] flex-col gap-3">
            {mediaUrls
              .map((u) => safeImageSrc(u))
              .filter((u): u is string => Boolean(u))
              .slice(0, 5)
              .map((u, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={i} src={u} alt="" className="size-[100px] rounded-xl object-cover" />
            ))}
          </div>
          <div className="relative min-h-[300px] flex-1 overflow-hidden rounded-xl bg-[#0f172a]/5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={safeImageSrc(mainMedia, "https://picsum.photos/seed/hero/873/500")}
              alt=""
              className="h-full w-full object-cover"
            />
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="flex size-14 items-center justify-center rounded-full bg-black/40 text-white">▶</span>
            </span>
          </div>
        </div>
      </section>

      <section className="rounded-2xl bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold leading-[160%] text-[#0F172A]">{isEn ? "Team" : "Equipe"}</h2>
          {!preview ? (
            <div className="flex items-center gap-2">
              <Link href={`/${locale}/onboarding/entreprise/info`} className={glassBtn}>
                {isEn ? "Edit" : "Modifier"}
              </Link>
              <button type="button" className={primaryAjouter} onClick={() => void addTeam()}>
                {isEn ? "Add" : "Ajouter"}
              </button>
            </div>
          ) : null}
        </div>
        <div className="mt-4 flex flex-wrap gap-4">
          {extended.teamMembers.map((m) => (
            <div
              key={m.id}
              className="flex w-[180px] flex-col gap-2 rounded-xl border border-[#F1F5F9] bg-[#F8FAFC] px-3 py-3.5"
            >
              <div className="mx-auto size-20 rounded-lg bg-gradient-to-br from-[#CBD5E1] to-[#94A3B8]" />
              <p className="text-center text-xs font-semibold leading-[160%] text-[#0F172A]">{m.name}</p>
              <p className="text-center text-xs font-normal leading-[160%] text-[#64748B]">{m.role || "—"}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold leading-[160%] text-[#1E293B]">
            {isEn ? "Company culture" : "Culture de l’entreprise"}
          </h2>
          {!preview ? (
            <div className="flex items-center gap-2">
              <Link href={`/${locale}/onboarding/entreprise/culture`} className={glassBtn}>
                {isEn ? "Edit" : "Modifier"}
              </Link>
              <button type="button" className={primaryAjouter} onClick={() => void addCulture()}>
                {isEn ? "Add" : "Ajouter"}
              </button>
            </div>
          ) : null}
        </div>
        <div className="mt-6 flex flex-wrap gap-4">
          {cultureDisplay.map((c) => (
            <div key={c.id} className="flex w-[320px] max-w-full gap-3 rounded-lg border border-[#E2E8F0] p-3">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#E5F3FF]">
                <GlobeCultureIcon />
              </span>
              <div>
                <p className="text-base font-bold leading-[160%] text-[#0F172A]">{c.title}</p>
                <p className="mt-1 text-sm font-medium leading-[160%] text-[#64748B]">{c.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold leading-[160%] text-[#1E293B]">
            {isEn ? "Employee benefits" : "Les avantages salariés"}
          </h2>
          {!preview ? (
            <div className="flex items-center gap-2">
              <Link href={`/${locale}/onboarding/entreprise/recrutement`} className={glassBtn}>
                {isEn ? "Edit" : "Modifier"}
              </Link>
              <button type="button" className={primaryAjouter} onClick={() => void addBenefit()}>
                {isEn ? "Add" : "Ajouter"}
              </button>
            </div>
          ) : null}
        </div>
        <ul className={`mt-4 space-y-2 ${benefitsExpanded ? "" : "max-h-28 overflow-hidden"}`}>
          {benefitsList.map((b, i) => (
            <li key={`${b}-${i}`} className="flex items-start gap-2 text-base font-medium leading-[160%] text-[#334155]">
              <span className="mt-2 size-1.5 shrink-0 rounded-full bg-[#334155]" />
              {b}
            </li>
          ))}
        </ul>
        {benefitsList.length > 4 ? (
          <button
            type="button"
            className="mt-2 text-sm font-medium text-[#157AB4]"
            onClick={() => setBenefitsExpanded((v) => !v)}
          >
            {benefitsExpanded ? (isEn ? "Show less" : "Voir moins") : isEn ? "Show more" : "Voir plus"}
          </button>
        ) : null}
      </section>

      <section className="rounded-2xl bg-[#1E293B] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-xl font-bold leading-[160%] text-white">{isEn ? "Job offers" : "Mes offres d’emploi"}</h2>
          <div className="flex items-center gap-3">
            {!preview ? (
              <Link
                href={`/${locale}/parcours/entreprise/mes-offres?add=1`}
                className={`${urbanist.className} inline-flex items-center gap-2 rounded-xl bg-[#157AB4] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#136ba0]`}
              >
                <span className="text-white">
                  <PlusIconSmall />
                </span>
                {isEn ? "Add" : "Ajouter"}
              </Link>
            ) : null}
            <Link
              href={`/${locale}/parcours/entreprise/mes-offres`}
              className={`${urbanist.className} inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-[#0F172A] shadow-sm transition hover:bg-slate-50`}
            >
              {isEn ? "See all" : "Tout voir"}
              <span className="text-[#0F172A]" aria-hidden>
                <SeeAllArrowIcon />
              </span>
            </Link>
          </div>
        </div>
        <div className="mt-6 flex gap-4 overflow-x-auto pb-2">
          {offers.slice(0, 6).map((o) => (
            <div key={o.id} className="w-[min(100%,360px)] shrink-0">
              <div className="rounded-2xl bg-white p-1">
                <EnterpriseOfferGridCard
                  title={o.title}
                  candidatesCount={o.candidatesCount}
                  createdAtLabel={formatDate(o.createdAt)}
                  published={o.published}
                  isEn={isEn}
                  applicantPreviewAvatarUrls={o.applicantPreviewAvatarUrls}
                  showViewButton={false}
                />
              </div>
            </div>
          ))}
        </div>
        {offers.length === 0 ? (
          <p className="mt-4 text-sm text-white/70">{isEn ? "No offers yet." : "Aucune offre pour le moment."}</p>
        ) : null}
      </section>

      {preview ? (
        <p className="text-center text-xs text-[#64748B]">
          {isEn ? "Preview mode — actions are hidden." : "Mode aperçu — les actions sont masquées."}
        </p>
      ) : null}
    </div>
  );
}
