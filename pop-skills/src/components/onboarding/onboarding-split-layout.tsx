import type { ReactNode } from "react";
import Image from "next/image";
import { Manrope } from "next/font/google";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  display: "swap",
});

type Locale = "fr" | "en";

const asideCopy: Record<
  Locale,
  { titleLine1: string; titleLine2: string; subtitle: string }
> = {
  fr: {
    titleLine1: "Personnalisez",
    titleLine2: "votre expérience",
    subtitle:
      "Votre profil nous aide à adapter les recommandations, le matching et les parcours à votre situation.",
  },
  en: {
    titleLine1: "Personalize",
    titleLine2: "your experience",
    subtitle:
      "Your profile helps us tailor recommendations, matching, and paths to your situation.",
  },
};

type OnboardingSplitLayoutProps = {
  locale: Locale;
  children: ReactNode;
};

export function OnboardingSplitLayout({
  locale,
  children,
}: OnboardingSplitLayoutProps) {
  const t = asideCopy[locale];

  return (
    <main className="min-h-screen bg-[#f3f5f7] lg:h-screen lg:overflow-hidden">
      <div className="grid min-h-screen w-full grid-cols-1 lg:grid-cols-[minmax(320px,38%)_minmax(0,1fr)] lg:min-h-0 lg:h-full">
        <aside
          className={`${manrope.className} relative flex min-h-screen flex-col bg-[#14415F] text-white lg:h-full lg:min-h-0`}
        >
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
              <h2 className="text-[30px] font-bold leading-[37.5px] tracking-normal">
                <span className="block">{t.titleLine1}</span>
                <span className="block">{t.titleLine2}</span>
              </h2>
              <p className="mt-4 text-[16px] font-normal leading-[27.2px] tracking-normal text-white/90">
                {t.subtitle}
              </p>
            </div>
          </div>
        </aside>

        <section className="flex min-h-0 flex-1 items-center justify-center px-8 py-10 md:px-14 md:py-16 lg:overflow-y-auto">
          {children}
        </section>
      </div>
    </main>
  );
}
