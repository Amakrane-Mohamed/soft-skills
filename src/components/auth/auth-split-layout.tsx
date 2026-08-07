import type { ReactNode } from "react";

type AuthSplitLayoutProps = {
  left: ReactNode;
  right: ReactNode;
};

export function AuthSplitLayout({ left, right }: AuthSplitLayoutProps) {
  return (
    <main className="min-h-screen bg-[#F9FAFB] lg:h-screen lg:overflow-hidden">
      <div className="grid min-h-screen w-full grid-cols-1 lg:h-full lg:min-h-0 lg:grid-cols-[minmax(0,33%)_minmax(0,67%)]">
        <section className="relative hidden h-full overflow-hidden bg-[#1A3E59] lg:block">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: "url('/assets/auth/images/imagebg.jpg')",
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(26, 62, 89, 0.88) 0%, rgba(26, 62, 89, 0.74) 100%)",
            }}
          />
          <div className="relative z-10 h-full text-white">{left}</div>
        </section>
        <section className="flex min-h-0 items-start justify-center overflow-y-auto px-4 py-8 sm:px-10 sm:py-10 md:px-14 md:py-14 lg:h-full lg:items-center">
          {right}
        </section>
      </div>
    </main>
  );
}
