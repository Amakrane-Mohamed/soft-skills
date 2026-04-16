import { redirect } from "next/navigation";
import { Urbanist } from "next/font/google";
import { SignupSplitLayout } from "@/components/auth/signup-split-layout";
import { SignupForm } from "@/components/auth/signup-form";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { parseSignupProfileQuery } from "@/lib/onboarding/post-signup";

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export default async function SignupPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: "fr" | "en" }>;
  searchParams: Promise<{ profile?: string | string[] }>;
}) {
  const { locale } = await params;
  const sp = await searchParams;
  const raw = Array.isArray(sp.profile) ? sp.profile[0] : sp.profile;

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect(`/${locale}/onboarding/profile`);
  }

  const profileKind = parseSignupProfileQuery(raw ?? undefined);

  return (
    <SignupSplitLayout
      locale={locale}
      asideVariant={profileKind === "company" ? "company" : "default"}
    >
      <div className={urbanist.className}>
        <SignupForm locale={locale} profileQuery={raw ?? null} />
      </div>
    </SignupSplitLayout>
  );
}
