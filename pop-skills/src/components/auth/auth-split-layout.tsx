import type { ReactNode } from "react";

type AuthSplitLayoutProps = {
  left: ReactNode;
  right: ReactNode;
};

export function AuthSplitLayout({ left, right }: AuthSplitLayoutProps) {
  return (
    <main className="h-screen overflow-hidden bg-[#F9FAFB]">
      <div className="grid h-full w-full grid-cols-1 lg:grid-cols-[minmax(0,33%)_minmax(0,67%)]">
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
        <section className="flex h-full items-center justify-center overflow-hidden px-6 py-10 sm:px-10 md:px-14 md:py-14">
          {right}
        </section>
      </div>
    </main>
  );
}

