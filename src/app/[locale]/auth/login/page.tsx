import { redirect } from "next/navigation";
import Image from "next/image";
import { Urbanist } from "next/font/google";
import { AuthSplitLayout } from "@/components/auth/auth-split-layout";
import { LoginForm } from "@/components/auth/login-form";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSafeRelativeNextPath } from "@/lib/auth/safe-redirect";
import { getPostLoginDestination } from "@/lib/onboarding/post-signup";

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export default async function LoginPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: "fr" | "en" }>;
  searchParams: Promise<{
    next?: string | string[];
    profile?: string | string[];
    auth_error?: string | string[];
  }>;
}) {
  const { locale } = await params;
  const sp = await searchParams;
  const nextRaw = Array.isArray(sp.next) ? sp.next[0] : sp.next;
  const profileRaw = Array.isArray(sp.profile) ? sp.profile[0] : sp.profile;
  const authErrorRaw = Array.isArray(sp.auth_error) ? sp.auth_error[0] : sp.auth_error;
  const oauthSessionError = authErrorRaw === "session";
  const profileHint =
    profileRaw === "student" ||
    profileRaw === "company" ||
    profileRaw === "remobilization" ||
    profileRaw === "reconversion"
      ? profileRaw
      : undefined;
  let nextPath: string | undefined;
  if (nextRaw) {
    try {
      const decoded = decodeURIComponent(nextRaw);
      if (isSafeRelativeNextPath(locale, decoded)) nextPath = decoded;
    } catch {
      /* ignore */
    }
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    if (nextPath) redirect(nextPath);
    redirect(getPostLoginDestination(locale, user));
  }

  return (
    <AuthSplitLayout
      left={
        <div className="absolute left-[20px] top-[20px] text-white">
          <Image
            src="/assets/auth/logos/popskilllogo.svg"
            alt="PopSkills"
            width={110}
            height={29}
            priority
          />
        </div>
      }
      right={
        <div className={urbanist.className}>
          <LoginForm
            locale={locale}
            nextPath={nextPath}
            profileHint={profileHint}
            oauthSessionError={oauthSessionError}
          />
        </div>
      }
    />
  );
}

