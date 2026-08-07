"use client";

import { useId } from "react";
import type { ReactNode } from "react";
import { Urbanist } from "next/font/google";
import type { StudentProfileValidationStatus } from "@/lib/student/student-profile-validation";

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
});

const copy = {
  fr: {
    title: "Votre parcours d'activation",
    /** Matches design: full caps */
    stepPill: (n: number, total: number) => `ÉTAPE ${n} SUR ${total}`,
    row1Title: "Questionnaire IA",
    row1Body: "Test adaptatif de soft skills complété lors de votre inscription.",
    row1BodyPending: "Passez le test adaptatif de soft skills pour enrichir votre profil.",
    row2Title: "Validation PopSkills",
    row2BodyPending: "Notre équipe analyse vos réponses et valide votre profil sous 24-48h.",
    row2BodyLocked: "Cette étape démarre une fois le questionnaire IA terminé.",
    row2BodyRejected: "Votre dossier nécessite une mise à jour. Corrigez les points indiqués puis renvoyez votre profil.",
    row3Title: "Matching Emploi",
    row3BodyLocked: "Accessible après la validation PopSkills de votre profil.",
    done: "Terminé",
    inProgress: "En cours",
    rejected: "Refusé",
  },
  en: {
    title: "Your activation journey",
    stepPill: (n: number, total: number) => `STEP ${n} OF ${total}`,
    row1Title: "AI questionnaire",
    row1Body: "Adaptive soft-skills test completed when you signed up.",
    row1BodyPending: "Complete the adaptive soft-skills test to enrich your profile.",
    row2Title: "PopSkills validation",
    row2BodyPending: "Our team reviews your answers and validates your profile within 24–48h.",
    row2BodyLocked: "This step starts after the AI questionnaire is finished.",
    row2BodyRejected: "Your file needs changes. Update the requested items, then resubmit your profile.",
    row3Title: "Job matching",
    row3BodyLocked: "Unlocks after PopSkills validates your profile.",
    done: "Done",
    inProgress: "In progress",
    rejected: "Rejected",
  },
} as const;

function IconBrain() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path
        d="M10 4.16667C10.001 3.83336 9.93532 3.50322 9.80685 3.19567C9.67837 2.88811 9.4897 2.60936 9.25191 2.37579C9.01413 2.14222 8.73204 1.95856 8.42224 1.83561C8.11243 1.71266 7.78117 1.6529 7.44793 1.65984C7.1147 1.66679 6.78621 1.7403 6.4818 1.87606C6.17739 2.01181 5.9032 2.20707 5.67536 2.45034C5.44751 2.69361 5.27061 2.97999 5.15506 3.29263C5.03952 3.60527 4.98765 3.93786 5.00252 4.27083C4.51269 4.39678 4.05794 4.63254 3.67271 4.96026C3.28749 5.28798 2.98189 5.69906 2.77906 6.16237C2.57623 6.62569 2.48149 7.12908 2.50201 7.63443C2.52254 8.13978 2.65779 8.63383 2.89752 9.07917C2.476 9.42161 2.14454 9.86186 1.93197 10.3616C1.7194 10.8614 1.63215 11.4055 1.67782 11.9467C1.7235 12.4878 1.9007 13.0096 2.19403 13.4667C2.48735 13.9237 2.88791 14.3022 3.36085 14.5692C3.30245 15.021 3.3373 15.4801 3.46326 15.9179C3.58922 16.3558 3.8036 16.7632 4.09318 17.115C4.38275 17.4667 4.74136 17.7554 5.14687 17.9631C5.55238 18.1709 5.99617 18.2933 6.45083 18.3228C6.9055 18.3523 7.36139 18.2883 7.79034 18.1347C8.2193 17.9811 8.61221 17.7412 8.94482 17.4298C9.27743 17.1184 9.54267 16.7421 9.72416 16.3242C9.90565 15.9063 9.99953 15.4556 10 15V4.16667Z"
        stroke="#047857"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 4.16667C9.99903 3.83336 10.0647 3.50322 10.1932 3.19567C10.3217 2.88811 10.5103 2.60936 10.7481 2.37579C10.9859 2.14222 11.268 1.95856 11.5778 1.83561C11.8876 1.71266 12.2189 1.6529 12.5521 1.65984C12.8853 1.66679 13.2138 1.7403 13.5182 1.87606C13.8226 2.01181 14.0968 2.20707 14.3247 2.45034C14.5525 2.69361 14.7294 2.97999 14.845 3.29263C14.9605 3.60527 15.0124 3.93786 14.9975 4.27083C15.4873 4.39678 15.9421 4.63254 16.3273 4.96026C16.7125 5.28798 17.0181 5.69906 17.221 6.16237C17.4238 6.62569 17.5185 7.12908 17.498 7.63443C17.4775 8.13978 17.3422 8.63383 17.1025 9.07917C17.524 9.42161 17.8555 9.86186 18.0681 10.3616C18.2806 10.8614 18.3679 11.4055 18.3222 11.9467C18.2765 12.4878 18.0993 13.0096 17.806 13.4667C17.5127 13.9237 17.1121 14.3022 16.6392 14.5692C16.6976 15.021 16.6627 15.4801 16.5368 15.9179C16.4108 16.3558 16.1964 16.7632 15.9069 17.115C15.6173 17.4667 15.2587 17.7554 14.8532 17.9631C14.4477 18.1709 14.0039 18.2933 13.5492 18.3228C13.0945 18.3523 12.6386 18.2883 12.2097 18.1347C11.7807 17.9811 11.3878 17.7412 11.0552 17.4298C10.7226 17.1184 10.4574 16.7421 10.2759 16.3242C10.0944 15.9063 10.0005 15.4556 10 15V4.16667Z"
        stroke="#047857"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.5 10.8333C11.8004 10.5872 11.1894 10.1392 10.7444 9.54584C10.2994 8.95251 10.0404 8.24056 10 7.5C9.95962 8.24056 9.70056 8.95251 9.25556 9.54584C8.81057 10.1392 8.19963 10.5872 7.5 10.8333"
        stroke="#047857"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.666 5.41671C14.8677 5.06719 14.9818 4.67406 14.9985 4.27087"
        stroke="#047857"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.00244 4.27087C5.01892 4.67399 5.13272 5.06712 5.33411 5.41671"
        stroke="#047857"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2.89746 9.08C3.04991 8.95584 3.21305 8.84541 3.38496 8.75"
        stroke="#047857"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.6152 8.75C16.7871 8.84541 16.9503 8.95584 17.1027 9.08"
        stroke="#047857"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.00001 14.9999C4.4257 15.0002 3.86106 14.8521 3.36084 14.5699"
        stroke="#047857"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.6392 14.5699C16.1389 14.8521 15.5743 15.0002 15 14.9999"
        stroke="#047857"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconCheckCircleBlue() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path
        d="M9.99984 18.3334C14.6022 18.3334 18.3332 14.6025 18.3332 10.0001C18.3332 5.39771 14.6022 1.66675 9.99984 1.66675C5.39746 1.66675 1.6665 5.39771 1.6665 10.0001C1.6665 14.6025 5.39746 18.3334 9.99984 18.3334Z"
        stroke="#2399D4"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.5 9.99992L9.16667 11.6666L12.5 8.33325"
        stroke="#2399D4"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconClockWarning() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M8.4375 5C8.4375 6.89848 6.89848 8.4375 5 8.4375C3.10152 8.4375 1.5625 6.89848 1.5625 5C1.5625 3.10152 3.10152 1.5625 5 1.5625C6.89848 1.5625 8.4375 3.10152 8.4375 5ZM9.375 5C9.375 7.41624 7.41624 9.375 5 9.375C2.58375 9.375 0.625 7.41624 0.625 5C0.625 2.58375 2.58375 0.625 5 0.625C7.41624 0.625 9.375 2.58375 9.375 5ZM5.46875 2.8125C5.46875 2.55362 5.25888 2.34375 5 2.34375C4.74112 2.34375 4.53125 2.55362 4.53125 2.8125V5C4.53125 5.14754 4.60072 5.28647 4.71875 5.375L5.96875 6.3125C6.17586 6.46783 6.46967 6.42586 6.625 6.21875C6.78033 6.01164 6.73836 5.71783 6.53125 5.5625L5.46875 4.76562V2.8125Z"
        fill="#DC952A"
      />
    </svg>
  );
}

function IconCheckSmall({ clipId }: { clipId: string }) {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <g clipPath={`url(#${clipId})`}>
        <path
          d="M5.00016 9.16671C7.30135 9.16671 9.16683 7.30123 9.16683 5.00004C9.16683 2.69885 7.30135 0.833374 5.00016 0.833374C2.69898 0.833374 0.833496 2.69885 0.833496 5.00004C0.833496 7.30123 2.69898 9.16671 5.00016 9.16671Z"
          stroke="#047857"
          strokeWidth="0.833333"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M3.75 4.99996L4.58333 5.83329L6.25 4.16663" stroke="#047857" strokeWidth="0.833333" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <defs>
        <clipPath id={clipId}>
          <rect width="10" height="10" fill="white" />
        </clipPath>
      </defs>
    </svg>
  );
}

function IconBolt() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path
        d="M3.33325 11.6667C3.17555 11.6673 3.02094 11.623 2.88737 11.5392C2.75381 11.4554 2.64677 11.3354 2.5787 11.1931C2.51063 11.0509 2.48432 10.8922 2.50283 10.7356C2.52133 10.579 2.5839 10.4309 2.68325 10.3084L10.9332 1.80839C10.9951 1.73696 11.0795 1.68868 11.1724 1.6715C11.2653 1.65431 11.3613 1.66923 11.4447 1.71381C11.528 1.75838 11.5937 1.82997 11.631 1.91681C11.6683 2.00365 11.675 2.10059 11.6499 2.19172L10.0499 7.20839C10.0027 7.33466 9.98689 7.47049 10.0037 7.60423C10.0206 7.73797 10.0696 7.86562 10.1467 7.97624C10.2237 8.08686 10.3264 8.17715 10.446 8.23935C10.5656 8.30156 10.6984 8.33383 10.8332 8.33339H16.6666C16.8243 8.33285 16.9789 8.37707 17.1124 8.46091C17.246 8.54474 17.3531 8.66476 17.4211 8.80701C17.4892 8.94926 17.5155 9.1079 17.497 9.26451C17.4785 9.42111 17.4159 9.56926 17.3166 9.69172L9.06658 18.1917C9.00469 18.2632 8.92036 18.3114 8.82743 18.3286C8.73449 18.3458 8.63848 18.3309 8.55514 18.2863C8.4718 18.2417 8.40609 18.1701 8.3688 18.0833C8.33151 17.9965 8.32485 17.8995 8.34991 17.8084L9.94991 12.7917C9.99709 12.6655 10.0129 12.5296 9.99609 12.3959C9.97924 12.2621 9.9302 12.1345 9.85317 12.0239C9.77614 11.9132 9.67343 11.823 9.55385 11.7608C9.43426 11.6985 9.30137 11.6663 9.16658 11.6667H3.33325Z"
        stroke="#7C3AED"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

type RowVariant = "done" | "current" | "upcoming";

function JourneyRow({
  variant,
  currentBorder = "warning",
  iconWrapClass,
  icon,
  title,
  body,
  badge,
}: {
  variant: RowVariant;
  currentBorder?: "warning" | "destructive";
  iconWrapClass: string;
  icon: ReactNode;
  title: string;
  body: string;
  badge: ReactNode | null;
}) {
  const isCurrent = variant === "current";
  const isUpcoming = variant === "upcoming";
  const borderClass =
    isCurrent && currentBorder === "destructive"
      ? "border border-[#F87171] shadow-[0px_0px_0px_1px_#E5F3FF99,0px_2px_8px_0px_#14415E0A]"
      : isCurrent
        ? "border border-[#F5A524] shadow-[0px_0px_0px_1px_#E5F3FF99,0px_2px_8px_0px_#14415E0A]"
        : "shadow-[0px_0px_0px_1px_#E5F3FF99,0px_2px_8px_0px_#14415E0A]";

  return (
    <div
      className={`flex min-h-[72px] w-full max-w-[716px] items-center justify-between gap-4 rounded-2xl bg-white p-4 ${borderClass} ${
        isUpcoming ? "opacity-50" : ""
      }`}
    >
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <span className={`inline-flex size-10 shrink-0 items-center justify-center rounded-lg ${iconWrapClass}`}>{icon}</span>
        <div className="min-w-0 text-left">
          <p className={`${urbanist.className} text-sm font-semibold leading-5 text-[#0F172A]`}>{title}</p>
          <p className={`${urbanist.className} mt-0.5 text-xs leading-[134%] text-[#64748B]`}>{body}</p>
        </div>
      </div>
      {badge}
    </div>
  );
}

export type StudentActivationJourneyCardProps = {
  locale: "fr" | "en";
  questionnaireComplete: boolean;
  validationStatus: Extract<StudentProfileValidationStatus, "pending_validation" | "rejected">;
};

export function StudentActivationJourneyCard({
  locale,
  questionnaireComplete,
  validationStatus,
}: StudentActivationJourneyCardProps) {
  const clipId = useId().replace(/:/g, "");
  const t = copy[locale];
  const currentStep: 1 | 2 | 3 = questionnaireComplete ? 2 : 1;

  const row1Variant: RowVariant = questionnaireComplete ? "done" : "current";
  const row2Variant: RowVariant = questionnaireComplete ? "current" : "upcoming";
  const row3Variant: RowVariant = "upcoming";
  const row2IsRejected = validationStatus === "rejected" && questionnaireComplete;

  const doneBadge = (
    <span className="inline-flex h-[19px] shrink-0 items-center gap-1 rounded-[888px] bg-[#ECFDF5] px-2 text-[10px] font-bold leading-[15px] text-[#047857]">
      <IconCheckSmall clipId={clipId} />
      {t.done}
    </span>
  );

  const inProgressBadge = (
    <span className="inline-flex h-[19px] shrink-0 items-center gap-1 rounded-[888px] bg-[#F5A52426] py-0.5 pl-2 pr-0.5">
      <span className="inline-flex shrink-0" aria-hidden>
        <IconClockWarning />
      </span>
      <span className="rounded-[888px] bg-[#DC952A] px-2 py-0.5 text-[10px] font-bold leading-[15px] text-white">{t.inProgress}</span>
    </span>
  );

  const rejectedBadge = (
    <span className="inline-flex h-[19px] shrink-0 items-center gap-1 rounded-[888px] bg-[#FEE2E2] px-2 text-[10px] font-bold leading-[15px] text-[#B91C1C]">
      {t.rejected}
    </span>
  );

  return (
    <section
      className={`${urbanist.className} mx-auto flex w-full max-w-[796px] flex-col gap-6 rounded-3xl bg-white p-5 shadow-[0px_0px_1px_0px_rgba(15,23,42,0.12),0px_1px_2px_0px_rgba(15,23,42,0.12),0px_2px_4px_0px_rgba(15,23,42,0.08)] sm:gap-[34px] sm:p-10`}
      aria-labelledby="activation-journey-title"
    >
      {/* Title stacked above step pill (matches design, not side‑by‑side) */}
      <div className="flex flex-col items-start gap-3">
        <h2 id="activation-journey-title" className="text-2xl font-bold leading-[134%] text-[#0F172A]">
          {t.title}
        </h2>
        <span className="inline-flex h-[21px] w-fit items-center rounded-[888px] bg-[#FF30B414] px-3 text-[10px] font-bold leading-[15px] tracking-[0.06em] text-[#FF30B4]">
          {t.stepPill(currentStep, 3)}
        </span>
      </div>

      <div className="flex flex-col gap-3">
        <JourneyRow
          variant={row1Variant}
          iconWrapClass="bg-[#ECFDF5]"
          icon={<IconBrain />}
          title={t.row1Title}
          body={questionnaireComplete ? t.row1Body : t.row1BodyPending}
          badge={questionnaireComplete ? doneBadge : inProgressBadge}
        />

        <JourneyRow
          variant={row2Variant}
          currentBorder={row2IsRejected ? "destructive" : "warning"}
          iconWrapClass="bg-[#E5F3FF]"
          icon={<IconCheckCircleBlue />}
          title={t.row2Title}
          body={
            !questionnaireComplete
              ? t.row2BodyLocked
              : row2IsRejected
                ? t.row2BodyRejected
                : t.row2BodyPending
          }
          badge={!questionnaireComplete ? null : row2IsRejected ? rejectedBadge : inProgressBadge}
        />

        <JourneyRow
          variant={row3Variant}
          iconWrapClass="bg-[#F3E8FF]"
          icon={<IconBolt />}
          title={t.row3Title}
          body={t.row3BodyLocked}
          badge={null}
        />
      </div>
    </section>
  );
}
