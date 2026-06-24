"use client";

import { Urbanist } from "next/font/google";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ChangePasswordModal } from "@/components/parcours/enterprise-settings-modals";
import type { StudentProfileExtended } from "@/lib/onboarding/student-profile-extended";
import type { StudentSettings } from "@/lib/student/student-settings";
import { type StudentSettingsTabId, parseStudentSettingsTab } from "@/lib/student/student-settings-tabs";
import { settingsModalFieldClassName } from "@/lib/form-field-styles";

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

type Locale = "fr" | "en";

async function patchStudent(body: {
  student_profile?: Partial<StudentProfileExtended>;
  student_settings?: Partial<{
    notifications: Partial<StudentSettings["notifications"]>;
    privacy: Partial<StudentSettings["privacy"]>;
    preferences: Partial<StudentSettings["preferences"]>;
    security: Partial<StudentSettings["security"]>;
    account: Partial<StudentSettings["account"]>;
    internship: Partial<StudentSettings["internship"]>;
  }>;
  full_name?: string;
  email?: string;
}) {
  const res = await fetch("/api/student/profile", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await res.json().catch(() => ({}))) as { error?: string };
  if (!res.ok) throw new Error(data.error ?? "Request failed");
  return data;
}

function formatPasswordAge(iso: string | undefined, lang: Locale): string {
  if (!iso) return lang === "en" ? "Never updated" : "Jamais modifié";
  const d = new Date(iso);
  const diffMs = Date.now() - d.getTime();
  const days = Math.floor(diffMs / (24 * 60 * 60 * 1000));
  if (days < 1) return lang === "en" ? "Updated today" : "Mis à jour aujourd'hui";
  if (days < 30) {
    return lang === "en" ? `${days} day(s) ago` : `Il y a ${days} jour(s)`;
  }
  const months = Math.floor(days / 30);
  if (lang === "en") return `Last updated ${months} month(s) ago`;
  return `Dernière modification il y a ${months} mois`;
}

function ToggleRow({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${on ? "bg-[#2399D4]" : "bg-[#CBD5E1]"}`}
    >
      <span
        className={`absolute top-0.5 size-4 rounded-full bg-white shadow transition-transform ${on ? "left-[18px]" : "left-0.5"}`}
      />
    </button>
  );
}

function CardShell({
  iconBg,
  icon,
  title,
  subtitle,
  children,
}: {
  iconBg: string;
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-sm">
      <div className="flex gap-3">
        <div className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${iconBg}`}>{icon}</div>
        <div className="min-w-0 flex-1">
          <h3 className="text-base font-bold leading-6 text-[#1E293B]">{title}</h3>
          <p className="mt-0.5 text-xs font-normal leading-[18px] text-[#64748B]">{subtitle}</p>
        </div>
      </div>
      <div className="my-4 h-px w-full bg-[#E2E8F0]" />
      {children}
    </div>
  );
}

function InfoRow({
  smallIcon,
  label,
  value,
  href,
}: {
  smallIcon: React.ReactNode;
  label: string;
  value: string;
  href?: string;
}) {
  return (
    <div className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
      <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#F1F5F9]">{smallIcon}</div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-normal leading-[18px] text-[#64748B]">{label}</p>
        {href && value ? (
          <a
            href={href}
            className="mt-0.5 block text-sm font-medium leading-[21px] text-[#2399D4] underline-offset-2 hover:underline"
          >
            {value}
          </a>
        ) : (
          <p className="mt-0.5 text-sm font-medium leading-[21px] text-[#1E293B]">{value || "—"}</p>
        )}
      </div>
    </div>
  );
}

const TABS: { id: StudentSettingsTabId; label: Record<Locale, string> }[] = [
  { id: "compte", label: { fr: "Mon compte", en: "My account" } },
  { id: "securite", label: { fr: "Sécurité", en: "Security" } },
  { id: "notifications", label: { fr: "Notifications", en: "Notifications" } },
  { id: "confidentialite", label: { fr: "Confidentialité", en: "Privacy" } },
  { id: "preferences", label: { fr: "Préférences", en: "Preferences" } },
  { id: "stages", label: { fr: "Zones de stage", en: "Internship areas" } },
  { id: "danger", label: { fr: "Zone de danger", en: "Danger zone" } },
];

function EditStudentAccountModal({
  open,
  onClose,
  lang,
  initialFullName,
  initialEmail,
  initialPhone,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  lang: Locale;
  initialFullName: string;
  initialEmail: string;
  initialPhone: string;
  onSaved: (p: { fullName: string; email: string; phone: string }) => void;
}) {
  const [fullName, setFullName] = useState(initialFullName);
  const [email, setEmail] = useState(initialEmail);
  const [phone, setPhone] = useState(initialPhone);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setFullName(initialFullName);
    setEmail(initialEmail);
    setPhone(initialPhone);
    setErr(null);
  }, [open, initialFullName, initialEmail, initialPhone]);

  if (!open) return null;

  const t =
    lang === "en"
      ? {
          title: "Edit contact information",
          name: "Full name",
          email: "Email address",
          phone: "Phone",
          cancel: "Cancel",
          save: "Save",
        }
      : {
          title: "Modifier les infos du contact",
          name: "Nom complet",
          email: "Adresse email",
          phone: "Téléphone",
          cancel: "Annuler",
          save: "Enregistrer",
        };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setSaving(true);
    try {
      await patchStudent({
        full_name: fullName.trim(),
        email: email.trim(),
        student_profile: { phone: phone.trim() },
      });
      onSaved({ fullName: fullName.trim(), email: email.trim(), phone: phone.trim() });
      onClose();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : "Error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm" role="dialog" aria-modal>
      <button type="button" className="absolute inset-0 cursor-default" aria-label="Close" onClick={onClose} />
      <div
        className="relative z-[101] w-full max-w-[644px] rounded-2xl bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-[6.4px] bg-[#E5F3FF]">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
                <path
                  d="M12.6663 14V12.6667C12.6663 11.9594 12.3854 11.2811 11.8853 10.781C11.3852 10.281 10.7069 10 9.99967 10H5.99967C5.29243 10 4.61415 10.281 4.11406 10.781C3.61396 11.2811 3.33301 11.9594 3.33301 12.6667V14"
                  stroke="#14415E"
                  strokeWidth="1.33333"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M7.99967 7.33333C9.47243 7.33333 10.6663 6.13943 10.6663 4.66667C10.6663 3.19391 9.47243 2 7.99967 2C6.52691 2 5.33301 3.19391 5.33301 4.66667C5.33301 6.13943 6.52691 7.33333 7.99967 7.33333Z"
                  stroke="#14415E"
                  strokeWidth="1.33333"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <h2 className="text-base font-bold leading-6 text-[#1E293B]">{t.title}</h2>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1 text-[#64748B] hover:bg-[#F1F5F9]" aria-label="Close">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
              <path d="M15 5L5 15M5 5L15 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <form onSubmit={submit} className="px-6 py-5">
          {err ? <p className="mb-3 text-sm text-red-600">{err}</p> : null}
          <label className="block">
            <span className="text-sm font-medium text-[#1E293B]">{t.name}</span>
            <input className={settingsModalFieldClassName} value={fullName} onChange={(e) => setFullName(e.target.value)} />
          </label>
          <label className="mt-4 block">
            <span className="text-sm font-medium text-[#1E293B]">{t.email}</span>
            <input className={settingsModalFieldClassName} type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className="mt-4 block">
            <span className="text-sm font-medium text-[#1E293B]">{t.phone}</span>
            <input className={settingsModalFieldClassName} value={phone} onChange={(e) => setPhone(e.target.value)} />
          </label>

          <div className="mt-6 flex justify-end gap-3">
            <button type="button" onClick={onClose} className="rounded-full px-4 py-2 text-sm font-medium text-[#64748B] hover:bg-[#F1F5F9]">
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-[#14415F] px-5 py-2 text-sm font-semibold text-white disabled:opacity-60"
            >
              {saving ? "…" : t.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function StudentSettingsClient({
  locale,
  initialFullName,
  initialProfile,
  initialSettings,
  userEmail,
}: {
  locale: string;
  initialFullName: string;
  initialProfile: StudentProfileExtended;
  initialSettings: StudentSettings;
  userEmail: string;
}) {
  const lang: Locale = locale === "en" ? "en" : "fr";
  const router = useRouter();
  const searchParams = useSearchParams();

  const [profile, setProfile] = useState(initialProfile);
  const [settings, setSettings] = useState(initialSettings);
  const [displayName, setDisplayName] = useState(initialFullName);
  const [accountEmail, setAccountEmail] = useState(userEmail);
  const [banner, setBanner] = useState<string | null>(null);
  const [modalAccount, setModalAccount] = useState(false);
  const [modalPassword, setModalPassword] = useState(false);

  const tab = useMemo(() => parseStudentSettingsTab(searchParams.get("tab") ?? undefined), [searchParams]);

  const setTab = useCallback(
    (id: StudentSettingsTabId) => {
      const q = new URLSearchParams(searchParams.toString());
      q.set("tab", id);
      router.replace(`/${locale}/parcours/etudiant/parametres?${q.toString()}`);
    },
    [locale, router, searchParams],
  );

  useEffect(() => {
    setProfile(initialProfile);
  }, [initialProfile]);
  useEffect(() => {
    setSettings(initialSettings);
  }, [initialSettings]);
  useEffect(() => {
    setDisplayName(initialFullName);
  }, [initialFullName]);
  useEffect(() => {
    setAccountEmail(userEmail);
  }, [userEmail]);

  const copy = useMemo(() => {
    const L = lang;
    return {
      title: L === "en" ? "Settings" : "Paramètres",
      deactivatedBanner:
        L === "en"
          ? "Your account is deactivated. Your profile is hidden from recruiters."
          : "Votre compte est désactivé. Votre profil est masqué des recruteurs.",
      reactivate: L === "en" ? "Reactivate account" : "Réactiver le compte",
      accountInfo: L === "en" ? "Account information" : "Informations du compte",
      accountInfoSub:
        L === "en"
          ? "Manage your personal and contact information."
          : "Gérez vos informations personnelles et de contact.",
      editInfo: L === "en" ? "Edit information" : "Modifier les informations",
      fullName: L === "en" ? "Full name" : "Nom complet",
      email: L === "en" ? "Email address" : "Adresse email",
      phone: L === "en" ? "Phone" : "Téléphone",
      password: L === "en" ? "Password" : "Mot de passe",
      passwordSub:
        L === "en"
          ? "Change your password to secure your account."
          : "Modifiez votre mot de passe pour sécuriser votre compte.",
      changePassword: L === "en" ? "Change password" : "Changer le mot de passe",
      masked: "••••••••",
      twoFA: L === "en" ? "Two-factor authentication" : "Authentification à deux facteurs",
      twoFASub:
        L === "en"
          ? "Add an extra layer of security to your account."
          : "Ajoutez une couche de sécurité supplémentaire à votre compte.",
      twoFAOff: L === "en" ? "Disabled" : "Désactivée",
      twoFAHint:
        L === "en"
          ? "Enable 2FA to strengthen your account security."
          : "Activez la 2FA pour renforcer la sécurité de votre compte.",
      notifEmail: L === "en" ? "Email notifications" : "Notifications par email",
      notifEmailSub:
        L === "en" ? "Choose which emails you want to receive." : "Choisissez quels emails vous souhaitez recevoir.",
      n1: L === "en" ? "New matching offers" : "Nouvelles offres correspondantes",
      n1d:
        L === "en"
          ? "Get an email when an offer matches your profile."
          : "Recevez un email lorsqu'une offre matche votre profil.",
      n2: L === "en" ? "Application updates" : "Mises à jour de candidatures",
      n2d:
        L === "en"
          ? "Be notified when your application statuses change."
          : "Soyez notifié des changements de statut de vos candidatures.",
      n3: L === "en" ? "PopSkills newsletter" : "Newsletter PopSkills",
      n3d:
        L === "en"
          ? "Career tips, news and new features."
          : "Conseils carrière, actualités et nouvelles fonctionnalités.",
      visibility: L === "en" ? "Profile visibility" : "Visibilité du profil",
      visibilitySub:
        L === "en"
          ? "Control who can see your profile and your data."
          : "Contrôlez qui peut voir votre profil et vos données.",
      v1: L === "en" ? "Profile visible to recruiters" : "Profil visible par les recruteurs",
      v1d:
        L === "en"
          ? "Companies can view your profile in search results."
          : "Les entreprises peuvent consulter votre profil dans les résultats de recherche.",
      v2: L === "en" ? "Share data with companies" : "Partager les données avec les entreprises",
      v2d:
        L === "en"
          ? "Allow sharing detailed data with partner companies."
          : "Autoriser le partage de données détaillées avec les entreprises partenaires.",
      langTitle: L === "en" ? "Interface language" : "Langue de l'interface",
      langSub:
        L === "en" ? "Choose the display language for the platform." : "Choisissez la langue d'affichage de la plateforme.",
      fr: "Français",
      en: "English",
      stagesTitle: L === "en" ? "Internship areas" : "Zones de stage",
      stagesSub:
        L === "en"
          ? "Indicate cities or regions where you would like to do your internship."
          : "Indiquez les villes ou régions où vous souhaitez effectuer votre stage.",
      stagesPlaceholder:
        L === "en" ? "e.g. Paris, Lyon, remote…" : "ex. Paris, Lyon, télétravail…",
      stagesSave: L === "en" ? "Save areas" : "Enregistrer les zones",
      dangerTitle: L === "en" ? "Danger zone" : "Zone de danger",
      dangerSub:
        L === "en" ? "Irreversible actions concerning your account." : "Actions irréversibles concernant votre compte.",
      deactivateTitle: L === "en" ? "Deactivate account" : "Désactiver le compte",
      deactivateDesc:
        L === "en"
          ? "Your profile will be hidden from recruiters. You can reactivate it anytime."
          : "Votre profil sera masqué des recruteurs. Vous pourrez le réactiver à tout moment.",
      deactivateBtn: L === "en" ? "Deactivate" : "Désactiver",
      deleteTitle: L === "en" ? "Delete account permanently" : "Supprimer le compte définitivement",
      deleteDesc:
        L === "en"
          ? "All your data will be permanently deleted. This action cannot be undone."
          : "Toutes vos données seront supprimées de façon permanente. Cette action est irréversible.",
      deleteBtn: L === "en" ? "Delete account" : "Supprimer le compte",
      deleteConfirm:
        L === "en"
          ? "Account deletion must be requested through support for security reasons."
          : "La suppression définitive doit être demandée via le support pour des raisons de sécurité.",
    };
  }, [lang]);

  async function updateSetting(
    patch: NonNullable<Parameters<typeof patchStudent>[0]["student_settings"]>,
  ) {
    try {
      await patchStudent({ student_settings: patch });
      setSettings((prev) => ({
        ...prev,
        notifications: { ...prev.notifications, ...(patch.notifications ?? {}) },
        privacy: { ...prev.privacy, ...(patch.privacy ?? {}) },
        preferences: { ...prev.preferences, ...(patch.preferences ?? {}) },
        security: { ...prev.security, ...(patch.security ?? {}) },
        account: { ...prev.account, ...(patch.account ?? {}) },
        internship: { ...prev.internship, ...(patch.internship ?? {}) },
      }));
      setBanner(lang === "en" ? "Saved." : "Enregistré.");
      setTimeout(() => setBanner(null), 2500);
      router.refresh();
    } catch (e) {
      setBanner(e instanceof Error ? e.message : "Error");
    }
  }

  const isDeactivated = settings.account.status === "deactivated";

  return (
    <div className={`${urbanist.className} min-w-0 flex-1`}>
      <div className="mb-6 flex flex-col gap-4">
        <h1 className="text-2xl font-bold leading-[134%] tracking-normal text-[#14415F]">{copy.title}</h1>

        {isDeactivated ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <p>{copy.deactivatedBanner}</p>
            <button
              type="button"
              className="rounded-full bg-[#14415F] px-4 py-2 text-sm font-semibold text-white"
              onClick={() => updateSetting({ account: { status: "active" } })}
            >
              {copy.reactivate}
            </button>
          </div>
        ) : null}

        {banner ? (
          <p
            className={`text-sm ${banner === "Saved." || banner === "Enregistré." ? "text-emerald-700" : "text-red-600"}`}
          >
            {banner}
          </p>
        ) : null}

        <div
          className="inline-flex max-w-full flex-wrap gap-0.5 rounded-[28px] bg-[var(--surface-surface-tertiary,#F1F5F9)] p-1"
          style={{ backdropFilter: "blur(0px)" }}
        >
          {TABS.map(({ id, label }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`rounded-[28px] px-2 py-1 text-sm font-medium leading-[143%] transition ${
                  active
                    ? "bg-white text-[#14415F] shadow-[0px_2px_8px_0px_rgba(0,0,0,0.06)]"
                    : "bg-transparent text-[#71717A] hover:text-[#14415F]"
                }`}
              >
                {label[lang]}
              </button>
            );
          })}
        </div>
      </div>

      {tab === "compte" && (
        <CardShell
          iconBg="bg-[#E5F3FF]"
          title={copy.accountInfo}
          subtitle={copy.accountInfoSub}
          icon={
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
              <path
                d="M15.8332 17.5V15.8333C15.8332 14.9493 15.482 14.1014 14.8569 13.4763C14.2317 12.8512 13.3839 12.5 12.4998 12.5H7.49984C6.61578 12.5 5.76794 12.8512 5.14281 13.4763C4.51769 14.1014 4.1665 14.9493 4.1665 15.8333V17.5"
                stroke="#14415E"
                strokeWidth="1.66667"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M9.99984 9.16667C11.8408 9.16667 13.3332 7.67428 13.3332 5.83333C13.3332 3.99238 11.8408 2.5 9.99984 2.5C8.15889 2.5 6.6665 3.99238 6.6665 5.83333C6.6665 7.67428 8.15889 9.16667 9.99984 9.16667Z"
                stroke="#14415E"
                strokeWidth="1.66667"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          }
        >
          <InfoRow
            label={copy.fullName}
            value={displayName || "—"}
            smallIcon={
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
                <path
                  d="M9.33317 12.25V11.0833C9.33317 10.4645 9.08734 9.871 8.64975 9.43342C8.21217 8.99583 7.61868 8.75 6.99984 8.75H3.49984C2.881 8.75 2.28751 8.99583 1.84992 9.43342C1.41234 9.871 1.1665 10.4645 1.1665 11.0833V12.25"
                  stroke="#64748B"
                  strokeWidth="1.16667"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M5.24984 6.41667C6.5385 6.41667 7.58317 5.372 7.58317 4.08333C7.58317 2.79467 6.5385 1.75 5.24984 1.75C3.96117 1.75 2.9165 2.79467 2.9165 4.08333C2.9165 5.372 3.96117 6.41667 5.24984 6.41667Z"
                  stroke="#64748B"
                  strokeWidth="1.16667"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            }
          />
          <div className="h-px bg-[#E2E8F0]" />
          <InfoRow
            label={copy.email}
            value={accountEmail}
            href={accountEmail ? `mailto:${accountEmail}` : undefined}
            smallIcon={
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
                <path
                  d="M11.6665 2.3335H2.33317C1.68884 2.3335 1.1665 2.85583 1.1665 3.50016V10.5002C1.1665 11.1445 1.68884 11.6668 2.33317 11.6668H11.6665C12.3108 11.6668 12.8332 11.1445 12.8332 10.5002V3.50016C12.8332 2.85583 12.3108 2.3335 11.6665 2.3335Z"
                  stroke="#64748B"
                  strokeWidth="1.16667"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M12.8332 4.0835L7.60067 7.4085C7.42058 7.52133 7.21236 7.58117 6.99984 7.58117C6.78732 7.58117 6.5791 7.52133 6.399 7.4085L1.1665 4.0835"
                  stroke="#64748B"
                  strokeWidth="1.16667"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            }
          />
          <div className="h-px bg-[#E2E8F0]" />
          <InfoRow
            label={copy.phone}
            value={profile.phone || "—"}
            smallIcon={
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
                <path
                  d="M12.8333 9.86989V11.6199C12.834 11.7824 12.8007 11.9432 12.7356 12.092C12.6705 12.2409 12.5751 12.3745 12.4554 12.4843C12.3357 12.5941 12.1943 12.6778 12.0404 12.7298C11.8865 12.7819 11.7235 12.8012 11.5617 12.7866C9.76665 12.5915 8.04242 11.9781 6.5275 10.9957C5.11807 10.1001 3.92311 8.90516 3.0275 7.49573C2.04166 5.97393 1.42814 4.24131 1.23667 2.43823C1.22209 2.27692 1.24126 2.11434 1.29296 1.96084C1.34466 1.80735 1.42775 1.6663 1.53695 1.54667C1.64615 1.42705 1.77905 1.33147 1.92721 1.26603C2.07537 1.20059 2.23553 1.16671 2.3975 1.16656H4.1475C4.4306 1.16377 4.70505 1.26402 4.9197 1.44862C5.13434 1.63322 5.27455 1.88957 5.31417 2.16989C5.38803 2.72993 5.52501 3.27982 5.7225 3.80906C5.80099 4.01785 5.81797 4.24476 5.77145 4.46291C5.72492 4.68105 5.61684 4.88129 5.46 5.03989L4.71917 5.78073C5.54958 7.24113 6.75877 8.45032 8.21917 9.28073L8.96 8.53989C9.1186 8.38306 9.31884 8.27497 9.53699 8.22845C9.75513 8.18192 9.98205 8.19891 10.1908 8.27739C10.7201 8.47488 11.27 8.61186 11.83 8.68573C12.1134 8.7257 12.3722 8.86843 12.5571 9.08677C12.7421 9.3051 12.8404 9.58381 12.8333 9.86989Z"
                  stroke="#64748B"
                  strokeWidth="1.16667"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            }
          />
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={() => setModalAccount(true)}
              className="inline-flex items-center gap-2 rounded-full bg-[#14415F] px-4 py-2 text-sm font-semibold text-white"
            >
              <svg width="13" height="13" viewBox="0 0 13 13" fill="none" aria-hidden>
                <path
                  d="M11.4694 3.68971C11.7558 3.4034 11.9167 3.01505 11.9167 2.61009C11.9168 2.20514 11.756 1.81674 11.4696 1.53036C11.1833 1.24398 10.795 1.08306 10.39 1.08301C9.98507 1.08296 9.59668 1.24378 9.31029 1.53009L2.08121 8.7608C1.95545 8.88619 1.86244 9.04059 1.81038 9.21038L1.09484 11.5677C1.08084 11.6146 1.07978 11.6643 1.09178 11.7117C1.10377 11.7591 1.12838 11.8024 1.16298 11.8369C1.19757 11.8715 1.24088 11.896 1.2883 11.9079C1.33571 11.9198 1.38547 11.9187 1.43229 11.9046L3.79017 11.1896C3.9598 11.138 4.11418 11.0456 4.23975 10.9204L11.4694 3.68971Z"
                  stroke="white"
                  strokeWidth="1.08333"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path d="M8.125 2.7085L10.2917 4.87516" stroke="white" strokeWidth="1.08333" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {copy.editInfo}
            </button>
          </div>
        </CardShell>
      )}

      {tab === "securite" && (
        <div className="flex flex-col gap-3">
          <CardShell
            iconBg="bg-[#ECFDF5]"
            title={copy.password}
            subtitle={copy.passwordSub}
            icon={
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
                <path
                  d="M15.8333 9.1665H4.16667C3.24619 9.1665 2.5 9.9127 2.5 10.8332V16.6665C2.5 17.587 3.24619 18.3332 4.16667 18.3332H15.8333C16.7538 18.3332 17.5 17.587 17.5 16.6665V10.8332C17.5 9.9127 16.7538 9.1665 15.8333 9.1665Z"
                  stroke="#047857"
                  strokeWidth="1.66667"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M5.8335 9.1665V5.83317C5.8335 4.7281 6.27248 3.66829 7.05388 2.88689C7.83529 2.10549 8.89509 1.6665 10.0002 1.6665C11.1052 1.6665 12.165 2.10549 12.9464 2.88689C13.7278 3.66829 14.1668 4.7281 14.1668 5.83317V9.1665"
                  stroke="#047857"
                  strokeWidth="1.66667"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            }
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="flex size-8 items-center justify-center rounded-lg bg-[#F1F5F9]">
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
                    <path
                      d="M11.0833 6.4165H2.91667C2.27233 6.4165 1.75 6.93884 1.75 7.58317V11.6665C1.75 12.3108 2.27233 12.8332 2.91667 12.8332H11.0833C11.7277 12.8332 12.25 12.3108 12.25 11.6665V7.58317C12.25 6.93884 11.7277 6.4165 11.0833 6.4165Z"
                      stroke="#64748B"
                      strokeWidth="1.16667"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M4.0835 6.4165V4.08317C4.0835 3.30962 4.39079 2.56776 4.93777 2.02078C5.48475 1.47379 6.22661 1.1665 7.00016 1.1665C7.77371 1.1665 8.51558 1.47379 9.06256 2.02078C9.60954 2.56776 9.91683 3.30962 9.91683 4.08317V6.4165"
                      stroke="#64748B"
                      strokeWidth="1.16667"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-medium text-[#1E293B]">{copy.masked}</p>
                  <p className="text-xs text-[#64748B]">{formatPasswordAge(settings.security.passwordUpdatedAt, lang)}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalPassword(true)}
                className="shrink-0 self-start rounded-full bg-[#14415F] px-4 py-2 text-sm font-semibold text-white sm:self-center"
              >
                {copy.changePassword}
              </button>
            </div>
          </CardShell>

          <CardShell
            iconBg="bg-[#E5F3FF]"
            title={copy.twoFA}
            subtitle={copy.twoFASub}
            icon={
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
                <path
                  d="M14.1665 1.6665H5.83317C4.9127 1.6665 4.1665 2.4127 4.1665 3.33317V16.6665C4.1665 17.587 4.9127 18.3332 5.83317 18.3332H14.1665C15.087 18.3332 15.8332 17.587 15.8332 16.6665V3.33317C15.8332 2.4127 15.087 1.6665 14.1665 1.6665Z"
                  stroke="#2399D4"
                  strokeWidth="1.66667"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path d="M10 15H10.0083" stroke="#2399D4" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            }
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="flex size-8 items-center justify-center rounded-lg bg-[#F1F5F9]">
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
                    <path
                      d="M11.6668 7.58343C11.6668 10.5001 9.62516 11.9584 7.1985 12.8043C7.07142 12.8473 6.93339 12.8453 6.80766 12.7984C4.37516 11.9584 2.3335 10.5001 2.3335 7.58343V3.5001C2.3335 3.34539 2.39495 3.19702 2.50435 3.08762C2.61375 2.97822 2.76212 2.91677 2.91683 2.91677C4.0835 2.91677 5.54183 2.21677 6.55683 1.3301C6.68041 1.22452 6.83762 1.1665 7.00016 1.1665C7.16271 1.1665 7.31991 1.22452 7.4435 1.3301C8.46433 2.2226 9.91683 2.91677 11.0835 2.91677C11.2382 2.91677 11.3866 2.97822 11.496 3.08762C11.6054 3.19702 11.6668 3.34539 11.6668 3.5001V7.58343Z"
                      stroke="#64748B"
                      strokeWidth="1.16667"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-medium text-[#1E293B]">{copy.twoFAOff}</p>
                  <p className="text-xs text-[#64748B]">{copy.twoFAHint}</p>
                </div>
              </div>
              <ToggleRow
                on={settings.security.twoFactorEnabled}
                onChange={(v) => updateSetting({ security: { twoFactorEnabled: v } })}
              />
            </div>
          </CardShell>
        </div>
      )}

      {tab === "notifications" && (
        <CardShell
          iconBg="bg-[#E5F3FF]"
          title={copy.notifEmail}
          subtitle={copy.notifEmailSub}
          icon={
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
              <path
                d="M16.6667 3.3335H3.33341C2.41294 3.3335 1.66675 4.07969 1.66675 5.00016V15.0002C1.66675 15.9206 2.41294 16.6668 3.33341 16.6668H16.6667C17.5872 16.6668 18.3334 15.9206 18.3334 15.0002V5.00016C18.3334 4.07969 17.5872 3.3335 16.6667 3.3335Z"
                stroke="#2399D4"
                strokeWidth="1.66667"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M18.3334 5.8335L10.8584 10.5835C10.6011 10.7447 10.3037 10.8302 10.0001 10.8302C9.69648 10.8302 9.39902 10.7447 9.14175 10.5835L1.66675 5.8335"
                stroke="#2399D4"
                strokeWidth="1.66667"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          }
        >
          {(
            [
              ["matchingOffers", copy.n1, copy.n1d],
              ["applicationUpdates", copy.n2, copy.n2d],
              ["newsletter", copy.n3, copy.n3d],
            ] as const
          ).map(([key, title, desc], i) => (
            <div key={key}>
              {i > 0 ? <div className="my-4 h-px bg-[#E2E8F0]" /> : null}
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium leading-[21px] text-[#1E293B]">{title}</p>
                  <p className="mt-0.5 text-xs font-normal leading-[18px] text-[#64748B]">{desc}</p>
                </div>
                <ToggleRow
                  on={settings.notifications[key]}
                  onChange={(v) => updateSetting({ notifications: { [key]: v } })}
                />
              </div>
            </div>
          ))}
        </CardShell>
      )}

      {tab === "confidentialite" && (
        <CardShell
          iconBg="bg-[#F3E8FF]"
          title={copy.visibility}
          subtitle={copy.visibilitySub}
          icon={
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
              <path
                d="M1.71835 10.2898C1.6489 10.1027 1.6489 9.89691 1.71835 9.70981C2.39476 8.06969 3.54294 6.66735 5.01732 5.68056C6.4917 4.69378 8.22588 4.16699 10 4.16699C11.7741 4.16699 13.5083 4.69378 14.9827 5.68056C16.4571 6.66735 17.6053 8.06969 18.2817 9.70981C18.3511 9.89691 18.3511 10.1027 18.2817 10.2898C17.6053 11.9299 16.4571 13.3323 14.9827 14.3191C13.5083 15.3058 11.7741 15.8326 10 15.8326C8.22588 15.8326 6.4917 15.3058 5.01732 14.3191C3.54294 13.3323 2.39476 11.9299 1.71835 10.2898Z"
                stroke="#7C3AED"
                strokeWidth="1.66667"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M10 12.5C11.3807 12.5 12.5 11.3807 12.5 10C12.5 8.61929 11.3807 7.5 10 7.5C8.61929 7.5 7.5 8.61929 7.5 10C7.5 11.3807 8.61929 12.5 10 12.5Z"
                stroke="#7C3AED"
                strokeWidth="1.66667"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          }
        >
          {(
            [
              ["profileVisibleToRecruiters", copy.v1, copy.v1d],
              ["shareDataWithCompanies", copy.v2, copy.v2d],
            ] as const
          ).map(([key, title, desc], i) => (
            <div key={key}>
              {i > 0 ? <div className="my-4 h-px bg-[#E2E8F0]" /> : null}
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium leading-[21px] text-[#1E293B]">{title}</p>
                  <p className="mt-0.5 text-xs font-normal leading-[18px] text-[#64748B]">{desc}</p>
                </div>
                <ToggleRow on={settings.privacy[key]} onChange={(v) => updateSetting({ privacy: { [key]: v } })} />
              </div>
            </div>
          ))}
        </CardShell>
      )}

      {tab === "preferences" && (
        <CardShell
          iconBg="bg-[#FFF7ED]"
          title={copy.langTitle}
          subtitle={copy.langSub}
          icon={
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
              <path
                d="M10 18.3332C14.6024 18.3332 18.3333 14.6022 18.3333 9.99984C18.3333 5.39746 14.6024 1.6665 10 1.6665C5.39763 1.6665 1.66667 5.39746 1.66667 9.99984C1.66667 14.6022 5.39763 18.3332 10 18.3332Z"
                stroke="#F99207"
                strokeWidth="1.66667"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M10 1.6665C7.8602 3.9133 6.66667 6.89712 6.66667 9.99984C6.66667 13.1026 7.8602 16.0864 10 18.3332C12.1398 16.0864 13.3333 13.1026 13.3333 9.99984C13.3333 6.89712 12.1398 3.9133 10 1.6665Z"
                stroke="#F99207"
                strokeWidth="1.66667"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path d="M1.66667 10H18.3333" stroke="#F99207" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          }
        >
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={async () => {
                await updateSetting({ preferences: { uiLocale: "fr" } });
                if (locale !== "fr") router.replace(`/fr/parcours/etudiant/parametres?tab=preferences`);
              }}
              className={`inline-flex items-center gap-2 rounded-full border-[1.5px] px-4 py-2.5 text-sm font-semibold ${
                settings.preferences.uiLocale === "fr"
                  ? "border-[#2399D4] bg-[#E5F3FF] text-[#14415E]"
                  : "border-transparent bg-[#F4F4F5] text-[#64748B]"
              }`}
            >
              <span aria-hidden>🇫🇷</span>
              {copy.fr}
              {settings.preferences.uiLocale === "fr" ? (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
                  <path d="M13.5 4.5L6 12L2.5 8.5" stroke="#14415E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : null}
            </button>
            <button
              type="button"
              onClick={async () => {
                await updateSetting({ preferences: { uiLocale: "en" } });
                if (locale !== "en") router.replace(`/en/parcours/etudiant/parametres?tab=preferences`);
              }}
              className={`inline-flex items-center gap-2 rounded-full border-[1.5px] px-4 py-2.5 text-sm font-semibold ${
                settings.preferences.uiLocale === "en"
                  ? "border-[#2399D4] bg-[#E5F3FF] text-[#14415E]"
                  : "border-transparent bg-[#F4F4F5] text-[#64748B]"
              }`}
            >
              <span aria-hidden>🇬🇧</span>
              {copy.en}
              {settings.preferences.uiLocale === "en" ? (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
                  <path d="M13.5 4.5L6 12L2.5 8.5" stroke="#14415E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : null}
            </button>
          </div>
          <p className="mt-3 text-xs text-[#64748B]">
            {lang === "en" ? (
              <>
                UI language is also driven by the URL (<Link className="text-[#2399D4] underline" href="/en/parcours/etudiant/parametres">/en/…</Link> or{" "}
                <Link className="text-[#2399D4] underline" href="/fr/parcours/etudiant/parametres">/fr/…</Link>
                ).
              </>
            ) : (
              <>
                La langue suit aussi l’URL (<Link className="text-[#2399D4] underline" href="/fr/parcours/etudiant/parametres">/fr/…</Link> ou{" "}
                <Link className="text-[#2399D4] underline" href="/en/parcours/etudiant/parametres">/en/…</Link>
                ).
              </>
            )}
          </p>
        </CardShell>
      )}

      {tab === "stages" && (
        <CardShell
          iconBg="bg-[#E5F3FF]"
          title={copy.stagesTitle}
          subtitle={copy.stagesSub}
          icon={
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
              <path
                d="M3.3335 8.33317H16.6668M3.3335 8.33317C3.3335 7.4127 4.07969 6.6665 5.00016 6.6665H15.0002C15.9206 6.6665 16.6668 7.4127 16.6668 8.33317V15.8332C16.6668 16.7536 15.9206 17.4998 15.0002 17.4998H5.00016C4.07969 17.4998 3.3335 16.7536 3.3335 15.8332V8.33317Z"
                stroke="#2399D4"
                strokeWidth="1.66667"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M6.6665 6.6665V5.83317C6.6665 5.39114 6.8421 4.96721 7.15466 4.65466C7.46721 4.3421 7.89114 4.1665 8.33317 4.1665H11.6665C12.1085 4.1665 12.5325 4.3421 12.845 4.65466C13.1576 4.96721 13.3332 5.39114 13.3332 5.83317V6.6665"
                stroke="#2399D4"
                strokeWidth="1.66667"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          }
        >
          <label className="block">
            <textarea
              className="min-h-[120px] w-full rounded-lg border border-[#DEDEE0] bg-[#F8FAFC] px-3 py-2.5 text-sm text-[#1E293B] outline-none focus:border-[#2399D4] focus:ring-2 focus:ring-[#2399D4]/30"
              placeholder={copy.stagesPlaceholder}
              value={settings.internship.preferredZones}
              onChange={(e) =>
                setSettings((s) => ({
                  ...s,
                  internship: { ...s.internship, preferredZones: e.target.value },
                }))
              }
            />
          </label>
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={() => void updateSetting({ internship: { preferredZones: settings.internship.preferredZones } })}
              className="rounded-full bg-[#14415F] px-4 py-2 text-sm font-semibold text-white"
            >
              {copy.stagesSave}
            </button>
          </div>
        </CardShell>
      )}

      {tab === "danger" && (
        <CardShell
          iconBg="bg-[#FF6464]/10"
          title={copy.dangerTitle}
          subtitle={copy.dangerSub}
          icon={
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
              <path
                d="M18.1083 14.9999L11.4416 3.33319C11.2962 3.0767 11.0854 2.86335 10.8307 2.71492C10.576 2.56649 10.2864 2.48828 9.99161 2.48828C9.69678 2.48828 9.40724 2.56649 9.1525 2.71492C8.89777 2.86335 8.68697 3.0767 8.54161 3.33319L1.87494 14.9999C1.72801 15.2543 1.65096 15.5431 1.65162 15.837C1.65227 16.1308 1.73059 16.4192 1.87865 16.673C2.0267 16.9269 2.23923 17.137 2.49469 17.2822C2.75014 17.4274 3.03945 17.5025 3.33327 17.4999H16.6666C16.959 17.4996 17.2462 17.4223 17.4993 17.2759C17.7525 17.1295 17.9626 16.9191 18.1087 16.6658C18.2548 16.4125 18.3316 16.1252 18.3316 15.8328C18.3315 15.5404 18.2545 15.2531 18.1083 14.9999Z"
                stroke="#FF6464"
                strokeWidth="1.66667"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path d="M10 7.5V10.8333" stroke="#FF6464" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M10 14.1665H10.0083" stroke="#FF6464" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          }
        >
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="max-w-xl">
              <p className="text-sm font-semibold text-[#1E293B]">{copy.deactivateTitle}</p>
              <p className="mt-1 text-xs leading-[18px] text-[#64748B]">{copy.deactivateDesc}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (window.confirm(lang === "en" ? "Deactivate your account?" : "Désactiver votre compte ?")) {
                  void updateSetting({ account: { status: "deactivated" } });
                }
              }}
              className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border-[1.5px] border-[#CBD5E1] bg-white px-4 py-2 text-sm font-medium text-[#1E293B]"
            >
              <svg width="13" height="13" viewBox="0 0 13 13" fill="none" aria-hidden>
                <path
                  d="M5.81372 2.74939C7.07547 2.59903 8.35176 2.86575 9.44769 3.50884C10.5436 4.15192 11.399 5.13602 11.8831 6.31085C11.9282 6.43246 11.9282 6.56624 11.8831 6.68785C11.684 7.17047 11.421 7.62413 11.1009 8.0366"
                  stroke="#1E293B"
                  strokeWidth="1.08333"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M7.62891 7.66884C7.32243 7.96485 6.91195 8.12864 6.48588 8.12494C6.05981 8.12124 5.65224 7.95034 5.35095 7.64905C5.04966 7.34776 4.87876 6.94019 4.87506 6.51412C4.87136 6.08805 5.03515 5.67757 5.33116 5.37109"
                  stroke="#1E293B"
                  strokeWidth="1.08333"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M9.46774 9.4788C8.74921 9.90442 7.94753 10.1705 7.1171 10.259C6.28667 10.3475 5.44692 10.2563 4.65483 9.99169C3.86274 9.72704 3.13684 9.29511 2.5264 8.7252C1.91595 8.15529 1.43523 7.46074 1.11686 6.68867C1.07172 6.56706 1.07172 6.43328 1.11686 6.31167C1.59712 5.14701 2.44215 4.16951 3.52511 3.52588"
                  stroke="#1E293B"
                  strokeWidth="1.08333"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path d="M1.08325 1.0835L11.9166 11.9168" stroke="#1E293B" strokeWidth="1.08333" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {copy.deactivateBtn}
            </button>
          </div>

          <div className="my-6 h-px bg-[#E2E8F0]" />

          <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="max-w-xl">
              <p className="text-sm font-semibold text-[#FF6464]">{copy.deleteTitle}</p>
              <p className="mt-1 text-xs leading-[18px] text-[#64748B]">{copy.deleteDesc}</p>
            </div>
            <button
              type="button"
              onClick={() => window.alert(copy.deleteConfirm)}
              className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-[#FF6464] px-4 py-2 text-sm font-semibold text-white"
            >
              <svg width="13" height="13" viewBox="0 0 13 13" fill="none" aria-hidden>
                <path d="M1.625 3.25H11.375" stroke="white" strokeWidth="1.08333" strokeLinecap="round" strokeLinejoin="round" />
                <path
                  d="M10.2916 3.25V10.8333C10.2916 11.375 9.74992 11.9167 9.20825 11.9167H3.79159C3.24992 11.9167 2.70825 11.375 2.70825 10.8333V3.25"
                  stroke="white"
                  strokeWidth="1.08333"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M4.33325 3.25016V2.16683C4.33325 1.62516 4.87492 1.0835 5.41659 1.0835H7.58325C8.12492 1.0835 8.66659 1.62516 8.66659 2.16683V3.25016"
                  stroke="white"
                  strokeWidth="1.08333"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path d="M5.41675 5.9585V9.2085" stroke="white" strokeWidth="1.08333" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M7.58325 5.9585V9.2085" stroke="white" strokeWidth="1.08333" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {copy.deleteBtn}
            </button>
          </div>
        </CardShell>
      )}

      <EditStudentAccountModal
        open={modalAccount}
        onClose={() => setModalAccount(false)}
        lang={lang}
        initialFullName={displayName}
        initialEmail={accountEmail}
        initialPhone={profile.phone}
        onSaved={({ fullName, email, phone }) => {
          setDisplayName(fullName);
          setAccountEmail(email);
          setProfile((p) => ({ ...p, phone }));
          router.refresh();
        }}
      />
      <ChangePasswordModal
        open={modalPassword}
        onClose={() => setModalPassword(false)}
        lang={lang}
        userEmail={accountEmail}
        onPasswordChanged={() => {
          setSettings((s) => ({
            ...s,
            security: { ...s.security, passwordUpdatedAt: new Date().toISOString() },
          }));
          router.refresh();
        }}
        persistPasswordTimestamp={async (iso) => {
          await patchStudent({
            student_settings: {
              security: { passwordUpdatedAt: iso },
            },
          });
        }}
      />
    </div>
  );
}
