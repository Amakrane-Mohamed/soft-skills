import type { ReactNode } from "react";
import { CompanyJourneyAside } from "@/components/onboarding/company-journey-aside";

type Locale = "fr" | "en";

type Props = {
  locale: Locale;
  /** 0–4 aligned with sidebar steps */
  activeStepIndex: number;
  completedStepIndices?: number[];
  children: ReactNode;
};

export function CompanyOnboardingSplitLayout({
  locale,
  activeStepIndex,
  completedStepIndices = [],
  children,
}: Props) {
  return (
    <main className="min-h-screen bg-[#f3f5f7] lg:h-screen lg:overflow-hidden">
      <div className="grid min-h-screen w-full grid-cols-1 lg:grid-cols-[minmax(320px,38%)_minmax(0,1fr)] lg:min-h-0 lg:h-full">
        <aside className="relative flex min-h-screen flex-col bg-[#14415F] text-white lg:h-full lg:min-h-0">
          <CompanyJourneyAside
            locale={locale}
            activeStepIndex={activeStepIndex}
            completedStepIndices={completedStepIndices}
          />
        </aside>

        <section className="flex min-h-0 flex-1 items-center justify-center px-8 py-10 md:px-14 md:py-16 lg:overflow-y-auto">
          {children}
        </section>
      </div>
    </main>
  );
}
