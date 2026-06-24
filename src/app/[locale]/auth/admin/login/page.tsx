import Image from "next/image";
import { Urbanist } from "next/font/google";
import { redirect } from "next/navigation";
import { AuthSplitLayout } from "@/components/auth/auth-split-layout";
import { AdminLoginForm } from "@/components/auth/admin-login-form";
import { getAdminSession } from "@/lib/admin-auth";

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

function isSafeRelativeNext(locale: string, next: string) {
  if (!next.startsWith("/") || next.includes("//") || next.includes("..")) {
    return false;
  }
  return next.startsWith(`/${locale}/`);
}

export default async function AdminLoginPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: "fr" | "en" }>;
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const { locale } = await params;
  const loc = locale === "en" ? "en" : "fr";
  const sp = await searchParams;
  const nextRaw = Array.isArray(sp.next) ? sp.next[0] : sp.next;
  let nextPath: string | undefined;
  if (nextRaw) {
    try {
      const decoded = decodeURIComponent(nextRaw);
      if (isSafeRelativeNext(loc, decoded)) nextPath = decoded;
    } catch {
      /* ignore */
    }
  }

  const session = await getAdminSession();
  if (session) {
    redirect(nextPath ?? `/${loc}/parcours/admin`);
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
          <AdminLoginForm locale={loc} nextPath={nextPath} />
        </div>
      }
    />
  );
}
