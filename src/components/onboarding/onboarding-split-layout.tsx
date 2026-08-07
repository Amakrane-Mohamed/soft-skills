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
        {/* On mobile, profile choices come first (order-1); brand aside is compact below. */}
        <aside
          className={`${manrope.className} relative order-2 flex flex-col bg-[#14415F] text-white lg:order-none lg:h-full lg:min-h-0`}
        >
          <div className="absolute left-5 top-5 z-10 lg:left-6 lg:top-8">
            <Image
              src="/assets/auth/logos/popskilllogo.svg"
              alt="PopSkills"
              width={110}
              height={29}
              className="brightness-0 invert"
              priority
            />
          </div>

          <div className="flex flex-col justify-center px-5 pb-6 pt-16 lg:flex-1 lg:px-6 lg:pb-12 lg:pt-20 lg:pr-8">
            <div className="w-full max-w-md">
              <h2 className="text-[22px] font-bold leading-[1.25] tracking-normal lg:text-[30px] lg:leading-[37.5px]">
                <span className="block">{t.titleLine1}</span>
                <span className="block">{t.titleLine2}</span>
              </h2>
              <p className="mt-2 text-[14px] font-normal leading-[22px] tracking-normal text-white/90 lg:mt-4 lg:text-[16px] lg:leading-[27.2px]">
                {t.subtitle}
              </p>
            </div>
          </div>
        </aside>

        <section className="order-1 flex min-h-0 flex-1 items-start justify-center px-5 py-8 md:px-14 md:py-12 lg:order-none lg:items-center lg:overflow-y-auto lg:px-14 lg:py-16">
          {children}
        </section>
      </div>
    </main>
  );
}
