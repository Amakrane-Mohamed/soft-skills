"use client";

import { Urbanist } from "next/font/google";

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["500", "700"],
  display: "swap",
});

export type EnterpriseOfferGridCardProps = {
  title: string;
  candidatesCount: number;
  createdAtLabel: string;
  published: boolean;
  isEn: boolean;
  /** Up to three applicant preview faces (from API); empty slots use placeholders when there are applicants. */
  applicantPreviewAvatarUrls?: string[];
  onView?: () => void;
  onViewCandidates?: () => void;
  showViewButton?: boolean;
  /** Hide applicant count row (e.g. student public company page). */
  showApplicationStats?: boolean;
  /** Card background — secondary matches Figma Offres récentes (#F8FAFC). */
  surface?: "white" | "secondary";
};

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

function AvatarPlaceholder() {
  return (
    <span className="size-7 shrink-0 rounded-full border-2 border-white bg-gradient-to-br from-[#F9A8D4] to-[#BE185D]" />
  );
}

export function EnterpriseOfferGridCard({
  title,
  candidatesCount,
  createdAtLabel,
  published,
  isEn,
  applicantPreviewAvatarUrls = [],
  onView,
  onViewCandidates,
  showViewButton = true,
  showApplicationStats = true,
  surface = "secondary",
}: EnterpriseOfferGridCardProps) {
  const previewSlots = [0, 1, 2].map((i) => applicantPreviewAvatarUrls[i]?.trim() ?? "");
  const hasApplicants = candidatesCount > 0;
  const surfaceClass = surface === "white" ? "bg-white" : "bg-[#F8FAFC]";

  return (
    <article className={`flex h-full min-h-[172px] w-full min-w-0 flex-col gap-3 rounded-2xl p-4 ${surfaceClass}`}>
      <span
        className={`${urbanist.className} inline-flex h-[27px] w-fit items-center rounded-full border border-[#157AB4] px-2.5 py-1 text-xs font-medium leading-[160%] text-[#157AB4]`}
      >
        {published ? (isEn ? "Online" : "En ligne") : isEn ? "Draft" : "Brouillon"}
      </span>

      <h3 className={`${urbanist.className} line-clamp-2 text-base font-bold capitalize leading-[160%] text-[#0F172A]`}>
        {title}
      </h3>

      {showApplicationStats ? (
      <div className="flex min-h-7 items-center gap-2">
        <div className="flex items-center -space-x-2">
          {hasApplicants
            ? previewSlots.map((url, idx) =>
                url.length > 0 ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={idx}
                    src={url}
                    alt=""
                    className="size-7 shrink-0 rounded-full border-2 border-white object-cover"
                  />
                ) : (
                  <AvatarPlaceholder key={idx} />
                ),
              )
            : null}
          {candidatesCount > 3 ? (
            <span
              className={`${urbanist.className} flex size-7 shrink-0 items-center justify-center rounded-full border-2 border-white bg-[#E2E8F0] text-[10px] font-medium text-[#64748B]`}
            >
              +{candidatesCount - 3}
            </span>
          ) : null}
        </div>
        <span className={`${urbanist.className} text-sm font-medium leading-[160%] text-[#64748B]`}>
          +{candidatesCount} {isEn ? "applications" : "candidatures"}
        </span>
      </div>
      ) : null}

      <p className={`${urbanist.className} text-sm font-medium leading-[160%] text-[#64748B]`}>
        {isEn ? "publication date:" : "date de publication :"} {createdAtLabel}
      </p>

      {showViewButton && (onView || onViewCandidates) ? (
        <div className="mt-auto flex flex-col gap-2">
          {onViewCandidates && candidatesCount > 0 ? (
            <button
              type="button"
              onClick={onViewCandidates}
              className={`${urbanist.className} inline-flex h-9 min-h-9 max-h-9 w-full items-center justify-center gap-2 rounded-full border border-[#157AB4] bg-[#E5F3FF] px-[14px] py-2 text-sm font-medium leading-5 text-[#14415F] transition hover:bg-[#D6EBFF]`}
            >
              {isEn ? `Applications (${candidatesCount})` : `Candidatures (${candidatesCount})`}
              <ArrowRightIcon />
            </button>
          ) : null}
          {onView ? (
            <button
              type="button"
              onClick={onView}
              className={`${urbanist.className} inline-flex h-9 min-h-9 max-h-9 w-full items-center justify-center gap-2 rounded-full border border-[#DEDEE0] bg-white px-[14px] py-2 text-sm font-medium leading-5 text-[#18181B]`}
            >
              {isEn ? "View" : "Voir"}
              <ArrowRightIcon />
            </button>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}
