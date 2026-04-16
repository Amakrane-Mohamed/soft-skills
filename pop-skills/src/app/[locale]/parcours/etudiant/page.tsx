export default async function ParcoursEtudiantPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return (
    <main className="flex flex-1 items-center justify-center bg-slate-50 px-6 py-10">
      <div className="w-full max-w-2xl rounded-2xl bg-white p-8 shadow-sm ring-1 ring-black/5">
        <h1 className="text-2xl font-semibold text-slate-900">
          {locale === "en" ? "Student path" : "Parcours Étudiant"}
        </h1>
        <p className="mt-3 text-slate-600">
          {locale === "en"
            ? "Onboarding (tests → skills → training → appointment → validation) will live here."
            : "L’onboarding (tests → compétences → formation → rendez-vous → validation) sera ici."}
        </p>
      </div>
    </main>
  );
}

