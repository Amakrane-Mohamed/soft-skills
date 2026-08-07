"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Urbanist } from "next/font/google";
import { EnterpriseOfferFormModal, type EnterpriseOfferDraft } from "@/components/parcours/enterprise-offer-form-modal";
import { EnterpriseOfferGridCard } from "@/components/parcours/enterprise-offer-grid-card";
import { MatchScoreRing } from "@/components/parcours/match-score-ring";
import {
  MatchingCandidateProfileModal,
  type MatchingCandidate,
} from "@/components/parcours/matching-candidate-profile-modal";
import {
  APPLICATION_STATUS_OPTIONS,
  applicationStatusBadgeClass,
  applicationStatusLabel,
  normalizeApplicationStatus,
  type ApplicationStatus,
} from "@/lib/enterprise/application-status";

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
});

function PlusIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 13 13" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M6.25 0C6.66421 0 7 0.335786 7 0.75V5.5H11.75C12.1642 5.5 12.5 5.83579 12.5 6.25C12.5 6.66421 12.1642 7 11.75 7H7V11.75C7 12.1642 6.66421 12.5 6.25 12.5C5.83579 12.5 5.5 12.1642 5.5 11.75V7H0.75C0.335786 7 0 6.66421 0 6.25C0 5.83579 0.335786 5.5 0.75 5.5H5.5V0.75C5.5 0.335786 5.83579 0 6.25 0Z"
        fill="#FCFCFC"
      />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M11.5 7C11.5 9.48528 9.48528 11.5 7 11.5C4.51472 11.5 2.5 9.48528 2.5 7C2.5 4.51472 4.51472 2.5 7 2.5C9.48528 2.5 11.5 4.51472 11.5 7ZM10.6792 11.7399C9.66322 12.5297 8.38653 13 7 13C3.68629 13 1 10.3137 1 7C1 3.68629 3.68629 1 7 1C10.3137 1 13 3.68629 13 7C13 8.38653 12.5297 9.66322 11.7399 10.6792L14.5303 13.4697C14.8232 13.7626 14.8232 14.2374 14.5303 14.5303C14.2374 14.8232 13.7626 14.8232 13.4697 14.5303L10.6792 11.7399Z"
        fill="#71717A"
      />
    </svg>
  );
}

function FilterIcon() {
  return (
    <svg width="12" height="15" viewBox="0 0 12 15" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10.5 3C10.5 3.17425 10.4288 3.51289 9.61522 3.88752C8.79884 4.26346 7.53779 4.5 6 4.5C4.46221 4.5 3.20116 4.26346 2.38478 3.88752C1.57123 3.51289 1.5 3.17425 1.5 3C1.5 2.82575 1.57123 2.48711 2.38478 2.11248C3.20116 1.73654 4.46221 1.5 6 1.5C7.53779 1.5 8.79884 1.73654 9.61522 2.11248C10.4288 2.48711 10.5 2.82575 10.5 3ZM9.05226 5.66064C8.15803 5.88688 7.1145 6 6 6C4.8855 6 3.84197 5.88688 2.94774 5.66064L4.92787 8.56483C5.13774 8.87265 5.25 9.23657 5.25 9.60913V12.9791C5.30971 12.9909 5.3912 13 5.5 13C5.92245 13 6.24896 12.8593 6.44974 12.6836C6.63491 12.5216 6.75 12.3034 6.75 12V9.60913C6.75 9.23656 6.86226 8.87265 7.07213 8.56483L9.05226 5.66064ZM6 0C9.31371 0 12 1 12 3C12 3.65152 11.8037 4.28792 11.4367 4.82623L8.31148 9.40984C8.27142 9.46858 8.25 9.53803 8.25 9.60913V12C8.25 13.5 7 14.5 5.5 14.5C4 14.5 3.75 13.5 3.75 13.5V9.60913C3.75 9.53803 3.72858 9.46858 3.68852 9.40984L0.563337 4.82623C0.196312 4.28792 0 3.65152 0 3C0 1 2.68629 0 6 0ZM5.12017 12.9364C5.11048 12.9308 5.10649 12.927 5.10691 12.9265C5.10733 12.926 5.11217 12.9289 5.12017 12.9364Z"
        fill="#18181B"
      />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M1.25 8C1.25 7.58579 1.58579 7.25 2 7.25L12.1893 7.25L9.46967 4.53033C9.17678 4.23744 9.17678 3.76256 9.46967 3.46967C9.76256 3.17678 10.2374 3.17678 10.5303 3.46967L14.5303 7.46967C14.8232 7.76256 14.8232 8.23744 14.5303 8.53033L10.5303 12.5303C10.2374 12.8232 9.76256 12.8232 9.46967 12.5303C9.17678 12.2374 9.17678 11.7626 9.46967 11.4697L12.1893 8.75L2 8.75C1.58579 8.75 1.25 8.41421 1.25 8Z"
        fill="#18181B"
      />
    </svg>
  );
}

type OfferCard = {
  id: string;
  sectorId?: string;
  title: string;
  candidatesCount: number;
  createdAt: string;
  published: boolean;
  applicantPreviewAvatarUrls?: string[];
  salary: string;
  startDate: string;
  educationLevel: string;
  experienceYears: string;
  location: string;
  workArrangement: string;
  description: string;
  roleDetails: string;
  interviewProcess: string;
  hardSkills: string[];
  softSkills: string[];
  qaEnabled: boolean;
  qaItems: Array<{ question: string; answer: string }>;
  maxDate?: string;
};
type OfferViewTab = "offer" | "candidates";
type CandidateStatusFilter = "all" | ApplicationStatus;
type OfferCandidate = {
  id: string;
  name: string;
  matchScore: number;
  avatarUrl: string;
  status: string;
};

function safeImageSrc(value: string | null | undefined, fallback?: string): string | undefined {
  const v = typeof value === "string" ? value.trim() : "";
  if (v.length > 0) return v;
  return fallback;
}

function EditIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path d="M20.2931 5.70725C20.4881 5.90225 20.7441 6.00025 21.0001 6.00025C21.2561 6.00025 21.5121 5.90225 21.7071 5.70725C22.0981 5.31625 22.0981 4.68425 21.7071 4.29325L17.7071 0.29325C17.3161 -0.09775 16.6841 -0.09775 16.2931 0.29325C15.9021 0.68425 15.9021 1.31625 16.2931 1.70725L20.2931 5.70725Z" fill="#94A3B8" />
      <path fillRule="evenodd" clipRule="evenodd" d="M0.293063 21.7073C0.483063 21.8973 0.738063 22.0002 1.00006 22.0002C1.08806 22.0002 1.17606 21.9883 1.26306 21.9653L6.76306 20.4653C6.93106 20.4193 7.08406 20.3302 7.20706 20.2073L18.7071 8.70725C19.0981 8.31625 19.0981 7.68425 18.7071 7.29325L14.7071 3.29325C14.3161 2.90225 13.6841 2.90225 13.2931 3.29325L1.79306 14.7933C1.67006 14.9163 1.58106 15.0693 1.53506 15.2372L0.0350628 20.7372C-0.0589373 21.0833 0.0390627 21.4533 0.293063 21.7073ZM2.42506 19.5763L3.39506 16.0203L14.0001 5.41425L16.5861 8.00025L5.98006 18.6063L2.42506 19.5763Z" fill="#94A3B8" />
    </svg>
  );
}

function DeleteIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path d="M10 18C9.448 18 9 17.553 9 17V11C9 10.448 9.448 10 10 10C10.552 10 11 10.448 11 11V17C11 17.553 10.552 18 10 18Z" fill="#94A3B8" />
      <path d="M13 17C13 17.553 13.447 18 14 18C14.553 18 15 17.553 15 17V11C15 10.448 14.553 10 14 10C13.447 10 13 10.448 13 11V17Z" fill="#94A3B8" />
      <path fillRule="evenodd" clipRule="evenodd" d="M7 5V4C7 2.458 8.458 1 10 1H14C15.542 1 17 2.458 17 4V5H21C21.553 5 22 5.448 22 6C22 6.552 21.553 7 21 7H20V20C20 21.542 18.542 23 17 23H7C5.458 23 4 21.542 4 20V7H3C2.448 7 2 6.552 2 6C2 5.448 2.448 5 3 5H7ZM6 7V20C6 20.448 6.551 21 7 21H17C17.448 21 18 20.448 18 20V7H6ZM15 4V5H9V4C9 3.551 9.551 3 10 3H14C14.448 3 15 3.551 15 4Z" fill="#94A3B8" />
    </svg>
  );
}

type Props = {
  locale: string;
  /** Persisted offers count from server (future); drives Offre n° in modal */
  existingOffersCount?: number;
  /** Open "add offer" modal on mount (e.g. `?add=1`) */
  openAddOnMount?: boolean;
  /** Contract validated — allows publishing offers online */
  canPublish?: boolean;
};

export function MesOffresClient({
  locale,
  existingOffersCount = 0,
  openAddOnMount = false,
  canPublish = true,
}: Props) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingOffer, setEditingOffer] = useState<OfferCard | null>(null);
  const [viewOffer, setViewOffer] = useState<OfferCard | null>(null);
  const [viewTab, setViewTab] = useState<OfferViewTab>("offer");
  const [candidateStatusFilter, setCandidateStatusFilter] = useState<CandidateStatusFilter>("all");
  const [offerCandidates, setOfferCandidates] = useState<OfferCandidate[]>([]);
  const [candidateQuery, setCandidateQuery] = useState("");
  const [highMatchOnly, setHighMatchOnly] = useState(false);
  const [candidatesLoading, setCandidatesLoading] = useState(false);
  const [statusUpdatingId, setStatusUpdatingId] = useState<string | null>(null);
  const [profileCandidate, setProfileCandidate] = useState<MatchingCandidate | null>(null);
  const [profileLoadingId, setProfileLoadingId] = useState<string | null>(null);
  const [applicationActionLoading, setApplicationActionLoading] = useState<
    "accept" | "interview" | "shortlist" | "reject" | null
  >(null);
  const matchingCacheRef = useRef<MatchingCandidate[] | null>(null);
  const [offers, setOffers] = useState<OfferCard[]>([]);
  const [query, setQuery] = useState("");
  const [banner, setBanner] = useState<string | null>(null);
  const isEn = locale === "en";
  const localeModal = isEn ? "en" : "fr";
  const effectiveOffersCount = offers.length > 0 ? offers.length : existingOffersCount;

  const showBanner = (message: string) => {
    setBanner(message);
    window.setTimeout(() => setBanner(null), 2500);
  };

  useEffect(() => {
    if (openAddOnMount) {
      setEditingOffer(null);
      setModalOpen(true);
    }
  }, [openAddOnMount]);

  useEffect(() => {
    const load = async () => {
      const res = await fetch("/api/enterprise/offers", { method: "GET" });
      if (!res.ok) return;
      const data = (await res.json()) as { offers?: OfferCard[] };
      setOffers(Array.isArray(data.offers) ? data.offers : []);
    };
    void load();
  }, []);

  const filteredOffers = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return offers;
    return offers.filter((offer) => offer.title.toLowerCase().includes(q));
  }, [offers, query]);

  const filteredCandidates = useMemo(() => {
    const q = candidateQuery.trim().toLowerCase();
    return offerCandidates.filter((candidate) => {
      const status = normalizeApplicationStatus(candidate.status);
      const byStatus = candidateStatusFilter === "all" || status === candidateStatusFilter;
      const byName = q.length === 0 || candidate.name.toLowerCase().includes(q);
      const byScore = !highMatchOnly || candidate.matchScore >= 60;
      return byStatus && byName && byScore;
    });
  }, [offerCandidates, candidateQuery, highMatchOnly, candidateStatusFilter]);

  const statusCounts = useMemo(() => {
    const counts: Record<ApplicationStatus, number> = {
      pending: 0,
      in_progress: 0,
      interview: 0,
      accepted: 0,
      rejected: 0,
    };
    for (const candidate of offerCandidates) {
      const status = normalizeApplicationStatus(candidate.status);
      counts[status] += 1;
    }
    return counts;
  }, [offerCandidates]);

  const loadOfferCandidates = async (offerId: string) => {
    setCandidatesLoading(true);
    try {
      const res = await fetch(`/api/enterprise/offers/${offerId}/candidates`, { cache: "no-store" });
      const data = (await res.json().catch(() => ({}))) as { candidates?: OfferCandidate[]; error?: string };
      if (!res.ok) {
        setOfferCandidates([]);
        return;
      }
      setOfferCandidates(
        Array.isArray(data.candidates)
          ? data.candidates.map((candidate) => ({
              ...candidate,
              status: normalizeApplicationStatus(candidate.status),
            }))
          : [],
      );
      const activeCount = Array.isArray(data.candidates)
        ? data.candidates.filter((candidate) => normalizeApplicationStatus(candidate.status) !== "rejected").length
        : 0;
      setOffers((prev) => prev.map((o) => (o.id === offerId ? { ...o, candidatesCount: activeCount } : o)));
      setViewOffer((prev) => (prev?.id === offerId ? { ...prev, candidatesCount: activeCount } : prev));
    } finally {
      setCandidatesLoading(false);
    }
  };

  useEffect(() => {
    if (!viewOffer) return;
    if (viewTab === "candidates") {
      void loadOfferCandidates(viewOffer.id);
    }
  }, [viewOffer?.id, viewTab]);

  const openOfferCandidates = (offer: OfferCard) => {
    setViewOffer(offer);
    setViewTab("candidates");
    setOfferCandidates([]);
    setCandidateQuery("");
    setHighMatchOnly(false);
    setCandidateStatusFilter("all");
  };

  const updateCandidateStatus = async (studentId: string, status: ApplicationStatus) => {
    if (!viewOffer) return;
    setStatusUpdatingId(studentId);
    try {
      const res = await fetch(`/api/enterprise/offers/${viewOffer.id}/candidates/${studentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        window.alert(data.error || (isEn ? "Unable to update application." : "Impossible de mettre à jour la candidature."));
        return;
      }
      setOfferCandidates((prev) =>
        prev.map((candidate) => (candidate.id === studentId ? { ...candidate, status } : candidate)),
      );
      await loadOfferCandidates(viewOffer.id);
    } finally {
      setStatusUpdatingId(null);
    }
  };

  const handleApplicationAction = async (action: "accept" | "interview" | "shortlist" | "reject") => {
    if (!viewOffer || !profileCandidate) return;
    setApplicationActionLoading(action);
    try {
      const res = await fetch(`/api/enterprise/offers/${viewOffer.id}/candidates/${profileCandidate.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        window.alert(data.error || (isEn ? "Unable to update application." : "Impossible de mettre à jour la candidature."));
        return;
      }
      await loadOfferCandidates(viewOffer.id);
      setProfileCandidate(null);
    } finally {
      setApplicationActionLoading(null);
    }
  };

  const openCandidateProfile = async (offerCandidate: OfferCandidate) => {
    setProfileLoadingId(offerCandidate.id);
    try {
      if (!matchingCacheRef.current) {
        const res = await fetch("/api/enterprise/matching");
        if (res.ok) {
          const data = (await res.json()) as { candidates?: MatchingCandidate[] };
          matchingCacheRef.current = Array.isArray(data.candidates) ? data.candidates : [];
        } else {
          matchingCacheRef.current = [];
        }
      }
      const found =
        matchingCacheRef.current.find((c) => c.id === offerCandidate.id) ??
        ({
          id: offerCandidate.id,
          fullName: offerCandidate.name,
          role: "",
          certified: false,
          availability: "—",
          topMatch: false,
          matchScore: offerCandidate.matchScore,
          avatarUrl: offerCandidate.avatarUrl,
          aiAnalysis: "",
          matchedSkills: [],
          offerTitle: viewOffer?.title ?? "—",
          experience: "—",
        } satisfies MatchingCandidate);
      setProfileCandidate(found);
    } finally {
      setProfileLoadingId(null);
    }
  };

  const updateOffer = async (offerId: string, patch: Partial<Omit<OfferCard, "id">>) => {
    setOffers((prev) => {
      return prev.map((o) => (o.id === offerId ? { ...o, ...patch } : o));
    });
    setViewOffer((prev) => {
      if (!prev || prev.id !== offerId) return prev;
      return { ...prev, ...patch };
    });

    const body: Record<string, unknown> = {};
    if (typeof patch.title === "string") body.title = patch.title;
    if (typeof patch.published === "boolean") body.published = patch.published;
    if (typeof patch.maxDate === "string") body.maxDate = patch.maxDate;
    if (Object.keys(body).length === 0) return;

    const res = await fetch(`/api/enterprise/offers/${offerId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!String(data.error || "").includes("enterprise_offers")) {
        window.alert(data.error || "Failed to update offer");
      }
    }
  };

  const deleteOffer = async (offerId: string) => {
    setOffers((prev) => {
      return prev.filter((o) => o.id !== offerId);
    });
    setViewOffer((prev) => (prev?.id === offerId ? null : prev));

    const res = await fetch(`/api/enterprise/offers/${offerId}`, { method: "DELETE" });
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!String(data.error || "").includes("enterprise_offers")) {
        window.alert(data.error || "Failed to delete offer");
      }
    }
  };

  const saveOffer = async (draft: EnterpriseOfferDraft) => {
    const safeDraft: EnterpriseOfferDraft = {
      ...draft,
      published: canPublish ? draft.published : false,
    };
    if (safeDraft.id) {
      const patch: Partial<Omit<OfferCard, "id">> = {
        sectorId: safeDraft.sectorId,
        title: safeDraft.title,
        salary: safeDraft.salary,
        startDate: safeDraft.startDate,
        educationLevel: safeDraft.educationLevel,
        experienceYears: safeDraft.experienceYears,
        location: safeDraft.location,
        workArrangement: safeDraft.workArrangement,
        description: safeDraft.description,
        roleDetails: safeDraft.roleDetails,
        interviewProcess: safeDraft.interviewProcess,
        hardSkills: safeDraft.hardSkills,
        softSkills: safeDraft.softSkills,
        qaEnabled: safeDraft.qaEnabled,
        qaItems: safeDraft.qaItems,
        published: safeDraft.published,
        maxDate: safeDraft.maxDate,
      };
      setOffers((prev) => {
        return prev.map((o) => (o.id === safeDraft.id ? { ...o, ...patch } : o));
      });
      setViewOffer((prev) => {
        if (!prev || prev.id !== safeDraft.id) return prev;
        return { ...prev, ...patch };
      });

      const res = await fetch(`/api/enterprise/offers/${safeDraft.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(safeDraft),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string; message?: string };
        const msg = data.message || data.error || "Failed to update offer";
        if (!msg.includes("enterprise_offers")) throw new Error(msg);
      }
      showBanner(isEn ? "Offer updated." : "Offre mise à jour.");
      return;
    }

    const res = await fetch("/api/enterprise/offers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(safeDraft),
    });
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string; message?: string };
      const msg = data.message || data.error || "Failed to save offer";
      throw new Error(msg);
    }
    const data = (await res.json()) as { offer?: OfferCard };
    if (data.offer) {
      setOffers((prev) => [data.offer as OfferCard, ...prev]);
    }
    showBanner(
      safeDraft.published
        ? isEn
          ? "Offer published."
          : "Offre publiée."
        : isEn
          ? "Offer saved as draft."
          : "Offre enregistrée en brouillon.",
    );
  };

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "—";
    return d.toLocaleDateString(isEn ? "en-GB" : "fr-FR");
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col" aria-labelledby="mes-offres-heading">
      <header className="flex w-full min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
        <h1
          id="mes-offres-heading"
          className={`${urbanist.className} text-xl font-bold leading-[134%] tracking-normal text-[#14415F] sm:text-2xl`}
        >
          {isEn ? "My job postings" : "Mes offres"}
        </h1>
        <button
          type="button"
          onClick={() => {
            setEditingOffer(null);
            setModalOpen(true);
          }}
          className={`${urbanist.className} inline-flex h-[48px] w-full shrink-0 items-center justify-center gap-2 rounded-full bg-[#14415F] px-4 py-[14px] text-sm font-medium leading-[134%] text-[#FCFCFC] transition hover:bg-[#0f3349] sm:h-[52px] sm:w-auto`}
        >
          <PlusIcon />
          {isEn ? "Add a new offer" : "Ajouter une nouvelle offre"}
        </button>
      </header>

      {banner ? (
        <p className={`${urbanist.className} mt-4 rounded-xl border border-[#BBF7D0] bg-[#ECFDF5] px-4 py-2 text-sm font-medium text-[#047857]`}>
          {banner}
        </p>
      ) : null}

      <EnterpriseOfferFormModal
        locale={localeModal}
        open={modalOpen || Boolean(editingOffer)}
        onClose={() => {
          setModalOpen(false);
          setEditingOffer(null);
        }}
        initialData={editingOffer}
        existingOffersCount={effectiveOffersCount}
        canPublish={canPublish}
        onSave={saveOffer}
      />

      <section className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative h-11 w-full sm:w-[280px]">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2">
            <SearchIcon />
          </span>
          <input
            type="text"
            placeholder={isEn ? "Search..." : "Rechercher..."}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className={`${urbanist.className} h-11 w-full rounded-xl border border-[#DEDEE0] bg-white pl-9 pr-3 text-sm font-normal leading-5 text-[#18181B] placeholder:text-[#71717A] focus:outline-none focus:ring-1 focus:ring-[#157AB4]/30`}
          />
        </div>

        <button
          type="button"
          className={`${urbanist.className} inline-flex h-9 min-h-9 max-h-9 w-fit items-center justify-center gap-2 rounded-[999px] border border-[#DEDEE0] bg-white px-[14px] text-sm font-medium leading-5 text-[#18181B]`}
        >
          <FilterIcon />
          {isEn ? "Filter" : "Filtrer"}
        </button>
      </section>

      {filteredOffers.length === 0 ? (
        <div className={`${urbanist.className} mt-6 rounded-2xl border border-[#F1F5F9] bg-white p-8 text-center text-base font-medium text-[#64748B]`}>
          {offers.length === 0
            ? isEn
              ? "No offers yet. Create a draft to prepare your posting."
              : "Aucune offre pour le moment. Créez un brouillon pour préparer votre annonce."
            : isEn
              ? "No results match your search. Clear the search to see all offers."
              : "Aucun résultat pour votre recherche. Effacez la recherche pour voir toutes les offres."}
        </div>
      ) : (
        <section className="mt-3 grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
          {filteredOffers.map((offer) => (
            <EnterpriseOfferGridCard
              key={offer.id}
              title={offer.title}
              candidatesCount={offer.candidatesCount}
              createdAtLabel={formatDate(offer.createdAt)}
              published={offer.published}
              isEn={isEn}
              applicantPreviewAvatarUrls={offer.applicantPreviewAvatarUrls}
              onView={() => {
                setViewOffer(offer);
                setViewTab("offer");
                setOfferCandidates([]);
                setCandidateQuery("");
                setHighMatchOnly(false);
                setCandidateStatusFilter("all");
              }}
              onViewCandidates={() => openOfferCandidates(offer)}
            />
          ))}
        </section>
      )}

      {viewOffer ? (
        <div className="fixed inset-0 z-50" role="presentation">
          <button type="button" aria-label={isEn ? "Close" : "Fermer"} className="absolute inset-0 bg-black/35 backdrop-blur-md" onClick={() => setViewOffer(null)} />
          <div className="relative z-10 flex h-full min-h-0 w-full justify-center overflow-y-auto px-4 py-6">
            <div className="w-full max-w-[1040px]">
              <div className="mb-3">
                <button
                  type="button"
                  onClick={() => setViewOffer(null)}
                  aria-label={isEn ? "Close" : "Fermer"}
                  className="inline-flex size-[52px] items-center justify-center rounded-full border-2 border-transparent bg-white [background:linear-gradient(#FFFFFF,#FFFFFF),linear-gradient(180deg,rgba(255,255,255,0.12)_0%,rgba(255,255,255,0)_100%)] [background-clip:padding-box,border-box]"
                >
                  <svg width="17" height="17" viewBox="0 0 17 17" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                    <path
                      d="M0.346568 16.1995C0.577023 16.4299 0.879568 16.5457 1.18211 16.5457C1.48466 16.5457 1.7872 16.4299 2.01766 16.1995L8.27302 9.94411L14.5284 16.1995C14.7588 16.4299 15.0614 16.5457 15.3639 16.5457C15.6665 16.5457 15.969 16.4299 16.1995 16.1995C16.6616 15.7374 16.6616 14.9905 16.1995 14.5284L9.94411 8.27302L16.1995 2.01766C16.6616 1.55557 16.6616 0.808659 16.1995 0.346568C15.7374 -0.115523 14.9905 -0.115523 14.5284 0.346568L8.27302 6.60193L2.01766 0.346568C1.55557 -0.115523 0.808659 -0.115523 0.346568 0.346568C-0.115523 0.808659 -0.115523 1.55557 0.346568 2.01766L6.60193 8.27302L0.346568 14.5284C-0.115523 14.9905 -0.115523 15.7374 0.346568 16.1995Z"
                      fill="#475569"
                    />
                  </svg>
                </button>
              </div>
              <section className="min-h-0 rounded-2xl bg-white p-4 sm:p-6">
                <h2 className={`${urbanist.className} text-lg font-bold leading-[160%] text-[#0F172A] sm:text-[20px]`}>{isEn ? "Offer #" : "Offre n°"}{offers.findIndex((o) => o.id === viewOffer.id) + 1}</h2>
                <div className="mt-4 inline-flex max-w-full flex-wrap items-center gap-[2.6px] rounded-[36.4px] bg-[#F8FAFC] p-[5.2px] sm:h-[52px]">
                  <button
                    type="button"
                    onClick={() => setViewTab("offer")}
                    className={`${urbanist.className} h-[42px] rounded-[41.6px] px-3 text-center text-sm font-medium leading-[143%] sm:px-4 sm:text-[18.2px] ${
                      viewTab === "offer" ? "bg-white text-[#0F172A]" : "text-[#64748B]"
                    }`}
                  >
                    {isEn ? "Offer" : "Offre"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewTab("candidates")}
                    className={`${urbanist.className} relative h-[42px] rounded-[41.6px] px-3 text-sm font-medium leading-[143%] sm:px-4 sm:text-[18.2px] ${
                      viewTab === "candidates" ? "bg-white text-[#0F172A]" : "text-[#64748B]"
                    }`}
                  >
                    {isEn ? "Applicants" : "Candidatures"}
                    {viewOffer.candidatesCount > 0 ? (
                      <span className="ml-1.5 inline-flex min-w-[20px] items-center justify-center rounded-full bg-[#157AB4] px-1.5 text-xs font-semibold text-white">
                        {viewOffer.candidatesCount}
                      </span>
                    ) : null}
                  </button>
                </div>
              </section>

              {viewTab === "offer" ? (
                <section className="mt-6 rounded-2xl bg-white p-6">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`${urbanist.className} inline-flex h-[44px] items-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-[18px] py-2 text-base font-medium text-[#0F172A]`}>
                    {isEn ? "Publish offer" : "Publier l’offre"}
                    <button
                      type="button"
                      disabled={!canPublish && !viewOffer.published}
                      onClick={() => {
                        if (!canPublish && !viewOffer.published) return;
                        if (!canPublish && viewOffer.published) {
                          void updateOffer(viewOffer.id, { published: false });
                          return;
                        }
                        void updateOffer(viewOffer.id, { published: !viewOffer.published });
                      }}
                      className={`inline-flex h-[17.33px] w-[26.67px] items-center rounded-full px-[2px] py-[2px] ${
                        !canPublish && !viewOffer.published ? "cursor-not-allowed opacity-60" : ""
                      }`}
                      style={{ background: viewOffer.published ? "#157AB4" : "#CBD5E1" }}
                      aria-label={isEn ? "Toggle publish" : "Basculer publication"}
                      title={
                        !canPublish
                          ? isEn
                            ? "Publishing unlocks after contract validation"
                            : "Publication débloquée après validation du contrat"
                          : undefined
                      }
                    >
                      <span className={`block size-[13.33px] rounded-full bg-white ${viewOffer.published ? "ml-auto" : ""}`} />
                    </button>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingOffer(viewOffer);
                      setViewOffer(null);
                    }}
                    className={`${urbanist.className} inline-flex h-11 items-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-[18px] text-base font-medium text-[#64748B]`}
                  >
                    <EditIcon />
                    {isEn ? "Edit offer" : "Modifier l’offre"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const ok = window.confirm(isEn ? "Delete this offer?" : "Supprimer cette offre ?");
                      if (!ok) return;
                      void deleteOffer(viewOffer.id);
                    }}
                    className={`${urbanist.className} inline-flex h-11 items-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-[18px] text-base font-medium text-[#64748B]`}
                  >
                    <DeleteIcon />
                    {isEn ? "Delete offer" : "Supprimer l’offre"}
                  </button>
                  <label className={`${urbanist.className} inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-[#E2E8F0] px-[18px] text-base font-medium text-[#64748B]`}>
                    {isEn ? "Offer max date" : "Date maximum de l’offre"}
                    <input
                      type="date"
                      value={viewOffer.maxDate ?? ""}
                      onChange={(e) => void updateOffer(viewOffer.id, { maxDate: e.target.value })}
                      className="w-[130px] border-0 bg-transparent text-sm text-[#64748B] focus:outline-none"
                    />
                  </label>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[1fr_331px]">
                  <div className="space-y-4">
                    <article className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                      <span className={`${urbanist.className} inline-flex h-[27px] items-center rounded-full bg-[#D1FAE5] px-2 py-1 text-xs font-medium leading-[160%] text-[#047857]`}>
                        {isEn ? "Actively hiring" : "Recrute activement"}
                      </span>
                      <h3 className={`${urbanist.className} mt-3 text-2xl font-bold leading-[160%] text-[#0F172A]`}>{viewOffer.title}</h3>
                      <p className={`${urbanist.className} mt-2 text-sm font-medium leading-[160%] text-[#64748B]`}>
                        {isEn ? "Posted on" : "Posté le"} {formatDate(viewOffer.createdAt)}
                      </p>
                      <p className={`${urbanist.className} mt-1 text-sm font-medium leading-[160%] text-[#64748B]`}>
                        {viewOffer.salary || "—"}
                      </p>
                    </article>
                    <article className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                      <h4 className={`${urbanist.className} text-xl font-bold leading-[160%] text-[#0F172A]`}>{isEn ? "Job overview" : "Aperçu du poste"}</h4>
                      <p className={`${urbanist.className} mt-2 text-base font-normal leading-[150%] text-[#475569]`}>
                        {viewOffer.description || (isEn ? "No description yet." : "Aucune description pour le moment.")}
                      </p>
                    </article>
                    <article className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                      <h4 className={`${urbanist.className} text-xl font-bold leading-[160%] text-[#0F172A]`}>{isEn ? "Role details" : "Le poste"}</h4>
                      <p className={`${urbanist.className} mt-2 text-base font-normal leading-[150%] text-[#475569]`}>
                        {viewOffer.roleDetails || (isEn ? "No role details yet." : "Aucun detail pour le moment.")}
                      </p>
                    </article>
                    <article className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                      <h4 className={`${urbanist.className} text-xl font-bold leading-[160%] text-[#0F172A]`}>
                        {isEn ? "Interview process" : "Déroulement des entretiens"}
                      </h4>
                      <p className={`${urbanist.className} mt-2 text-base font-normal leading-[150%] text-[#475569]`}>
                        {viewOffer.interviewProcess || (isEn ? "No interview process yet." : "Aucun déroulement pour le moment.")}
                      </p>
                    </article>
                    <article className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                      <h4 className={`${urbanist.className} text-xl font-bold leading-[160%] text-[#0F172A]`}>Q & R</h4>
                      {viewOffer.qaEnabled && viewOffer.qaItems.length > 0 ? (
                        <div className="mt-2 space-y-2">
                          {viewOffer.qaItems.map((qa, idx) => (
                            <p key={`${qa.question}-${idx}`} className={`${urbanist.className} text-sm text-[#475569]`}>
                              {qa.question || "—"} {qa.answer ? `- ${qa.answer}` : ""}
                            </p>
                          ))}
                        </div>
                      ) : null}
                    </article>
                  </div>
                  <aside className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
                    <h4 className={`${urbanist.className} text-xl font-bold leading-[160%] text-[#0F172A]`}>Softskills</h4>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {(viewOffer.softSkills.length > 0 ? viewOffer.softSkills : ["—"]).map((s) => (
                        <span key={s} className={`${urbanist.className} rounded-md border border-[#E2E8F0] bg-[#E2E8F0] px-2 py-1 text-xs text-[#475569]`}>{s}</span>
                      ))}
                    </div>
                    <h4 className={`${urbanist.className} mt-6 text-xl font-bold leading-[160%] text-[#0F172A]`}>Hardskills</h4>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {(viewOffer.hardSkills.length > 0 ? viewOffer.hardSkills : ["—"]).map((s) => (
                        <span key={s} className={`${urbanist.className} rounded-md border border-[#E2E8F0] bg-[#E2E8F0] px-2 py-1 text-xs text-[#475569]`}>{s}</span>
                      ))}
                    </div>
                  </aside>
                </div>
                </section>
              ) : viewTab === "candidates" ? (
                <section className="mt-6 rounded-2xl bg-white p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="relative h-11 w-full max-w-[280px]">
                      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2">
                        <SearchIcon />
                      </span>
                      <input
                        type="text"
                        placeholder={isEn ? "Search..." : "Rechercher..."}
                        value={candidateQuery}
                        onChange={(e) => setCandidateQuery(e.target.value)}
                        className={`${urbanist.className} h-11 w-full rounded-xl border border-[#DEDEE0] bg-white pl-9 pr-3 text-sm font-normal leading-5 text-[#18181B] placeholder:text-[#71717A] focus:outline-none focus:ring-1 focus:ring-[#157AB4]/30`}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setHighMatchOnly((v) => !v)}
                      className={`${urbanist.className} inline-flex h-9 min-h-9 max-h-9 items-center justify-center gap-2 rounded-[999px] border border-[#DEDEE0] bg-white px-[14px] text-sm font-medium leading-5 ${highMatchOnly ? "text-[#14415F]" : "text-[#18181B]"}`}
                    >
                      <FilterIcon />
                      {isEn ? "High match (60%+)" : "Fort match (60%+)"}
                    </button>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setCandidateStatusFilter("all")}
                      className={`${urbanist.className} inline-flex h-8 items-center rounded-full px-3 text-xs font-medium ${
                        candidateStatusFilter === "all" ? "bg-[#14415F] text-white" : "bg-[#F1F5F9] text-[#64748B]"
                      }`}
                    >
                      {isEn ? "All" : "Tous"} ({offerCandidates.length})
                    </button>
                    {APPLICATION_STATUS_OPTIONS.map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setCandidateStatusFilter(status)}
                        className={`${urbanist.className} inline-flex h-8 items-center rounded-full px-3 text-xs font-medium ${
                          candidateStatusFilter === status
                            ? applicationStatusBadgeClass(status)
                            : "bg-[#F1F5F9] text-[#64748B]"
                        }`}
                      >
                        {applicationStatusLabel(status, isEn)} ({statusCounts[status]})
                      </button>
                    ))}
                  </div>

                  <p className={`${urbanist.className} mt-4 text-[18px] font-bold leading-[160%] text-[#0F172A]`}>
                    {filteredCandidates.length}{" "}
                    {isEn
                      ? `candidate${filteredCandidates.length === 1 ? "" : "s"} for this offer`
                      : `candidat${filteredCandidates.length === 1 ? "" : "s"} pour cette offre`}
                  </p>
                  {candidatesLoading ? (
                    <p className={`${urbanist.className} mt-4 text-sm text-[#64748B]`}>{isEn ? "Loading..." : "Chargement..."}</p>
                  ) : filteredCandidates.length === 0 ? (
                    <p className={`${urbanist.className} mt-4 text-sm text-[#64748B]`}>
                      {offerCandidates.length > 0
                        ? isEn
                          ? "No candidates match your filters."
                          : "Aucun candidat ne correspond à vos filtres."
                        : isEn
                          ? "No applications yet."
                          : "Aucune candidature pour le moment."}
                    </p>
                  ) : (
                    <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
                      {filteredCandidates.map((candidate) => {
                        const status = normalizeApplicationStatus(candidate.status);
                        return (
                          <article key={candidate.id} className="flex w-full flex-col rounded-2xl border border-[#F1F5F9] bg-white p-1">
                            <img
                              src={safeImageSrc(
                                candidate.avatarUrl,
                                `https://api.dicebear.com/9.x/personas/svg?seed=${encodeURIComponent(candidate.id)}`,
                              )}
                              alt={candidate.name}
                              className="h-[200px] w-full rounded-[20px] object-cover"
                            />
                            <div className="flex flex-1 flex-col px-2 pb-2 pt-2">
                              <div className="flex items-start justify-between gap-2">
                                <p className={`${urbanist.className} truncate text-base font-semibold leading-[160%] text-[#0F172A]`}>
                                  {candidate.name}
                                </p>
                                <div className="inline-flex shrink-0 items-center gap-1">
                                  <MatchScoreRing
                                    score={candidate.matchScore}
                                    size={31}
                                    progressColor="#236EA0"
                                    trackColor="#E2E8F0"
                                    strokeWidth={2}
                                    textClassName="text-[11px]"
                                  />
                                </div>
                              </div>
                              <span
                                className={`${urbanist.className} mt-2 inline-flex w-fit items-center rounded-full px-2 py-0.5 text-xs font-medium ${applicationStatusBadgeClass(status)}`}
                              >
                                {applicationStatusLabel(status, isEn)}
                              </span>
                              <label className={`${urbanist.className} mt-2 text-xs font-medium text-[#64748B]`}>
                                {isEn ? "Status" : "Statut"}
                                <select
                                  value={status}
                                  disabled={statusUpdatingId === candidate.id}
                                  onChange={(e) =>
                                    void updateCandidateStatus(
                                      candidate.id,
                                      normalizeApplicationStatus(e.target.value),
                                    )
                                  }
                                  className={`${urbanist.className} mt-1 h-9 w-full rounded-lg border border-[#E2E8F0] bg-white px-2 text-sm font-medium text-[#0F172A] focus:outline-none focus:ring-1 focus:ring-[#157AB4]/30 disabled:opacity-60`}
                                >
                                  {APPLICATION_STATUS_OPTIONS.map((option) => (
                                    <option key={option} value={option}>
                                      {applicationStatusLabel(option, isEn)}
                                    </option>
                                  ))}
                                </select>
                              </label>
                              <button
                                type="button"
                                onClick={() => void openCandidateProfile(candidate)}
                                disabled={profileLoadingId === candidate.id}
                                className={`${urbanist.className} mt-2 inline-flex h-9 min-h-9 max-h-9 w-full items-center justify-center gap-2 rounded-[999px] border border-[#DEDEE0] px-[14px] py-2 text-sm font-medium leading-5 text-[#18181B] transition hover:bg-[#F8FAFC] disabled:opacity-60`}
                              >
                                {isEn ? "View profile" : "Voir le profil"}
                                <ArrowRightIcon />
                              </button>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </section>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
      {profileCandidate ? (
        <MatchingCandidateProfileModal
          candidate={profileCandidate}
          onClose={() => setProfileCandidate(null)}
          isEn={isEn}
          zIndexClass="z-[60]"
          onAccept={() => void handleApplicationAction("accept")}
          onInterview={() => void handleApplicationAction("interview")}
          onShortlist={() => void handleApplicationAction("shortlist")}
          onReject={() => void handleApplicationAction("reject")}
          applicationActionLoading={applicationActionLoading}
        />
      ) : null}
    </div>
  );
}
