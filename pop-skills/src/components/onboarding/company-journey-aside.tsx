import Image from "next/image";
import { Manrope, Urbanist } from "next/font/google";
import { CompanyJourneyGlyph } from "@/components/onboarding/company-journey-glyphs";
import { companyJourneyAsideCopy } from "@/lib/onboarding/company-journey-copy";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  display: "swap",
});

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["700"],
  display: "swap",
});

type Locale = "fr" | "en";

type Props = {
  locale: Locale;
  /** 0 = Entreprise … 4 = Confirmation */
  activeStepIndex: number;
  /** Already completed steps shown with green accent + optional badge. */
  completedStepIndices?: number[];
};

export function CompanyJourneyAside({
  locale,
  activeStepIndex,
  completedStepIndices = [],
}: Props) {
  const t = companyJourneyAsideCopy[locale];

  return (
    <>
      <div className="absolute left-5 top-8 z-10 lg:left-6 lg:top-8">
        <Image
          src="/assets/auth/logos/popskilllogo.svg"
          alt="PopSkills"
          width={110}
          height={29}
          className="brightness-0 invert"
          priority
        />
      </div>

      <div className="flex flex-1 flex-col justify-center pl-5 pr-5 pb-10 pt-24 lg:pl-6 lg:pr-8 lg:pb-12 lg:pt-20">
        <div className="w-full max-w-md">
          <div className="flex max-w-[360px] flex-col gap-3">
            <h2
              className={`${urbanist.className} text-2xl font-bold leading-[134%] tracking-normal text-white`}
            >
              {t.title}
            </h2>
            <p
              className={`${manrope.className} text-base font-normal leading-[150%] tracking-normal text-white/90`}
            >
              {t.subtitle}
            </p>
          </div>

          <ol
            className={`${manrope.className} mt-8 flex max-w-[360px] flex-col`}
            aria-label={
              locale === "en"
                ? "Company onboarding steps"
                : "Étapes entreprise"
            }
          >
            {t.steps.map((step, i) => {
              const active = i === activeStepIndex;
              const completed = completedStepIndices.includes(i);
              return (
                <li key={step.key}>
                  <div className="flex h-14 w-full max-w-[360px] items-center gap-3">
                    <div
                      className={`flex size-9 shrink-0 items-center justify-center rounded-full ${
                        completed ? "bg-[#22C55E]/25" : "bg-[#FFFFFF26]"
                      }`}
                    >
                      <CompanyJourneyGlyph
                        step={i as 0 | 1 | 2 | 3 | 4}
                        active={active || completed}
                      />
                    </div>
                    <p
                      className={`min-w-0 text-sm leading-[21px] tracking-normal ${
                        active || completed
                          ? "font-semibold text-white"
                          : "font-normal text-white/55"
                      }`}
                    >
                      {step.label}
                    </p>
                    {completed ? (
                      <span className="ml-auto text-xs font-medium text-[#86EFAC]">
                        {locale === "en" ? "Completed" : "Complété"}
                      </span>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </>
  );
}
