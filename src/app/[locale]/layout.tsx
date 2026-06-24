import type { Metadata } from "next";
import { AuthHashHandler } from "@/components/auth/auth-hash-handler";

export const metadata: Metadata = {
  title: "PopSkills",
  description: "PopSkills platform",
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const loc = locale === "en" ? "en" : "fr";

  return (
    <div className="flex flex-1 flex-col" data-locale={locale}>
      <AuthHashHandler locale={loc} />
      {children}
    </div>
  );
}

