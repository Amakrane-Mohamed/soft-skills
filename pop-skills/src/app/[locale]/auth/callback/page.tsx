import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSafeRelativeNextPath } from "@/lib/auth/safe-redirect";
import {
  getPostSignupDestination,
  parseSignupProfileQuery,
  resolveEffectiveOnboardingProfile,
  roleForProfile,
} from "@/lib/onboarding/post-signup";
import { AuthCallbackClient } from "./auth-callback-client";

function firstParam(
  v: string | string[] | undefined,
): string | undefined {
  if (typeof v === "string") return v;
  if (Array.isArray(v)) return v[0];
  return undefined;
}

export default async function AuthCallbackPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  const sp = await searchParams;
  const code = firstParam(sp.code);
  const profileParam = firstParam(sp.profile);
  const nextRaw = firstParam(sp.next);
  let safeNext: string | undefined;
  if (nextRaw) {
    try {
      const decoded = decodeURIComponent(nextRaw);
      if (isSafeRelativeNextPath(locale, decoded)) safeNext = decoded;
    } catch {
      /* ignore */
    }
  }

  if (code) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      redirect(`/${locale}/auth/login?auth_error=session`);
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    const profileFromQuery = parseSignupProfileQuery(profileParam ?? null);
    const effective = resolveEffectiveOnboardingProfile(user, profileFromQuery);

    if (effective !== null) {
      const meta = user?.user_metadata ?? {};
      const r = roleForProfile(effective);
      if (meta.onboarding_profile !== effective || meta.role !== r) {
        await supabase.auth.updateUser({
          data: {
            onboarding_profile: effective,
            role: r,
          },
        });
      }
    }

    if (safeNext) {
      redirect(safeNext);
    }

    const dest = getPostSignupDestination(locale, effective);
    redirect(dest);
  }

  return (
    <AuthCallbackClient locale={locale === "en" ? "en" : "fr"} />
  );
}
