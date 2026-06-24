import type { ReactNode } from "react";
import Image from "next/image";
import { Manrope } from "next/font/google";
import { CompanyJourneyAside } from "@/components/onboarding/company-journey-aside";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  display: "swap",
});

type Locale = "fr" | "en";

const asideCopy: Record<
  Locale,
  {
    titleLine1: string;
    titleLine2: string;
    subtitle: string;
    steps: { num: string; title: string; desc: string }[];
  }
> = {
  fr: {
    titleLine1: "Commencez",
    titleLine2: "votre parcours:",
    subtitle:
      "Créez votre compte et découvrez un parcours personnalisé en 3 étapes simples.",
    steps: [
      { num: "01", title: "Évaluation IA", desc: "Testez vos soft skills" },
      { num: "02", title: "Recommandations", desc: "Parcours personnalisé" },
      { num: "03", title: "Matching", desc: "Connexion entreprises" },
    ],
  },
  en: {
    titleLine1: "Start your",
    titleLine2: "journey",
    subtitle:
      "Create your account and discover a personalized path in 3 simple steps.",
    steps: [
      { num: "01", title: "AI assessment", desc: "Test your soft skills" },
      { num: "02", title: "Recommendations", desc: "Personalized path" },
      { num: "03", title: "Matching", desc: "Connect with companies" },
    ],
  },
};

type SignupSplitLayoutProps = {
  locale: Locale;
  children: ReactNode;
  /** Entreprise inscription — même parcours 5 étapes que l’onboarding (étape 1 mise en avant). */
  asideVariant?: "default" | "company";
};

export function SignupSplitLayout({
  locale,
  children,
  asideVariant = "default",
}: SignupSplitLayoutProps) {
  const t = asideCopy[locale];

  return (
    <main className="min-h-screen bg-[#f3f5f7] lg:h-screen lg:overflow-hidden">
      <div className="grid min-h-screen w-full grid-cols-1 lg:grid-cols-[minmax(320px,38%)_minmax(0,1fr)] lg:min-h-0 lg:h-full">
        <aside
          className={`${asideVariant === "default" ? manrope.className : ""} relative flex min-h-screen flex-col bg-[#14415F] text-white lg:h-full lg:min-h-0`}
        >
          {asideVariant === "company" ? (
            <CompanyJourneyAside locale={locale} activeStepIndex={0} />
          ) : (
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
                  <div className="flex flex-col gap-3">
                    <h2 className="text-[30px] font-bold leading-[37.5px] tracking-normal">
                      <span className="block">{t.titleLine1}</span>
                      <span className="block">{t.titleLine2}</span>
                    </h2>
                    <p className="text-[16px] font-normal leading-[27.2px] tracking-normal text-white/90">
                      {t.subtitle}
                    </p>
                  </div>

                  <ol
                    className="mt-6 flex flex-col lg:mt-8"
                    aria-label="Parcours"
                  >
                    {t.steps.map((step, i) => (
                      <li key={step.num} className="flex gap-3">
                        <div className="flex flex-col items-center">
                          <div
                            className="flex size-9 shrink-0 items-center justify-center bg-[rgb(255_255_255_/_0.1)] text-[12px] font-bold leading-[18px] tracking-normal text-white tabular-nums"
                            style={{ borderRadius: 9999 }}
                          >
                            {step.num}
                          </div>
                          {i < t.steps.length - 1 ? (
                            <div
                              className="my-1 h-4 w-px shrink-0 bg-white/25"
                              aria-hidden
                            />
                          ) : null}
                        </div>
                        <div className="min-w-0 pb-3 last:pb-0">
                          <p className="text-[14px] font-semibold leading-[21px] tracking-normal text-white">
                            {step.title}
                          </p>
                          <p className="mt-0.5 text-[12px] font-normal leading-[18px] tracking-normal text-white/90">
                            {step.desc}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </>
          )}
        </aside>

        <section className="flex min-h-0 flex-1 items-center justify-center px-8 py-10 md:px-14 md:py-16 lg:overflow-y-auto">
          {children}
        </section>
      </div>
    </main>
  );
}
