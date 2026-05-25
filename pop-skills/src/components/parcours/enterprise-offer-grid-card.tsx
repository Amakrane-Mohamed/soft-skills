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
  showViewButton?: boolean;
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
    <span className="size-7 shrink-0 rounded-[777px] border border-white bg-gradient-to-br from-[#F9A8D4] to-[#BE185D]" />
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
  showViewButton = true,
}: EnterpriseOfferGridCardProps) {
  const previewSlots = [0, 1, 2].map((i) => applicantPreviewAvatarUrls[i]?.trim() ?? "");

  return (
    <article className="flex h-[223px] w-full min-w-0 flex-col gap-3 rounded-2xl border border-[#F1F5F9] bg-white p-4">
      <span
        className={`${urbanist.className} inline-flex h-[27px] w-fit items-center rounded-full border border-[#157AB4] bg-[#E3F0FB] px-2 py-1 text-xs font-medium leading-[160%] text-[#157AB4]`}
      >
        {published ? (isEn ? "Online" : "En ligne") : isEn ? "Draft" : "Brouillon"}
      </span>

      <h3 className={`${urbanist.className} text-base font-bold leading-[160%] text-[#0F172A]`}>{title}</h3>

      {candidatesCount > 0 ? (
        <div className="flex items-center gap-2">
          <div className="flex -space-x-2">
            {previewSlots.map((url, idx) =>
              url.length > 0 ? (
                <img
                  key={idx}
                  src={url}
                  alt=""
                  className="size-7 shrink-0 rounded-[777px] border border-white object-cover"
                />
              ) : (
                <AvatarPlaceholder key={idx} />
              ),
            )}
          </div>
          <span className={`${urbanist.className} text-base font-medium leading-[160%] text-[#64748B]`}>
            + {candidatesCount} {isEn ? "applications" : "candidatures"}
          </span>
        </div>
      ) : null}

      <p className={`${urbanist.className} text-base font-medium leading-[160%] text-[#64748B]`}>
        {isEn ? "publication date:" : "date de publication :"} {createdAtLabel}
      </p>

      {showViewButton && onView ? (
        <button
          type="button"
          onClick={onView}
          className={`${urbanist.className} mt-auto inline-flex h-9 min-h-9 max-h-9 w-full items-center justify-center gap-2 rounded-full border border-[#DEDEE0] px-[14px] py-2 text-sm font-medium leading-5 text-[#18181B]`}
        >
          {isEn ? "View" : "Voir"}
          <ArrowRightIcon />
        </button>
      ) : null}
    </article>
  );
}
