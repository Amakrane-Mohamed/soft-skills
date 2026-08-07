import { Manrope, Urbanist } from "next/font/google";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  display: "swap",
});

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["600"],
  display: "swap",
});

type Locale = "fr" | "en";

const copy: Record<
  Locale,
  {
    alertTitle: string;
    alertBody: string;
    badge: string;
    sectionTitle: string;
    sectionSubtitle: string;
    features: { title: string; body: string }[];
  }
> = {
  fr: {
    alertTitle: "Contrat PopSkills — En attente de validation",
    alertBody: "Notre équipe examine votre dossier. Vous serez notifié dès la validation.",
    badge: "En attente",
    sectionTitle: "Fonctionnalités disponibles après validation",
    sectionSubtitle:
      "Ces services seront débloqués une fois votre contrat validé par PopSkills",
    features: [
      {
        title: "Matching IA",
        body: "Candidats recommandés par l'IA selon vos critères",
      },
      {
        title: "Offres d'emploi",
        body: "Publiez des offres ciblées vers les candidats qualifiés",
      },
      {
        title: "Formations sponsorisées",
        body: "Prise en charge des formations soft skills",
      },
      {
        title: "Certifications & badges",
        body: "Validation des acquis de vos futurs collaborateurs",
      },
    ],
  },
  en: {
    alertTitle: "PopSkills contract — Pending validation",
    alertBody: "Our team is reviewing your file. You will be notified as soon as it is validated.",
    badge: "Pending",
    sectionTitle: "Features available after validation",
    sectionSubtitle: "These services will unlock once PopSkills has validated your contract",
    features: [
      {
        title: "AI matching",
        body: "Candidates recommended by AI based on your criteria",
      },
      {
        title: "Job postings",
        body: "Publish targeted offers to qualified candidates",
      },
      {
        title: "Sponsored training",
        body: "Coverage for soft skills training",
      },
      {
        title: "Certifications & badges",
        body: "Validate the skills of your future hires",
      },
    ],
  },
};

function LockIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="shrink-0" aria-hidden>
      <g opacity="0.4">
        <path
          d="M11.0833 6.4165H2.91667C2.27233 6.4165 1.75 6.93884 1.75 7.58317V11.6665C1.75 12.3108 2.27233 12.8332 2.91667 12.8332H11.0833C11.7277 12.8332 12.25 12.3108 12.25 11.6665V7.58317C12.25 6.93884 11.7277 6.4165 11.0833 6.4165Z"
          stroke="#64748B"
          strokeWidth="1.16667"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M4.0835 6.4165V4.08317C4.0835 3.30962 4.39079 2.56776 4.93777 2.02078C5.48475 1.47379 6.22661 1.1665 7.00016 1.1665C7.77371 1.1665 8.51558 1.47379 9.06256 2.02078C9.60954 2.56776 9.91683 3.30962 9.91683 4.08317V6.4165"
          stroke="#64748B"
          strokeWidth="1.16667"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

function IconBrain() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path
        d="M10 4.16655C10.001 3.83324 9.93532 3.5031 9.80685 3.19555C9.67837 2.88799 9.4897 2.60923 9.25191 2.37567C9.01413 2.1421 8.73204 1.95844 8.42224 1.83549C8.11243 1.71254 7.78117 1.65278 7.44793 1.65972C7.1147 1.66667 6.78621 1.74018 6.4818 1.87593C6.17739 2.01169 5.9032 2.20694 5.67536 2.45022C5.44751 2.69349 5.27061 2.97987 5.15506 3.29251C5.03952 3.60515 4.98765 3.93774 5.00252 4.27071C4.51269 4.39666 4.05794 4.63242 3.67271 4.96014C3.28749 5.28786 2.98189 5.69894 2.77906 6.16225C2.57623 6.62556 2.48149 7.12896 2.50201 7.63431C2.52254 8.13965 2.65779 8.63371 2.89752 9.07905C2.476 9.42149 2.14454 9.86174 1.93197 10.3615C1.7194 10.8612 1.63215 11.4054 1.67782 11.9465C1.7235 12.4877 1.9007 13.0095 2.19403 13.4666C2.48735 13.9236 2.88791 14.3021 3.36085 14.569C3.30245 15.0209 3.3373 15.4799 3.46326 15.9178C3.58922 16.3557 3.8036 16.7631 4.09318 17.1148C4.38275 17.4666 4.74136 17.7553 5.14687 17.963C5.55238 18.1708 5.99617 18.2932 6.45083 18.3227C6.9055 18.3522 7.36139 18.2881 7.79034 18.1346C8.2193 17.981 8.61221 17.7411 8.94482 17.4297C9.27743 17.1183 9.54267 16.742 9.72416 16.3241C9.90565 15.9062 9.99953 15.4555 10 14.9999V4.16655Z"
        stroke="#7C3AED"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 4.16655C9.99903 3.83324 10.0647 3.5031 10.1932 3.19555C10.3217 2.88799 10.5103 2.60923 10.7481 2.37567C10.9859 2.1421 11.268 1.95844 11.5778 1.83549C11.8876 1.71254 12.2189 1.65278 12.5521 1.65972C12.8853 1.66667 13.2138 1.74018 13.5182 1.87593C13.8226 2.01169 14.0968 2.20694 14.3247 2.45022C14.5525 2.69349 14.7294 2.97987 14.845 3.29251C14.9605 3.60515 15.0124 3.93774 14.9975 4.27071C15.4873 4.39666 15.9421 4.63242 16.3273 4.96014C16.7125 5.28786 17.0181 5.69894 17.221 6.16225C17.4238 6.62556 17.5185 7.12896 17.498 7.63431C17.4775 8.13965 17.3422 8.63371 17.1025 9.07905C17.524 9.42149 17.8555 9.86174 18.0681 10.3615C18.2806 10.8612 18.3679 11.4054 18.3222 11.9465C18.2765 12.4877 18.0993 13.0095 17.806 13.4666C17.5127 13.9236 17.1121 14.3021 16.6392 14.569C16.6976 15.0209 16.6627 15.4799 16.5368 15.9178C16.4108 16.3557 16.1964 16.7631 15.9069 17.1148C15.6173 17.4666 15.2587 17.7553 14.8532 17.963C14.4477 18.1708 14.0039 18.2932 13.5492 18.3227C13.0945 18.3522 12.6386 18.2881 12.2097 18.1346C11.7807 17.981 11.3878 17.7411 11.0552 17.4297C10.7226 17.1183 10.4574 16.742 10.2759 16.3241C10.0944 15.9062 10.0005 15.4555 10 14.9999V4.16655Z"
        stroke="#7C3AED"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.5 10.8333C11.8004 10.5872 11.1894 10.1392 10.7444 9.54584C10.2994 8.95251 10.0404 8.24056 10 7.5C9.95962 8.24056 9.70056 8.95251 9.25556 9.54584C8.81057 10.1392 8.19963 10.5872 7.5 10.8333"
        stroke="#7C3AED"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.666 5.41683C14.8677 5.06732 14.9818 4.67418 14.9985 4.271"
        stroke="#7C3AED"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.00244 4.271C5.01892 4.67411 5.13272 5.06724 5.33411 5.41683"
        stroke="#7C3AED"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2.89746 9.08C3.04991 8.95584 3.21305 8.84541 3.38496 8.75"
        stroke="#7C3AED"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.6152 8.75C16.7871 8.84541 16.9503 8.95584 17.1027 9.08"
        stroke="#7C3AED"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.00001 14.9998C4.4257 15.0001 3.86106 14.852 3.36084 14.5698"
        stroke="#7C3AED"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.6392 14.5698C16.1389 14.852 15.5743 15.0001 15 14.9998"
        stroke="#7C3AED"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconBriefcase() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path
        d="M6.25 7.5V5.625C6.25 4.72876 6.97876 4 7.875 4H12.125C13.0212 4 13.75 4.72876 13.75 5.625V7.5"
        stroke="#2563EB"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3.75 7.5H16.25V14.375C16.25 15.2712 15.5212 16 14.625 16H5.375C4.47876 16 3.75 15.2712 3.75 14.375V7.5Z"
        stroke="#2563EB"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M3.75 10H16.25" stroke="#2563EB" strokeWidth="1.66667" strokeLinecap="round" />
    </svg>
  );
}

function IconBook() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path
        d="M10 5.8335V17.5002"
        stroke="#F99207"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2.49984 15C2.27882 15 2.06686 14.9122 1.91058 14.7559C1.7543 14.5996 1.6665 14.3877 1.6665 14.1667V3.33333C1.6665 3.11232 1.7543 2.90036 1.91058 2.74408C2.06686 2.5878 2.27882 2.5 2.49984 2.5H6.6665C7.55056 2.5 8.39841 2.85119 9.02353 3.47631C9.64865 4.10143 9.99984 4.94928 9.99984 5.83333C9.99984 4.94928 10.351 4.10143 10.9761 3.47631C11.6013 2.85119 12.4491 2.5 13.3332 2.5H17.4998C17.7209 2.5 17.9328 2.5878 18.0891 2.74408C18.2454 2.90036 18.3332 3.11232 18.3332 3.33333V14.1667C18.3332 14.3877 18.2454 14.5996 18.0891 14.7559C17.9328 14.9122 17.7209 15 17.4998 15H12.4998C11.8368 15 11.2009 15.2634 10.7321 15.7322C10.2632 16.2011 9.99984 16.837 9.99984 17.5C9.99984 16.837 9.73645 16.2011 9.2676 15.7322C8.79876 15.2634 8.16288 15 7.49984 15H2.49984Z"
        stroke="#F99207"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconMedal() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path
        d="M12.8973 10.7417L14.1598 17.8467C14.1739 17.9304 14.1622 18.0163 14.1261 18.0932C14.0901 18.17 14.0315 18.2339 13.9581 18.2765C13.8847 18.3191 13.8 18.3383 13.7155 18.3315C13.6309 18.3246 13.5504 18.2922 13.4848 18.2384L10.5015 15.9992C10.3574 15.8916 10.1825 15.8335 10.0027 15.8335C9.82294 15.8335 9.64798 15.8916 9.50396 15.9992L6.51563 18.2375C6.45006 18.2912 6.36968 18.3237 6.28521 18.3305C6.20073 18.3373 6.11619 18.3182 6.04285 18.2758C5.9695 18.2333 5.91086 18.1695 5.87473 18.0928C5.83859 18.0162 5.8267 17.9303 5.84063 17.8467L7.10229 10.7417"
        stroke="#047857"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 11.6665C12.7614 11.6665 15 9.42793 15 6.6665C15 3.90508 12.7614 1.6665 10 1.6665C7.23858 1.6665 5 3.90508 5 6.6665C5 9.42793 7.23858 11.6665 10 11.6665Z"
        stroke="#047857"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const featureIcons = [IconBrain, IconBriefcase, IconBook, IconMedal] as const;
const iconBg = ["bg-[#EDE9FE]", "bg-[#E5F3FF]", "bg-[#FFF7ED]", "bg-[#ECFDF5]"] as const;

type Props = { locale: Locale };

export function EnterprisePendingValidationCard({ locale }: Props) {
  const t = copy[locale];

  return (
    <div
      className={`box-border mx-auto flex w-full max-w-[796px] min-h-0 flex-col gap-6 rounded-3xl bg-white p-5 shadow-sm sm:min-h-[556px] sm:gap-[34px] sm:p-10`}
    >
      <div
        className={`${manrope.className} flex min-h-[92px] w-full flex-row flex-wrap items-center gap-5 rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] p-[22px]`}
      >
        <div className="flex min-w-0 flex-1 items-start gap-5">
          <span className="mt-0.5 shrink-0" aria-hidden>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z"
                stroke="#FBBF24"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M12 6V12L16 14"
                stroke="#FBBF24"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold leading-[21px] tracking-normal text-[#18181B]">{t.alertTitle}</p>
            <p className="mt-1 text-xs font-normal leading-[18px] tracking-normal text-[#52525B]">
              {t.alertBody}
            </p>
          </div>
        </div>
        <div
          className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[888px] border border-[#FBBF2459] bg-[#FFFBEB] px-[14px] text-xs font-semibold leading-[18px] text-[#B45309]`}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="shrink-0" aria-hidden>
            <g clipPath="url(#clip_entreprise_pending_badge_clock)">
              <path
                d="M6.99984 12.8332C10.2215 12.8332 12.8332 10.2215 12.8332 6.99984C12.8332 3.77818 10.2215 1.1665 6.99984 1.1665C3.77818 1.1665 1.1665 3.77818 1.1665 6.99984C1.1665 10.2215 3.77818 12.8332 6.99984 12.8332Z"
                stroke="#FBBF24"
                strokeWidth="1.16667"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M7 3.5V7L9.33333 8.16667"
                stroke="#FBBF24"
                strokeWidth="1.16667"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
            <defs>
              <clipPath id="clip_entreprise_pending_badge_clock">
                <rect width="14" height="14" fill="white" />
              </clipPath>
            </defs>
          </svg>
          {t.badge}
        </div>
      </div>

      <div>
        <h3
          className={`${urbanist.className} text-base font-semibold leading-[150%] tracking-normal text-[#0F172A]`}
        >
          {t.sectionTitle}
        </h3>
        <p className={`${manrope.className} mt-2 text-xs font-normal leading-[18px] text-[#64748B]`}>
          {t.sectionSubtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {t.features.map((f, i) => {
          const Icon = featureIcons[i] ?? IconBrain;
          return (
            <div
              key={f.title}
              className="relative box-border min-h-[135px] w-full rounded-2xl bg-[var(--surface-surface-secondary,#F8FAFC)] opacity-[0.65]"
            >
              <div className="absolute right-4 top-4">
                <LockIcon />
              </div>
              <div className="flex flex-col gap-3 p-5 pr-12">
                <div
                  className={`inline-flex size-10 items-center justify-center rounded-lg ${iconBg[i] ?? "bg-[#F1F5F9]"}`}
                >
                  <Icon />
                </div>
                <div className={`${manrope.className} min-w-0`}>
                  <p className="text-sm font-semibold leading-[21px] text-[#0F172A]">{f.title}</p>
                  <p className="mt-1 text-xs font-normal leading-[18px] text-[#64748B]">{f.body}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
