import type { ReactNode } from "react";

type AuthSplitLayoutProps = {
  left: ReactNode;
  right: ReactNode;
};

export function AuthSplitLayout({ left, right }: AuthSplitLayoutProps) {
  return (
    <main className="h-screen overflow-hidden bg-[#f3f5f7]">
      <div className="grid h-full w-full grid-cols-1 lg:grid-cols-[507px_minmax(0,1fr)]">
        <section className="relative hidden h-full overflow-hidden bg-[#1d4f76] lg:block">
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
                "linear-gradient(180deg, rgba(20, 65, 95, 0.82) 0%, rgba(41, 135, 197, 0.58) 100%)",
            }}
          />
          <div className="relative z-10 h-full text-white">{left}</div>
        </section>
        <section className="flex h-full items-center justify-center overflow-hidden px-8 py-10 md:px-16 md:py-16">
          {right}
        </section>
      </div>
    </main>
  );
}

