import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const labels: Record<string, { title: string; parcours: string }> = {
  fr: { title: "Choisissez votre parcours", parcours: "Parcours" },
  en: { title: "Choose your path", parcours: "Path" },
};

export default async function LocaleHome({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = labels[locale] ?? labels.fr;

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect(`/${locale}/onboarding/profile`);
  }

  return (
    <main className="flex flex-1 items-center justify-center bg-slate-50 px-6 py-10">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5">
        <h1 className="text-xl font-semibold text-slate-900">{t.title}</h1>
        <div className="mt-6 grid gap-3">
          <Link
            href={`/${locale}/rejoindre`}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 hover:bg-slate-50"
          >
            {locale === "en" ? "Join — choose profile" : "Rejoindre — choisir un profil"}
          </Link>
          <Link
            href={`/${locale}/parcours/etudiant`}
            className="rounded-xl bg-slate-900 px-4 py-3 text-white hover:bg-slate-800"
          >
            {t.parcours} Étudiant
          </Link>
          <Link
            href={`/${locale}/parcours/entreprise`}
            className="rounded-xl bg-slate-900 px-4 py-3 text-white hover:bg-slate-800"
          >
            {t.parcours} Entreprise
          </Link>
          <Link
            href={`/${locale}/parcours/admin`}
            className="rounded-xl bg-slate-900 px-4 py-3 text-white hover:bg-slate-800"
          >
            {t.parcours} Admin
          </Link>
        </div>
        <div className="mt-6 flex gap-2 text-sm text-slate-600">
          <span>Lang:</span>
          <Link className="underline" href="/fr">
            FR
          </Link>
          <span>/</span>
          <Link className="underline" href="/en">
            EN
          </Link>
        </div>
      </div>
    </main>
  );
}

