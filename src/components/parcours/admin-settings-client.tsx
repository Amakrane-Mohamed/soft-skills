"use client";

import { Urbanist } from "next/font/google";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useId, useMemo, useState, type ReactNode } from "react";
import { type AdminSettingsTabId, parseAdminSettingsTab } from "@/lib/admin-settings-tabs";
import type { AdminSettings } from "@/lib/admin/admin-settings";
import { EMPTY_ADMIN_SETTINGS } from "@/lib/admin/admin-settings";
import { ADMIN_PASSWORD_RULE } from "@/lib/admin/admin-password";
import { DashboardSidebarAvatar } from "@/components/ui/dashboard-sidebar-avatar";
import { settingsModalFieldClassName } from "@/lib/form-field-styles";

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

type Locale = "fr" | "en";

const modalFieldClassName = settingsModalFieldClassName;

async function patchAdminProfile(body: {
  fullName?: string;
  phone?: string;
  settings?: Partial<{
    notifications: Partial<AdminSettings["notifications"]>;
    privacy: Partial<AdminSettings["privacy"]>;
    preferences: Partial<AdminSettings["preferences"]>;
    security: Partial<AdminSettings["security"]>;
  }>;
}) {
  const res = await fetch("/api/admin/profile", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await res.json().catch(() => ({}))) as {
    error?: string;
    fullName?: string;
    phone?: string;
    settings?: AdminSettings;
  };
  if (!res.ok) throw new Error(data.error ?? "Request failed");
  return data;
}

async function loadAdminProfile() {
  const res = await fetch("/api/admin/profile");
  const data = (await res.json().catch(() => ({}))) as {
    error?: string;
    fullName?: string;
    email?: string;
    phone?: string;
    settings?: AdminSettings;
  };
  if (!res.ok) throw new Error(data.error ?? "load_failed");
  return data;
}

function displayNameFromEmail(email: string): string {
  const local = email.split("@")[0] ?? "admin";
  const cleaned = local.replace(/[._-]+/g, " ").trim();
  return cleaned
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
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
  className = "",
}: {
  iconBg: string;
  icon: ReactNode;
  title: string;
  subtitle: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-sm ${className}`}>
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

function IconPulse() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path
        d="M18.3332 10.0001H16.2665C15.9023 9.9993 15.5479 10.1178 15.2574 10.3376C14.967 10.5573 14.7565 10.8661 14.6582 11.2167L12.6998 18.1834C12.6872 18.2267 12.6609 18.2647 12.6248 18.2917C12.5888 18.3188 12.5449 18.3334 12.4998 18.3334C12.4548 18.3334 12.4109 18.3188 12.3748 18.2917C12.3388 18.2647 12.3125 18.2267 12.2998 18.1834L7.69984 1.81675C7.68722 1.77347 7.6609 1.73546 7.62484 1.70841C7.58878 1.68137 7.54491 1.66675 7.49984 1.66675C7.45476 1.66675 7.4109 1.68137 7.37484 1.70841C7.33878 1.73546 7.31246 1.77347 7.29984 1.81675L5.3415 8.78341C5.24356 9.13271 5.03432 9.44051 4.74556 9.66009C4.45679 9.87967 4.10427 9.99904 3.7415 10.0001H1.6665"
        stroke="#7C3AED"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconUsersAdd() {
  return (
    <svg width="13" height="13" viewBox="0 0 13 13" fill="none" aria-hidden>
      <path
        d="M8.66668 11.375V10.2917C8.66668 9.71703 8.4384 9.16593 8.03208 8.7596C7.62575 8.35327 7.07465 8.125 6.50001 8.125H3.25001C2.67537 8.125 2.12427 8.35327 1.71795 8.7596C1.31162 9.16593 1.08334 9.71703 1.08334 10.2917V11.375"
        stroke="white"
        strokeWidth="1.08333"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.87501 5.95833C6.07163 5.95833 7.04168 4.98828 7.04168 3.79167C7.04168 2.59505 6.07163 1.625 4.87501 1.625C3.67839 1.625 2.70834 2.59505 2.70834 3.79167C2.70834 4.98828 3.67839 5.95833 4.87501 5.95833Z"
        stroke="white"
        strokeWidth="1.08333"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.9167 11.3749V10.2916C11.9163 9.8115 11.7565 9.34515 11.4624 8.96573C11.1683 8.58632 10.7565 8.31533 10.2917 8.19531"
        stroke="white"
        strokeWidth="1.08333"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.66666 1.69531C9.13271 1.81464 9.5458 2.08569 9.84079 2.46573C10.1358 2.84577 10.2959 3.31318 10.2959 3.79427C10.2959 4.27536 10.1358 4.74277 9.84079 5.12281C9.5458 5.50285 9.13271 5.7739 8.66666 5.89323"
        stroke="white"
        strokeWidth="1.08333"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconTrash12() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
      <path d="M1.5 3H10.5" stroke="#64748B" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M9.5 3V10C9.5 10.5 9 11 8.5 11H3.5C3 11 2.5 10.5 2.5 10V3"
        stroke="#64748B"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M4 3V2C4 1.5 4.5 1 5 1H7C7.5 1 8 1.5 8 2V3" stroke="#64748B" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5 5.5V8.5" stroke="#64748B" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M7 5.5V8.5" stroke="#64748B" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconUsersPurple() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path
        d="M13.3333 17.5V15.8333C13.3333 14.9493 12.9821 14.1014 12.357 13.4763C11.7319 12.8512 10.8841 12.5 10 12.5H5C4.11595 12.5 3.2681 12.8512 2.64298 13.4763C2.01786 14.1014 1.66667 14.9493 1.66667 15.8333V17.5"
        stroke="#7C3AED"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.5 9.16667C9.34095 9.16667 10.8333 7.67428 10.8333 5.83333C10.8333 3.99238 9.34095 2.5 7.5 2.5C5.65905 2.5 4.16667 3.99238 4.16667 5.83333C4.16667 7.67428 5.65905 9.16667 7.5 9.16667Z"
        stroke="#7C3AED"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M18.3333 17.4999V15.8333C18.3329 15.0948 18.08 14.3783 17.6249 13.8049C17.1699 13.2316 16.5415 12.8398 15.8333 12.6999"
        stroke="#7C3AED"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13.3333 2.69922C14.0416 2.83906 14.67 3.23089 15.125 3.80422C15.5801 4.37756 15.833 5.09411 15.8333 5.83268C15.8333 6.57126 15.5804 7.28781 15.1254 7.86114C14.6703 8.43448 14.0419 8.82631 13.3336 8.96615"
        stroke="#7C3AED"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

type AuditTone = "success" | "danger" | "warning" | "info" | "neutral";

type AuditRow = {
  tone: AuditTone;
  actionFr: string;
  actionEn: string;
  entityFr: string;
  entityEn: string;
  entityClass: string;
  metaFr: string;
  metaEn: string;
};

const AUDIT_ROWS: AuditRow[] = [
  {
    tone: "success",
    actionFr: "Candidat validé",
    actionEn: "Candidate approved",
    entityFr: "Marie Laurent",
    entityEn: "Marie Laurent",
    entityClass: "bg-[#ECFDF5] text-[#047857]",
    metaFr: "par Admin Principal — 07/03/2026 14:32",
    metaEn: "by Admin Principal — 03/07/2026 2:32 PM",
  },
  {
    tone: "danger",
    actionFr: "Entreprise rejetée",
    actionEn: "Company rejected",
    entityFr: "CloudNine",
    entityEn: "CloudNine",
    entityClass: "bg-[#FFDFDF] text-[#C80D0D]",
    metaFr: "par Admin Principal — 06/03/2026 09:15",
    metaEn: "by Admin Principal — 03/06/2026 9:15 AM",
  },
  {
    tone: "warning",
    actionFr: "Mot de passe modifié",
    actionEn: "Password changed",
    entityFr: "Compte admin",
    entityEn: "Admin account",
    entityClass: "bg-[#FFF1C6] text-[#B74906]",
    metaFr: "par Sophie Martin — 05/03/2026 18:40",
    metaEn: "by Sophie Martin — 03/05/2026 6:40 PM",
  },
  {
    tone: "info",
    actionFr: "Offre modérée",
    actionEn: "Offer moderated",
    entityFr: "UX Designer — Acme Corp",
    entityEn: "UX Designer — Acme Corp",
    entityClass: "bg-[#E5F3FF] text-[#14415F]",
    metaFr: "par Admin Principal — 04/03/2026 11:02",
    metaEn: "by Admin Principal — 03/04/2026 11:02 AM",
  },
  {
    tone: "neutral",
    actionFr: "Nouveau membre ajouté",
    actionEn: "New member added",
    entityFr: "Lucas Bernard",
    entityEn: "Lucas Bernard",
    entityClass: "bg-[#F1F5F9] text-[#64748B]",
    metaFr: "par Admin Principal — 02/03/2026 16:20",
    metaEn: "by Admin Principal — 03/02/2026 4:20 PM",
  },
];

const DOT: Record<AuditTone, string> = {
  success: "bg-[#047857]",
  danger: "bg-[#C80D0D]",
  warning: "bg-[#B74906]",
  info: "bg-[#2399D4]",
  neutral: "bg-[#94A3B8]",
};

const ACTION_PILL: Record<AuditTone, string> = {
  success: "bg-[#ECFDF5] text-[#047857]",
  danger: "bg-[#FFDFDF] text-[#C80D0D]",
  warning: "bg-[#FFF1C6] text-[#B74906]",
  info: "bg-[#E5F3FF] text-[#14415F]",
  neutral: "bg-[#F1F5F9] text-[#64748B]",
};

type TeamRole = "super" | "moderator" | "manager";

type TeamMember = {
  id: string;
  initials: string;
  name: string;
  email: string;
  avatarUrl: string;
  statusFr: string;
  statusEn: string;
  role: TeamRole;
  loginReady: boolean;
  isYou?: boolean;
  avatarBg?: string;
};

const TABS: { id: AdminSettingsTabId; label: Record<Locale, string> }[] = [
  { id: "compte", label: { fr: "Mon compte", en: "My account" } },
  { id: "securite", label: { fr: "Sécurité", en: "Security" } },
  { id: "notifications", label: { fr: "Notifications", en: "Notifications" } },
  { id: "confidentialite", label: { fr: "Confidentialité", en: "Privacy" } },
  { id: "equipe", label: { fr: "Rôles & équipe", en: "Roles & team" } },
  { id: "preferences", label: { fr: "Préférences", en: "Preferences" } },
];

export function AdminSettingsClient({ locale, sessionEmail }: { locale: string; sessionEmail: string }) {
  const lang: Locale = locale === "en" ? "en" : "fr";
  const router = useRouter();
  const searchParams = useSearchParams();
  const tab = useMemo(() => parseAdminSettingsTab(searchParams.get("tab") ?? undefined), [searchParams]);

  const [displayName, setDisplayName] = useState(() => displayNameFromEmail(sessionEmail));
  const [accountEmail, setAccountEmail] = useState(sessionEmail);
  const [phone, setPhone] = useState("");
  const [settings, setSettings] = useState<AdminSettings>(EMPTY_ADMIN_SETTINGS);
  const [profileLoading, setProfileLoading] = useState(true);
  const [banner, setBanner] = useState<string | null>(null);

  const [team, setTeam] = useState<TeamMember[]>([]);
  const [teamLoading, setTeamLoading] = useState(false);
  const [teamError, setTeamError] = useState<string | null>(null);

  const [modalAccount, setModalAccount] = useState(false);
  const [modalPassword, setModalPassword] = useState(false);
  const [modalAddMember, setModalAddMember] = useState(false);
  const [setPasswordMember, setSetPasswordMember] = useState<TeamMember | null>(null);

  useEffect(() => {
    setAccountEmail(sessionEmail);
    setDisplayName(displayNameFromEmail(sessionEmail));
  }, [sessionEmail]);

  const loadProfile = useCallback(async () => {
    setProfileLoading(true);
    try {
      const data = await loadAdminProfile();
      if (data.fullName) setDisplayName(data.fullName);
      if (data.email) setAccountEmail(data.email);
      if (typeof data.phone === "string") setPhone(data.phone);
      if (data.settings) setSettings(data.settings);
    } catch {
      /* keep session defaults */
    } finally {
      setProfileLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  const loadTeam = useCallback(async () => {
    setTeamLoading(true);
    setTeamError(null);
    try {
      const res = await fetch("/api/admin/team");
      const data = (await res.json()) as { members?: TeamMember[]; error?: string };
      if (!res.ok) {
        setTeamError(data.error ?? "load_failed");
        setTeam([]);
        return;
      }
      setTeam(data.members ?? []);
    } catch {
      setTeamError("load_failed");
      setTeam([]);
    } finally {
      setTeamLoading(false);
    }
  }, []);

  useEffect(() => {
    if (tab === "equipe") void loadTeam();
  }, [tab, loadTeam]);

  const setTab = useCallback(
    (id: AdminSettingsTabId) => {
      const q = new URLSearchParams(searchParams.toString());
      q.set("tab", id);
      router.replace(`/${locale}/parcours/admin/parametres?${q.toString()}`);
    },
    [locale, router, searchParams],
  );

  const t = useMemo(() => {
    const L = lang;
    return {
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
      auditTitle: L === "en" ? "Audit log" : "Journal d'audit",
      auditSub:
        L === "en"
          ? "History of administrative actions on the platform."
          : "Historique des actions administratives sur la plateforme.",
      notifTitle: L === "en" ? "Email notifications" : "Notifications par email",
      notifSub: L === "en" ? "Choose which emails you want to receive." : "Choisissez quels emails vous souhaitez recevoir.",
      n1: L === "en" ? "New candidate registered" : "Nouveau candidat inscrit",
      n1d:
        L === "en"
          ? "Receive an email for each new candidate registration."
          : "Recevez un email à chaque nouvelle inscription candidat.",
      n2: L === "en" ? "New company request" : "Nouvelle demande entreprise",
      n2d: L === "en" ? "Notification for each contract onboarding request." : "Notification pour chaque demande de contractualisation.",
      n3: L === "en" ? "Weekly report" : "Rapport hebdomadaire",
      n3d: L === "en" ? "Receive a summary of statistics every Monday." : "Recevez un résumé des statistiques chaque lundi.",
      visibility: L === "en" ? "Sensitive data" : "Données sensibles",
      visibilitySub:
        L === "en" ? "Control how administrative data is displayed." : "Contrôlez l'affichage des données administratives.",
      v1: L === "en" ? "Show full audit details" : "Afficher le détail complet du journal",
      v1d: L === "en" ? "Include entity names in exportable logs." : "Inclure les noms d'entités dans les journaux exportables.",
      v2: L === "en" ? "Mask personal emails in lists" : "Masquer les emails personnels dans les listes",
      v2d: L === "en" ? "Partially hide addresses outside the team tab." : "Masquer partiellement les adresses hors onglet équipe.",
      langTitle: L === "en" ? "Interface language" : "Langue de l'interface",
      langSub:
        L === "en" ? "Choose the display language for the platform." : "Choisissez la langue d'affichage de la plateforme.",
      fr: "Français",
      en: "English",
      teamTitle: L === "en" ? "Team members" : "Membres de l'équipe",
      teamSub: L === "en" ? "Manage administrators and their roles." : "Gérez les administrateurs et leurs rôles.",
      addMember: L === "en" ? "Add member" : "Ajouter un membre",
      vous: L === "en" ? "You" : "Vous",
      remove: L === "en" ? "Remove" : "Retirer",
      roleSuper: L === "en" ? "Administrator" : "Administrateur",
      roleMod: L === "en" ? "Moderator" : "Modérateur",
      roleMgr: L === "en" ? "Manager" : "Gestionnaire",
      pwdAge: (months: number) =>
        L === "en" ? `Last updated ${months} month(s) ago` : `Dernière modification il y a ${months} mois`,
      teamLoadError:
        L === "en"
          ? "Could not load team members."
          : "Impossible de charger les membres de l'équipe.",
      teamAddErrorEmail:
        L === "en" ? "This email is already on the team." : "Cet e-mail est déjà dans l'équipe.",
      teamRemoveErrorSelf:
        L === "en" ? "You cannot remove yourself." : "Vous ne pouvez pas vous retirer vous-même.",
      teamRemoveErrorLastSuper:
        L === "en"
          ? "At least one administrator must remain."
          : "Il doit rester au moins un administrateur.",
      teamEmpty: L === "en" ? "No members yet." : "Aucun membre pour l'instant.",
      loading: L === "en" ? "Loading…" : "Chargement…",
      setPassword: L === "en" ? "Set login password" : "Définir mot de passe",
      pendingLogin: L === "en" ? "Login not configured" : "Connexion non configurée",
    };
  }, [lang]);

  function passwordAgeLabel(): string {
    const passwordUpdatedAt = settings.security.passwordUpdatedAt;
    if (!passwordUpdatedAt) return lang === "en" ? "Never updated" : "Jamais modifié";
    const d = new Date(passwordUpdatedAt);
    const months = Math.max(1, Math.floor((Date.now() - d.getTime()) / (30 * 24 * 60 * 60 * 1000)));
    return t.pwdAge(months);
  }

  async function updateSetting(
    patch: NonNullable<Parameters<typeof patchAdminProfile>[0]["settings"]>,
  ) {
    try {
      const data = await patchAdminProfile({ settings: patch });
      if (data.settings) setSettings(data.settings);
      setBanner(lang === "en" ? "Saved." : "Enregistré.");
      setTimeout(() => setBanner(null), 2500);
    } catch (e) {
      setBanner(e instanceof Error ? e.message : "Error");
    }
  }

  function rolePill(role: TeamRole) {
    if (role === "super") {
      return (
        <span className="inline-flex h-6 items-center rounded-full bg-[#F3E8FF] px-2.5 text-[10px] font-semibold leading-[15px] text-[#7C3AED]">
          {t.roleSuper}
        </span>
      );
    }
    if (role === "moderator") {
      return (
        <span className="inline-flex h-6 items-center rounded-full bg-[#F1F5F9] px-2.5 text-[10px] font-semibold leading-[15px] text-[#64748B]">
          {t.roleMod}
        </span>
      );
    }
    return (
      <span className="inline-flex h-6 items-center rounded-full bg-[#F1F5F9] px-2.5 text-[10px] font-semibold leading-[15px] text-[#64748B]">
        {t.roleMgr}
      </span>
    );
  }

  return (
    <div className={`${urbanist.className} min-w-0 flex-1`}>
      <div className="mb-6 flex flex-col gap-4">
        <h1 className="text-2xl font-bold leading-[134%] text-[#14415F]">{lang === "en" ? "Settings" : "Paramètres"}</h1>

        {banner ? (
          <p
            className={`text-sm ${banner === "Saved." || banner === "Enregistré." ? "text-emerald-700" : "text-red-600"}`}
          >
            {banner}
          </p>
        ) : null}

        {profileLoading ? (
          <p className="text-sm text-[#64748B]">{t.loading}</p>
        ) : null}

        <div className="inline-flex max-w-full flex-wrap gap-0.5 rounded-[28px] bg-[#F1F5F9] p-1">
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
          title={t.accountInfo}
          subtitle={t.accountInfoSub}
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
          <div className="space-y-0 divide-y divide-[#E2E8F0]">
            <div className="flex gap-3 py-3 first:pt-0">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#F1F5F9]">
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
              </div>
              <div>
                <p className="text-xs leading-[18px] text-[#64748B]">{t.fullName}</p>
                <p className="text-sm font-medium leading-[21px] text-[#1E293B]">{displayName}</p>
              </div>
            </div>
            <div className="flex gap-3 py-3">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#F1F5F9]">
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
              </div>
              <div>
                <p className="text-xs leading-[18px] text-[#64748B]">{t.email}</p>
                <a href={`mailto:${accountEmail}`} className="text-sm font-medium leading-[21px] text-[#2399D4] hover:underline">
                  {accountEmail}
                </a>
              </div>
            </div>
            <div className="flex gap-3 py-3 last:pb-0">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#F1F5F9]">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
                  <path
                    d="M12.8333 9.86989V11.6199C12.834 11.7824 12.8007 11.9432 12.7356 12.092C12.6705 12.2409 12.5751 12.3745 12.4554 12.4843C12.3357 12.5941 12.1943 12.6778 12.0404 12.7298C11.8865 12.7819 11.7235 12.8012 11.5617 12.7866C9.76665 12.5915 8.04242 11.9781 6.5275 10.9957C5.11807 10.1001 3.92311 8.90516 3.0275 7.49573C2.04166 5.97393 1.42814 4.24131 1.23667 2.43823C1.22209 2.27692 1.24126 2.11434 1.29296 1.96084C1.34466 1.80735 1.42775 1.6663 1.53695 1.54667C1.64615 1.42705 1.77905 1.33147 1.92721 1.26603C2.07537 1.20059 2.23553 1.16671 2.3975 1.16656H4.1475C4.4306 1.16377 4.70505 1.26402 4.9197 1.44862C5.13434 1.63322 5.27455 1.88957 5.31417 2.16989C5.38803 2.72993 5.52501 3.27982 5.7225 3.80906C5.80099 4.01785 5.81797 4.24476 5.77145 4.46291C5.72492 4.68105 5.61684 4.88129 5.46 5.03989L4.71917 5.78073C5.54958 7.24113 6.75877 8.45032 8.21917 9.28073L8.96 8.53989C9.1186 8.38306 9.31884 8.27497 9.53699 8.22845C9.75513 8.18192 9.98205 8.19891 10.1908 8.27739C10.7201 8.47488 11.27 8.61186 11.83 8.68573C12.1134 8.7257 12.3722 8.86843 12.5571 9.08677C12.7421 9.3051 12.8404 9.58381 12.8333 9.86989Z"
                    stroke="#64748B"
                    strokeWidth="1.16667"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <div>
                <p className="text-xs leading-[18px] text-[#64748B]">{t.phone}</p>
                <p className="text-sm font-medium leading-[21px] text-[#1E293B]">{phone}</p>
              </div>
            </div>
          </div>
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
              {t.editInfo}
            </button>
          </div>
        </CardShell>
      )}

      {tab === "securite" && (
        <div className="flex flex-col gap-3">
          <CardShell
            iconBg="bg-[#ECFDF5]"
            title={t.password}
            subtitle={t.passwordSub}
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
                  <span className="text-xs text-[#64748B]">•••</span>
                </div>
                <div>
                  <p className="text-sm font-medium text-[#1E293B]">{t.masked}</p>
                  <p className="text-xs text-[#64748B]">{passwordAgeLabel()}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalPassword(true)}
                className="shrink-0 self-start rounded-full bg-[#14415F] px-4 py-2 text-sm font-semibold text-white sm:self-center"
              >
                {t.changePassword}
              </button>
            </div>
          </CardShell>

          <CardShell
            iconBg="bg-[#E5F3FF]"
            title={t.twoFA}
            subtitle={t.twoFASub}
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
              <div>
                <p className="text-sm font-medium text-[#1E293B]">
                  {settings.security.twoFactorEnabled ? (lang === "en" ? "Enabled" : "Activée") : t.twoFAOff}
                </p>
                <p className="text-xs text-[#64748B]">{t.twoFAHint}</p>
              </div>
              <ToggleRow
                on={settings.security.twoFactorEnabled}
                onChange={(v) => void updateSetting({ security: { twoFactorEnabled: v } })}
              />
            </div>
          </CardShell>

          <div className="flex w-full max-w-[1107px] flex-col gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-sm max-xl:min-h-0 xl:min-h-[438px]">
            <div className="flex gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#F3E8FF]">
                <IconPulse />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-base font-bold leading-6 text-[#1E293B]">{t.auditTitle}</h3>
                <p className="mt-0.5 text-xs font-normal leading-[18px] text-[#64748B]">{t.auditSub}</p>
              </div>
            </div>
            <div className="h-px w-full bg-[#E2E8F0]" />
            <ul className="flex flex-col gap-0">
              {AUDIT_ROWS.map((row, i) => (
                <li key={i} className="border-t border-[#E2E8F0] py-4 first:border-t-0 first:pt-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex h-[18px] items-center gap-1.5 rounded-full px-2 text-sm font-medium leading-[21px] ${ACTION_PILL[row.tone]}`}
                    >
                      <span className={`size-2 shrink-0 rounded-full ${DOT[row.tone]}`} aria-hidden />
                      {lang === "en" ? row.actionEn : row.actionFr}
                    </span>
                    <span className={`inline-flex h-[18px] items-center rounded-full px-2 text-sm font-medium leading-[21px] ${row.entityClass}`}>
                      {lang === "en" ? row.entityEn : row.entityFr}
                    </span>
                  </div>
                  <p className="mt-2 text-xs font-normal leading-[18px] text-[#64748B]">
                    {lang === "en" ? row.metaEn : row.metaFr}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {tab === "notifications" && (
        <CardShell
          iconBg="bg-[#E5F3FF]"
          title={t.notifTitle}
          subtitle={t.notifSub}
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
              ["newCandidate", t.n1, t.n1d],
              ["newCompanyRequest", t.n2, t.n2d],
              ["weeklyReport", t.n3, t.n3d],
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
                  onChange={(v) => void updateSetting({ notifications: { [key]: v } })}
                />
              </div>
            </div>
          ))}
        </CardShell>
      )}

      {tab === "confidentialite" && (
        <CardShell
          iconBg="bg-[#F3E8FF]"
          title={t.visibility}
          subtitle={t.visibilitySub}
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
              ["showFullAuditDetails", t.v1, t.v1d],
              ["maskPersonalEmails", t.v2, t.v2d],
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
                  on={settings.privacy[key]}
                  onChange={(v) => void updateSetting({ privacy: { [key]: v } })}
                />
              </div>
            </div>
          ))}
        </CardShell>
      )}

      {tab === "equipe" && (
        <div className="flex w-full max-w-[1107px] flex-col gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-sm max-xl:min-h-0 xl:min-h-[315px]">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex min-w-0 gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#F3E8FF]">
                <IconUsersPurple />
              </div>
              <div>
                <h3 className="text-base font-bold leading-6 text-[#1E293B]">{t.teamTitle}</h3>
                <p className="mt-0.5 text-xs font-normal leading-[18px] text-[#64748B]">{t.teamSub}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setModalAddMember(true)}
              className="inline-flex h-9 shrink-0 items-center justify-center gap-2 self-start rounded-full bg-[#14415F] px-4 text-sm font-semibold leading-[21px] text-white"
            >
              <IconUsersAdd />
              {t.addMember}
            </button>
          </div>
          <div className="h-px w-full bg-[#E2E8F0]" />
          {teamError ? (
            <p className="text-sm text-red-600" role="alert">
              {t.teamLoadError}
            </p>
          ) : null}
          {teamLoading ? (
            <p className="text-sm text-[#64748B]">{t.loading}</p>
          ) : null}
          <ul className="flex flex-col">
            {!teamLoading && team.length === 0 ? (
              <li className="py-4 text-sm text-[#64748B]">{t.teamEmpty}</li>
            ) : null}
            {team.map((m) => (
              <li key={m.id} className={`flex flex-col gap-3 border-t border-[#E2E8F0] py-4 first:border-t-0 first:pt-0 sm:flex-row sm:items-center sm:justify-between`}>
                <div className="flex min-w-0 items-center gap-3">
                  <DashboardSidebarAvatar imageUrl={m.avatarUrl} size="sm" />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium leading-[21px] text-[#1E293B]">{m.name}</span>
                      {m.isYou ? (
                        <span className="inline-flex h-[18px] items-center rounded-full bg-[#ECFDF5] px-2 text-[10px] font-semibold leading-[15px] text-[#047857]">
                          {t.vous}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-0.5 text-xs font-normal leading-[18px] text-[#64748B]">
                      {m.email} — {lang === "en" ? m.statusEn : m.statusFr}
                      {!m.loginReady ? (
                        <span className="text-amber-700"> · {t.pendingLogin}</span>
                      ) : null}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-2 sm:pl-4">
                  {rolePill(m.role)}
                  {!m.loginReady && !m.isYou ? (
                    <button
                      type="button"
                      onClick={() => setSetPasswordMember(m)}
                      className="inline-flex h-8 items-center rounded-full border-[1.5px] border-[#2399D4] bg-[#E5F3FF] px-3 text-xs font-medium text-[#14415F]"
                    >
                      {t.setPassword}
                    </button>
                  ) : null}
                  {!m.isYou ? (
                    <button
                      type="button"
                      onClick={() => {
                        void (async () => {
                          const res = await fetch(`/api/admin/team/${encodeURIComponent(m.id)}`, {
                            method: "DELETE",
                          });
                          if (res.ok) {
                            void loadTeam();
                            return;
                          }
                          const data = (await res.json()) as { error?: string };
                          if (data.error === "cannot_remove_self") {
                            setTeamError(t.teamRemoveErrorSelf);
                          } else if (data.error === "last_super_admin") {
                            setTeamError(t.teamRemoveErrorLastSuper);
                          } else {
                            setTeamError(t.teamLoadError);
                          }
                        })();
                      }}
                      className="inline-flex h-8 items-center gap-1.5 rounded-full border-[1.5px] border-[#CBD5E1] bg-white px-3 text-xs font-medium text-[#64748B]"
                    >
                      <IconTrash12 />
                      {t.remove}
                    </button>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {tab === "preferences" && (
        <CardShell
          iconBg="bg-[#FFF7ED]"
          title={t.langTitle}
          subtitle={t.langSub}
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
              onClick={() => {
                void (async () => {
                  await updateSetting({ preferences: { uiLocale: "fr" } });
                  if (locale !== "fr") router.replace(`/fr/parcours/admin/parametres?tab=preferences`);
                })();
              }}
              className={`inline-flex items-center gap-2 rounded-full border-[1.5px] px-4 py-2.5 text-sm font-semibold ${
                settings.preferences.uiLocale === "fr"
                  ? "border-[#2399D4] bg-[#E5F3FF] text-[#14415E]"
                  : "border-transparent bg-[#F4F4F5] text-[#64748B]"
              }`}
            >
              <span aria-hidden>🇫🇷</span>
              {t.fr}
              {settings.preferences.uiLocale === "fr" ? (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
                  <path d="M13.5 4.5L6 12L2.5 8.5" stroke="#14415E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : null}
            </button>
            <button
              type="button"
              onClick={() => {
                void (async () => {
                  await updateSetting({ preferences: { uiLocale: "en" } });
                  if (locale !== "en") router.replace(`/en/parcours/admin/parametres?tab=preferences`);
                })();
              }}
              className={`inline-flex items-center gap-2 rounded-full border-[1.5px] px-4 py-2.5 text-sm font-semibold ${
                settings.preferences.uiLocale === "en"
                  ? "border-[#2399D4] bg-[#E5F3FF] text-[#14415E]"
                  : "border-transparent bg-[#F4F4F5] text-[#64748B]"
              }`}
            >
              <span aria-hidden>🇬🇧</span>
              {t.en}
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
                UI language is also driven by the URL (
                <Link className="text-[#2399D4] underline" href="/en/parcours/admin/parametres">
                  /en/…
                </Link>{" "}
                or{" "}
                <Link className="text-[#2399D4] underline" href="/fr/parcours/admin/parametres">
                  /fr/…
                </Link>
                ).
              </>
            ) : (
              <>
                La langue suit aussi l’URL (
                <Link className="text-[#2399D4] underline" href="/fr/parcours/admin/parametres">
                  /fr/…
                </Link>{" "}
                ou{" "}
                <Link className="text-[#2399D4] underline" href="/en/parcours/admin/parametres">
                  /en/…
                </Link>
                ).
              </>
            )}
          </p>
        </CardShell>
      )}

      {modalAccount ? (
        <EditAccountModal
          lang={lang}
          onClose={() => setModalAccount(false)}
          initial={{ displayName, email: accountEmail, phone }}
          onSave={async (p) => {
            const data = await patchAdminProfile({ fullName: p.displayName, phone: p.phone });
            setDisplayName(data.fullName ?? p.displayName);
            setPhone(data.phone ?? p.phone);
            setBanner(lang === "en" ? "Saved." : "Enregistré.");
            setTimeout(() => setBanner(null), 2500);
            setModalAccount(false);
          }}
        />
      ) : null}

      {modalPassword ? (
        <AdminPasswordModal
          lang={lang}
          onClose={() => setModalPassword(false)}
          onSave={async () => {
            const data = await loadAdminProfile();
            if (data.settings) setSettings(data.settings);
            setBanner(lang === "en" ? "Password updated." : "Mot de passe mis à jour.");
            setTimeout(() => setBanner(null), 2500);
            setModalPassword(false);
          }}
        />
      ) : null}

      {modalAddMember ? (
        <AddMemberModal
          lang={lang}
          onClose={() => setModalAddMember(false)}
          onSubmit={async (payload) => {
            const res = await fetch("/api/admin/team", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                fullName: payload.name,
                email: payload.email,
                role: payload.role,
                initialPassword: payload.password,
              }),
            });
            const data = (await res.json().catch(() => ({}))) as {
              error?: string;
              passwordSetOnExisting?: boolean;
            };
            if (!res.ok) {
              if (data.error === "email_exists") {
                throw new Error("email_exists");
              }
              if (data.error === "weak_password") {
                throw new Error("weak_password");
              }
              throw new Error("add_failed");
            }
            setTeamError(null);
            if (data.passwordSetOnExisting) {
              setBanner(
                lang === "en"
                  ? "Member already existed — login password has been set."
                  : "Membre déjà présent — mot de passe de connexion enregistré.",
              );
              setTimeout(() => setBanner(null), 3500);
            }
            await loadTeam();
            setModalAddMember(false);
          }}
        />
      ) : null}

      {setPasswordMember ? (
        <SetMemberPasswordModal
          lang={lang}
          memberName={setPasswordMember.name}
          onClose={() => setSetPasswordMember(null)}
          onSubmit={async (password) => {
            const res = await fetch(`/api/admin/team/${encodeURIComponent(setPasswordMember.id)}`, {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ initialPassword: password }),
            });
            if (!res.ok) {
              const data = (await res.json()) as { error?: string };
              if (data.error === "weak_password") throw new Error("weak_password");
              if (data.error === "password_already_set") throw new Error("password_already_set");
              throw new Error("set_failed");
            }
            setTeamError(null);
            await loadTeam();
            setSetPasswordMember(null);
          }}
        />
      ) : null}
    </div>
  );
}

function EditAccountModal({
  lang,
  onClose,
  initial,
  onSave,
}: {
  lang: Locale;
  onClose: () => void;
  initial: { displayName: string; email: string; phone: string };
  onSave: (p: { displayName: string; phone: string }) => Promise<void>;
}) {
  const [displayName, setDisplayName] = useState(initial.displayName);
  const [phone, setPhone] = useState(initial.phone);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const t =
    lang === "en"
      ? { title: "Edit my information", name: "Full name", em: "Email address", ph: "Phone", cancel: "Cancel", save: "Save" }
      : { title: "Modifier mes infos", name: "Nom complet", em: "Adresse email", ph: "Téléphone", cancel: "Annuler", save: "Enregistrer" };

  useEffect(() => {
    setDisplayName(initial.displayName);
    setPhone(initial.phone);
    setErr(null);
  }, [initial]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm" role="dialog" aria-modal>
      <button type="button" className="absolute inset-0 cursor-default" aria-label="Close" onClick={onClose} />
      <div className="relative z-[101] w-full max-w-[520px] rounded-2xl bg-white shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4">
          <h2 className="text-base font-bold text-[#1E293B]">{t.title}</h2>
          <button type="button" onClick={onClose} className="rounded-lg p-1 text-[#64748B] hover:bg-[#F1F5F9]" aria-label="Close">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
              <path d="M15 5L5 15M5 5L15 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <form
          className="space-y-4 p-5"
          onSubmit={(e) => {
            e.preventDefault();
            setErr(null);
            setSaving(true);
            void onSave({ displayName: displayName.trim(), phone: phone.trim() })
              .then(() => onClose())
              .catch((error: unknown) => {
                setErr(error instanceof Error ? error.message : "Error");
              })
              .finally(() => setSaving(false));
          }}
        >
          {err ? <p className="text-sm text-red-600">{err}</p> : null}
          <label className="block text-sm font-medium text-[#1E293B]">
            {t.name}
            <input className={modalFieldClassName} value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
          </label>
          <label className="block text-sm font-medium text-[#1E293B]">
            {t.em}
            <input className={`${modalFieldClassName} bg-[#F1F5F9] text-[#64748B]`} type="email" value={initial.email} readOnly />
          </label>
          <label className="block text-sm font-medium text-[#1E293B]">
            {t.ph}
            <input className={modalFieldClassName} value={phone} onChange={(e) => setPhone(e.target.value)} />
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="rounded-full px-4 py-2 text-sm font-medium text-[#64748B] hover:bg-[#F1F5F9]">
              {t.cancel}
            </button>
            <button type="submit" disabled={saving} className="rounded-full bg-[#14415F] px-5 py-2 text-sm font-semibold text-white disabled:opacity-60">
              {saving ? "…" : t.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const PW_RULE = ADMIN_PASSWORD_RULE;

function AdminPasswordModal({
  lang,
  onClose,
  onSave,
}: {
  lang: Locale;
  onClose: () => void;
  onSave: () => Promise<void>;
}) {
  const [current, setCurrent] = useState("");
  const [nextPw, setNextPw] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const t =
    lang === "en"
      ? {
          title: "Change password",
          cur: "Current password",
          next: "New password",
          conf: "Confirm new password",
          hint: "Password must be at least 12 characters and include an uppercase letter, a number, and a special character.",
          mismatch: "Passwords do not match.",
          bad: "Check password rules.",
          invalid: "Current password is incorrect.",
          cancel: "Cancel",
          update: "Update",
        }
      : {
          title: "Modifier mot de passe",
          cur: "Mot de passe actuel",
          next: "Nouveau mot de passe",
          conf: "Confirmer le nouveau mot de passe",
          hint:
            "Le mot de passe doit contenir au moins 12 caractères, une majuscule, un chiffre et un caractère spécial.",
          mismatch: "Les mots de passe ne correspondent pas.",
          bad: "Vérifiez les règles du mot de passe.",
          invalid: "Mot de passe actuel incorrect.",
          cancel: "Annuler",
          update: "Mettre à jour",
        };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm" role="dialog" aria-modal>
      <button type="button" className="absolute inset-0 cursor-default" aria-label="Close" onClick={onClose} />
      <div className="relative z-[101] w-full max-w-[520px] rounded-2xl bg-white shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-[#E2E8F0] px-5 py-4">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-[#ECFDF5]">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
              <path
                d="M12.6667 7.3335H3.33333C2.59695 7.3335 2 7.93045 2 8.66683V13.3335C2 14.0699 2.59695 14.6668 3.33333 14.6668H12.6667C13.403 14.6668 14 14.0699 14 13.3335V8.66683C14 7.93045 13.403 7.3335 12.6667 7.3335Z"
                stroke="#047857"
                strokeWidth="1.33333"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M4.66699 7.3335V4.66683C4.66699 3.78277 5.01818 2.93493 5.6433 2.30981C6.26842 1.68469 7.11627 1.3335 8.00033 1.3335C8.88438 1.3335 9.73223 1.68469 10.3573 2.30981C10.9825 2.93493 11.3337 3.78277 11.3337 4.66683V7.3335"
                stroke="#047857"
                strokeWidth="1.33333"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <h2 className="text-base font-bold text-[#1E293B]">{t.title}</h2>
          <button type="button" onClick={onClose} className="ml-auto rounded-lg p-1 text-[#64748B] hover:bg-[#F1F5F9]" aria-label="Close">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
              <path d="M15 5L5 15M5 5L15 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <form
          className="space-y-4 p-5"
          onSubmit={(e) => {
            e.preventDefault();
            setErr(null);
            if (nextPw !== confirm) {
              setErr(t.mismatch);
              return;
            }
            if (!PW_RULE.test(nextPw)) {
              setErr(t.bad);
              return;
            }
            setSaving(true);
            void fetch("/api/admin/change-password", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ currentPassword: current, newPassword: nextPw }),
            })
              .then(async (res) => {
                const data = (await res.json().catch(() => ({}))) as { error?: string };
                if (!res.ok) {
                  if (data.error === "invalid_current_password") throw new Error(t.invalid);
                  if (data.error === "weak_password") throw new Error(t.bad);
                  throw new Error(data.error ?? "Error");
                }
                return onSave();
              })
              .then(() => {
                setCurrent("");
                setNextPw("");
                setConfirm("");
              })
              .catch((error: unknown) => {
                setErr(error instanceof Error ? error.message : "Error");
              })
              .finally(() => setSaving(false));
          }}
        >
          {err ? <p className="text-sm text-red-600">{err}</p> : null}
          <label className="block text-sm font-medium text-[#1E293B]">
            {t.cur} <span className="text-red-500">*</span>
            <input type="password" className={modalFieldClassName} value={current} onChange={(e) => setCurrent(e.target.value)} required />
          </label>
          <label className="block text-sm font-medium text-[#1E293B]">
            {t.next} <span className="text-red-500">*</span>
            <input type="password" className={modalFieldClassName} value={nextPw} onChange={(e) => setNextPw(e.target.value)} required />
          </label>
          <label className="block text-sm font-medium text-[#1E293B]">
            {t.conf} <span className="text-red-500">*</span>
            <input type="password" className={modalFieldClassName} value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
          </label>
          <div className="rounded-lg bg-[#E5F3FF] p-3 text-xs leading-[18px] text-[#14415E]">{t.hint}</div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="rounded-full px-4 py-2 text-sm font-medium text-[#64748B] hover:bg-[#F1F5F9]">
              {t.cancel}
            </button>
            <button type="submit" disabled={saving} className="rounded-full bg-[#14415F] px-5 py-2 text-sm font-semibold text-white disabled:opacity-60">
              {saving ? "…" : t.update}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function AddMemberModal({
  lang,
  onClose,
  onSubmit,
}: {
  lang: Locale;
  onClose: () => void;
  onSubmit: (payload: { name: string; email: string; role: TeamRole; password: string }) => Promise<void>;
}) {
  const uid = useId();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<TeamRole>("moderator");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const t =
    lang === "en"
      ? {
          title: "Add member",
          name: "Full name",
          em: "Email address",
          role: "Role",
          password: "Initial password",
          confirm: "Confirm password",
          hint: "Share this password with the member so they can sign in at /auth/admin/login.",
          pwHint: "At least 12 characters, one uppercase letter, one number, and one special character.",
          cancel: "Cancel",
          add: "Add",
          emailExists: "This email is already on the team and has a password. Use the team list to manage them.",
          weakPassword: (n: number) =>
            `Password must be at least 12 characters with uppercase, number and special character (current: ${n}).`,
          mismatch: "Passwords do not match. Re-type both fields manually.",
          addFailed: "Could not add member. Try again.",
        }
      : {
          title: "Ajouter un membre",
          name: "Nom complet",
          em: "Adresse email",
          role: "Rôle",
          password: "Mot de passe initial",
          confirm: "Confirmer le mot de passe",
          hint: "Communiquez ce mot de passe au membre pour qu'il se connecte sur /auth/admin/login.",
          pwHint: "Au moins 12 caractères, une majuscule, un chiffre et un caractère spécial.",
          cancel: "Annuler",
          add: "Ajouter",
          emailExists: "Cet e-mail est déjà dans l'équipe et a déjà un mot de passe.",
          weakPassword: (n: number) =>
            `Le mot de passe doit faire au moins 12 caractères avec majuscule, chiffre et caractère spécial (actuel : ${n}).`,
          mismatch: "Les mots de passe ne correspondent pas. Retapez les deux champs à la main.",
          addFailed: "Impossible d'ajouter le membre. Réessayez.",
        };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm" role="dialog" aria-modal>
      <button type="button" className="absolute inset-0 cursor-default" aria-label="Close" onClick={onClose} />
      <div className="relative z-[101] w-full max-w-[520px] rounded-2xl bg-white shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-[#E2E8F0] px-5 py-4">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-[#F3E8FF]">
            <IconUsersPurple />
          </div>
          <h2 className="text-base font-bold text-[#1E293B]">{t.title}</h2>
          <button type="button" onClick={onClose} className="ml-auto rounded-lg p-1 text-[#64748B] hover:bg-[#F1F5F9]" aria-label="Close">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
              <path d="M15 5L5 15M5 5L15 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <form
          className="space-y-4 p-5"
          onSubmit={(e) => {
            e.preventDefault();
            setFormError(null);
            const pw = password;
            const conf = confirm;
            if (!PW_RULE.test(pw)) {
              setFormError(t.weakPassword(pw.length));
              return;
            }
            if (pw !== conf) {
              setFormError(t.mismatch);
              return;
            }
            setSubmitting(true);
            void onSubmit({ name: name.trim(), email: email.trim(), role, password: pw })
              .catch((err: unknown) => {
                const code = err instanceof Error ? err.message : "";
                if (code === "email_exists") setFormError(t.emailExists);
                else if (code === "weak_password") setFormError(t.weakPassword(password.length));
                else setFormError(t.addFailed);
              })
              .finally(() => setSubmitting(false));
          }}
        >
          {formError ? (
            <p className="text-sm text-red-600" role="alert">
              {formError}
            </p>
          ) : null}
          <label className="block text-sm font-medium text-[#1E293B]">
            {t.name} <span className="text-red-500">*</span>
            <input className={modalFieldClassName} value={name} onChange={(e) => setName(e.target.value)} placeholder={lang === "en" ? "Full name" : "Nom complet"} required />
          </label>
          <label className="block text-sm font-medium text-[#1E293B]">
            {t.em} <span className="text-red-500">*</span>
            <input className={modalFieldClassName} type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label className="block text-sm font-medium text-[#1E293B]">
            {t.role} <span className="text-red-500">*</span>
            <select id={`${uid}-role`} className={modalFieldClassName} value={role} onChange={(e) => setRole(e.target.value as TeamRole)}>
              <option value="super">{lang === "en" ? "Administrator" : "Administrateur"}</option>
              <option value="moderator">{lang === "en" ? "Moderator" : "Modérateur"}</option>
              <option value="manager">{lang === "en" ? "Manager" : "Gestionnaire"}</option>
            </select>
          </label>
          <label className="block text-sm font-medium text-[#1E293B]">
            {t.password} <span className="text-red-500">*</span>
            <input
              type="password"
              name="admin-new-member-password"
              autoComplete="new-password"
              minLength={12}
              className={modalFieldClassName}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <span className="mt-1 block text-xs text-[#64748B]">
              {password.length}/12 {lang === "en" ? "characters minimum" : "caractères minimum"}
            </span>
          </label>
          <label className="block text-sm font-medium text-[#1E293B]">
            {t.confirm} <span className="text-red-500">*</span>
            <input
              type="password"
              name="admin-new-member-password-confirm"
              autoComplete="off"
              minLength={12}
              className={modalFieldClassName}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
            />
          </label>
          <div className="rounded-lg bg-[#E5F3FF] p-3 text-xs leading-[18px] text-[#14415E]">
            <p>{t.pwHint}</p>
            <p className="mt-2">{t.hint}</p>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="rounded-full px-4 py-2 text-sm font-medium text-[#64748B] hover:bg-[#F1F5F9]">
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-full bg-[#14415F] px-5 py-2 text-sm font-semibold text-white disabled:opacity-60"
            >
              {submitting ? "…" : t.add}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function SetMemberPasswordModal({
  lang,
  memberName,
  onClose,
  onSubmit,
}: {
  lang: Locale;
  memberName: string;
  onClose: () => void;
  onSubmit: (password: string) => Promise<void>;
}) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const t =
    lang === "en"
      ? {
          title: "Set login password",
          for: (n: string) => `Create a password for ${n}. They can sign in at /auth/admin/login.`,
          password: "Password",
          confirm: "Confirm password",
          pwHint: "At least 12 characters, one uppercase letter, one number, and one special character.",
          cancel: "Cancel",
          save: "Save password",
          weakPassword: (n: number) =>
            `Password must be at least 12 characters with uppercase, number and special character (current: ${n}).`,
          mismatch: "Passwords do not match. Re-type both fields manually.",
          alreadySet: "This member already has a password.",
          failed: "Could not save password. Try again.",
        }
      : {
          title: "Définir mot de passe",
          for: (n: string) => `Créez un mot de passe pour ${n}. Il pourra se connecter sur /auth/admin/login.`,
          password: "Mot de passe",
          confirm: "Confirmer le mot de passe",
          pwHint: "Au moins 12 caractères, une majuscule, un chiffre et un caractère spécial.",
          cancel: "Annuler",
          save: "Enregistrer le mot de passe",
          weakPassword: (n: number) =>
            `Le mot de passe doit faire au moins 12 caractères avec majuscule, chiffre et caractère spécial (actuel : ${n}).`,
          mismatch: "Les mots de passe ne correspondent pas. Retapez les deux champs à la main.",
          alreadySet: "Ce membre a déjà un mot de passe.",
          failed: "Impossible d'enregistrer le mot de passe. Réessayez.",
        };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm" role="dialog" aria-modal>
      <button type="button" className="absolute inset-0 cursor-default" aria-label="Close" onClick={onClose} />
      <div className="relative z-[101] w-full max-w-[520px] rounded-2xl bg-white shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-[#E2E8F0] px-5 py-4">
          <h2 className="text-base font-bold text-[#1E293B]">{t.title}</h2>
          <button type="button" onClick={onClose} className="ml-auto rounded-lg p-1 text-[#64748B] hover:bg-[#F1F5F9]" aria-label="Close">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
              <path d="M15 5L5 15M5 5L15 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <form
          className="space-y-4 p-5"
          onSubmit={(e) => {
            e.preventDefault();
            setFormError(null);
            const pw = password;
            const conf = confirm;
            if (!PW_RULE.test(pw)) {
              setFormError(t.weakPassword(pw.length));
              return;
            }
            if (pw !== conf) {
              setFormError(t.mismatch);
              return;
            }
            setSubmitting(true);
            void onSubmit(pw)
              .catch((err: unknown) => {
                const code = err instanceof Error ? err.message : "";
                if (code === "weak_password") setFormError(t.weakPassword(password.length));
                else if (code === "password_already_set") setFormError(t.alreadySet);
                else setFormError(t.failed);
              })
              .finally(() => setSubmitting(false));
          }}
        >
          {formError ? (
            <p className="text-sm text-red-600" role="alert">
              {formError}
            </p>
          ) : null}
          <p className="text-sm text-[#64748B]">{t.for(memberName)}</p>
          <label className="block text-sm font-medium text-[#1E293B]">
            {t.password} <span className="text-red-500">*</span>
            <input
              type="password"
              name="admin-set-member-password"
              autoComplete="new-password"
              minLength={12}
              className={modalFieldClassName}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <span className="mt-1 block text-xs text-[#64748B]">
              {password.length}/12 {lang === "en" ? "characters minimum" : "caractères minimum"}
            </span>
          </label>
          <label className="block text-sm font-medium text-[#1E293B]">
            {t.confirm} <span className="text-red-500">*</span>
            <input
              type="password"
              name="admin-set-member-password-confirm"
              autoComplete="off"
              minLength={12}
              className={modalFieldClassName}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
            />
          </label>
          <div className="rounded-lg bg-[#E5F3FF] p-3 text-xs leading-[18px] text-[#14415E]">{t.pwHint}</div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="rounded-full px-4 py-2 text-sm font-medium text-[#64748B] hover:bg-[#F1F5F9]">
              {t.cancel}
            </button>
            <button type="submit" disabled={submitting} className="rounded-full bg-[#14415F] px-5 py-2 text-sm font-semibold text-white disabled:opacity-60">
              {submitting ? "…" : t.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
