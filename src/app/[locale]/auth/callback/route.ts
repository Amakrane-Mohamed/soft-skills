import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isSafeRelativeNextPath } from "@/lib/auth/safe-redirect";
import {
  getPostLoginDestination,
  parseSignupProfileQuery,
  resolveEffectiveOnboardingProfile,
  roleForProfile,
} from "@/lib/onboarding/post-signup";

function supabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  return { url, key };
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ locale: string }> },
) {
  const { locale } = await context.params;
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  if (!code) {
    return NextResponse.redirect(
      `${origin}/${locale}/auth/login?auth_error=session`,
    );
  }

  const { url, key } = supabaseEnv();
  if (!url || !key) {
    return NextResponse.redirect(
      `${origin}/${locale}/auth/login?auth_error=session`,
    );
  }

  const profileParam = searchParams.get("profile");
  const nextRaw = searchParams.get("next");
  let safeNext: string | undefined;
  if (nextRaw) {
    try {
      const decoded = decodeURIComponent(nextRaw);
      if (isSafeRelativeNextPath(locale, decoded)) safeNext = decoded;
    } catch {
      /* ignore */
    }
  }

  let destination = safeNext ?? `/${locale}/onboarding/profile`;
  const outboundCookies: {
    name: string;
    value: string;
    options: Parameters<NextResponse["cookies"]["set"]>[2];
  }[] = [];

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        outboundCookies.push(...cookiesToSet);
      },
    },
  });

  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    const fallback = new URL(`/${locale}/auth/oauth-finish`, origin);
    searchParams.forEach((value, key) => {
      fallback.searchParams.set(key, value);
    });
    return NextResponse.redirect(fallback);
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const profileFromQuery = parseSignupProfileQuery(profileParam);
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

  destination = safeNext ?? getPostLoginDestination(locale, user);
  const response = NextResponse.redirect(new URL(destination, origin));
  for (const { name, value, options } of outboundCookies) {
    response.cookies.set(name, value, options);
  }

  return response;
}
