import { redirect } from "next/navigation";
import Image from "next/image";
import { Urbanist } from "next/font/google";
import { AuthSplitLayout } from "@/components/auth/auth-split-layout";
import { LoginForm } from "@/components/auth/login-form";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

function isSafeRelativeNext(locale: string, next: string) {
  if (!next.startsWith("/") || next.includes("//") || next.includes("..")) return false;
  return next.startsWith(`/${locale}/`);
}

export default async function LoginPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: "fr" | "en" }>;
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const { locale } = await params;
  const sp = await searchParams;
  const nextRaw = Array.isArray(sp.next) ? sp.next[0] : sp.next;
  let nextPath: string | undefined;
  if (nextRaw) {
    try {
      const decoded = decodeURIComponent(nextRaw);
      if (isSafeRelativeNext(locale, decoded)) nextPath = decoded;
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
    redirect(`/${locale}/onboarding/profile`);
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
          <LoginForm locale={locale} nextPath={nextPath} />
        </div>
      }
    />
  );
}

