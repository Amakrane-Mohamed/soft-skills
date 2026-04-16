"use client";

import { useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import type { CompanyProfilePayload } from "@/lib/onboarding/company-types";
import type { EnterpriseSettings } from "@/lib/enterprise/enterprise-settings";

type Locale = "fr" | "en";

/** Light field surface; value text uses --field-foreground token */
const modalFieldClassName =
  "mt-1.5 h-11 w-full rounded-lg border border-[#DEDEE0] bg-[#F8FAFC] px-3 text-sm text-[var(--field-foreground,#18181B)] placeholder:text-[#71717A] outline-none focus:border-[#2399D4] focus:ring-2 focus:ring-[#2399D4]/30";

type SectorOpt = { value: string; label: string };
type SizeOpt = { value: string; label: string };

const sectors: Record<Locale, SectorOpt[]> = {
  fr: [
    { value: "tech", label: "Technologie & numérique" },
    { value: "rh", label: "Ressources humaines / Conseil" },
    { value: "finance", label: "Finance & assurance" },
    { value: "industry", label: "Industrie & production" },
    { value: "retail", label: "Commerce & distribution" },
    { value: "health", label: "Santé & social" },
    { value: "other", label: "Autre" },
  ],
  en: [
    { value: "tech", label: "Technology & digital" },
    { value: "rh", label: "HR & consulting" },
    { value: "finance", label: "Finance & insurance" },
    { value: "industry", label: "Industry & manufacturing" },
    { value: "retail", label: "Retail & distribution" },
    { value: "health", label: "Health & social" },
    { value: "other", label: "Other" },
  ],
};

const sizes: Record<Locale, SizeOpt[]> = {
  fr: [
    { value: "1-10", label: "1 à 10 employés" },
    { value: "11-50", label: "11 à 50 employés" },
    { value: "51-200", label: "51 à 200 employés" },
    { value: "200+", label: "Plus de 200 employés" },
  ],
  en: [
    { value: "1-10", label: "1–10 employees" },
    { value: "11-50", label: "11–50 employees" },
    { value: "51-200", label: "51–200 employees" },
    { value: "200+", label: "200+ employees" },
  ],
};

async function patchProfile(body: {
  company_profile?: Partial<CompanyProfilePayload>;
  enterprise_settings?: Partial<{
    security: Partial<EnterpriseSettings["security"]>;
  }>;
}) {
  const res = await fetch("/api/enterprise/profile", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await res.json().catch(() => ({}))) as { error?: string };
  if (!res.ok) throw new Error(data.error ?? "Request failed");
  return data;
}

export function EditCompanyModal({
  open,
  onClose,
  lang,
  initial,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  lang: Locale;
  initial: CompanyProfilePayload;
  onSaved: (p: CompanyProfilePayload) => void;
}) {
  const [companyName, setCompanyName] = useState(initial.companyName);
  const [siret, setSiret] = useState(initial.siret);
  const [city, setCity] = useState(initial.city);
  const [industry, setIndustry] = useState(initial.industry);
  const [size, setSize] = useState(initial.size);
  const [website, setWebsite] = useState(initial.website);
  const [addressLine, setAddressLine] = useState(initial.addressLine);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setCompanyName(initial.companyName);
    setSiret(initial.siret);
    setCity(initial.city);
    setIndustry(initial.industry);
    setSize(initial.size);
    setWebsite(initial.website);
    setAddressLine(initial.addressLine);
    setErr(null);
  }, [open, initial]);

  if (!open) return null;

  const t =
    lang === "en"
      ? {
          title: "Edit company information",
          companyName: "Company name",
          siret: "SIRET / ID",
          city: "City",
          industry: "Industry",
          size: "Company size",
          website: "Website",
          address: "Address",
          cancel: "Cancel",
          save: "Save",
          required: "Required fields are missing.",
        }
      : {
          title: "Modifier les infos de l'entreprise",
          companyName: "Nom de l'entreprise",
          siret: "Numéro SIRET",
          city: "Ville",
          industry: "Secteur d'activité",
          size: "Taille de l'entreprise",
          website: "Siteweb",
          address: "Adresse",
          cancel: "Annuler",
          save: "Enregistrer",
          required: "Les champs obligatoires sont incomplets.",
        };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!companyName.trim() || !siret.trim() || !industry || !size) {
      setErr(t.required);
      return;
    }
    setErr(null);
    setSaving(true);
    try {
      const next: CompanyProfilePayload = {
        ...initial,
        companyName: companyName.trim(),
        siret: siret.trim(),
        city: city.trim(),
        industry,
        size,
        website: website.trim(),
        addressLine: addressLine.trim(),
      };
      await patchProfile({ company_profile: next });
      onSaved(next);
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
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-[#64748B] hover:bg-[#F1F5F9]"
            aria-label="Close"
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
              <path d="M15 5L5 15M5 5L15 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <form onSubmit={submit} className="px-6 py-5">
          {err ? <p className="mb-3 text-sm text-red-600">{err}</p> : null}
          <label className="block">
            <span className="text-sm font-medium text-[#1E293B]">
              {t.companyName} <span className="text-red-500">*</span>
            </span>
            <input
              className={modalFieldClassName}
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              required
            />
          </label>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm font-medium text-[#1E293B]">
                {t.siret} <span className="text-red-500">*</span>
              </span>
              <input
                className={modalFieldClassName}
                value={siret}
                onChange={(e) => setSiret(e.target.value)}
                required
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-[#1E293B]">{t.city}</span>
              <input
                className={modalFieldClassName}
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </label>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm font-medium text-[#1E293B]">
                {t.industry} <span className="text-red-500">*</span>
              </span>
              <select
                className={`${modalFieldClassName} cursor-pointer`}
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                required
              >
                <option value="">{lang === "en" ? "Choose" : "Choisir"}</option>
                {sectors[lang].map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-sm font-medium text-[#1E293B]">
                {t.size} <span className="text-red-500">*</span>
              </span>
              <select
                className={`${modalFieldClassName} cursor-pointer`}
                value={size}
                onChange={(e) => setSize(e.target.value)}
                required
              >
                <option value="">{lang === "en" ? "Choose" : "Choisir"}</option>
                {sizes[lang].map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="mt-4 block">
            <span className="text-sm font-medium text-[#1E293B]">{t.address}</span>
            <input
              className={modalFieldClassName}
              value={addressLine}
              onChange={(e) => setAddressLine(e.target.value)}
              placeholder={lang === "en" ? "Street, postal code, city" : "Rue, code postal, ville"}
            />
          </label>

          <label className="mt-4 block">
            <span className="text-sm font-medium text-[#1E293B]">{t.website}</span>
            <input
              className={modalFieldClassName}
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              type="url"
            />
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

export function EditContactModal({
  open,
  onClose,
  lang,
  initial,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  lang: Locale;
  initial: CompanyProfilePayload;
  onSaved: (p: CompanyProfilePayload) => void;
}) {
  const [contactFullName, setContactFullName] = useState(initial.contactFullName);
  const [contactEmail, setContactEmail] = useState(initial.contactEmail);
  const [phone, setPhone] = useState(initial.phone);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setContactFullName(initial.contactFullName);
    setContactEmail(initial.contactEmail);
    setPhone(initial.phone);
    setErr(null);
  }, [open, initial]);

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
      const next: CompanyProfilePayload = {
        ...initial,
        contactFullName: contactFullName.trim(),
        contactEmail: contactEmail.trim(),
        phone: phone.trim(),
      };
      await patchProfile({ company_profile: next });
      onSaved(next);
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
            <input
              className={modalFieldClassName}
              value={contactFullName}
              onChange={(e) => setContactFullName(e.target.value)}
            />
          </label>
          <label className="mt-4 block">
            <span className="text-sm font-medium text-[#1E293B]">{t.email}</span>
            <input
              className={modalFieldClassName}
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
            />
          </label>
          <label className="mt-4 block">
            <span className="text-sm font-medium text-[#1E293B]">{t.phone}</span>
            <input
              className={modalFieldClassName}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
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

const PASSWORD_RULE = /^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s]).{12,}$/;

export function ChangePasswordModal({
  open,
  onClose,
  lang,
  userEmail,
  onPasswordChanged,
}: {
  open: boolean;
  onClose: () => void;
  lang: Locale;
  userEmail: string;
  onPasswordChanged: () => void;
}) {
  const [current, setCurrent] = useState("");
  const [nextPw, setNextPw] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setCurrent("");
    setNextPw("");
    setConfirm("");
    setErr(null);
  }, [open]);

  if (!open) return null;

  const t =
    lang === "en"
      ? {
          title: "Change password",
          current: "Current password",
          next: "New password",
          confirm: "Confirm new password",
          hint: "Password must be at least 12 characters and include an uppercase letter, a number, and a special character.",
          mismatch: "Passwords do not match.",
          invalid: "Invalid current password or session error.",
          cancel: "Cancel",
          update: "Update",
        }
      : {
          title: "Modifier mot de passe",
          current: "Mot de passe actuel",
          next: "Nouveau mot de passe",
          confirm: "Confirmer le nouveau mot de passe",
          hint:
            "Le mot de passe doit contenir au moins 12 caractères, une majuscule, un chiffre et un caractère spécial.",
          mismatch: "Les mots de passe ne correspondent pas.",
          invalid: "Mot de passe actuel incorrect ou erreur de session.",
          cancel: "Annuler",
          update: "Mettre à jour",
        };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    if (nextPw !== confirm) {
      setErr(t.mismatch);
      return;
    }
    if (!PASSWORD_RULE.test(nextPw)) {
      setErr(t.hint);
      return;
    }
    setSaving(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: signErr } = await supabase.auth.signInWithPassword({
        email: userEmail,
        password: current,
      });
      if (signErr) {
        setErr(t.invalid);
        setSaving(false);
        return;
      }
      const { error: updErr } = await supabase.auth.updateUser({ password: nextPw });
      if (updErr) {
        setErr(updErr.message);
        setSaving(false);
        return;
      }
      await patchProfile({
        enterprise_settings: {
          security: { passwordUpdatedAt: new Date().toISOString() },
        },
      });
      onPasswordChanged();
      setCurrent("");
      setNextPw("");
      setConfirm("");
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
      <div className="relative z-[101] w-full max-w-[644px] rounded-2xl bg-white shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-[6.4px] bg-[#ECFDF5]">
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
            <span className="text-sm font-medium text-[#1E293B]">
              {t.current} <span className="text-red-500">*</span>
            </span>
            <input
              type="password"
              autoComplete="current-password"
              className={modalFieldClassName}
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
              required
            />
          </label>
          <label className="mt-4 block">
            <span className="text-sm font-medium text-[#1E293B]">
              {t.next} <span className="text-red-500">*</span>
            </span>
            <input
              type="password"
              autoComplete="new-password"
              className={modalFieldClassName}
              value={nextPw}
              onChange={(e) => setNextPw(e.target.value)}
              required
            />
          </label>
          <label className="mt-4 block">
            <span className="text-sm font-medium text-[#1E293B]">
              {t.confirm} <span className="text-red-500">*</span>
            </span>
            <input
              type="password"
              autoComplete="new-password"
              className={modalFieldClassName}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
            />
          </label>

          <div className="mt-4 flex gap-2 rounded-lg bg-[#E5F3FF] p-3 text-xs leading-[18px] text-[#14415E]">
            <span className="shrink-0 font-semibold" aria-hidden>
              i
            </span>
            <p>{t.hint}</p>
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <button type="button" onClick={onClose} className="rounded-full px-4 py-2 text-sm font-medium text-[#64748B] hover:bg-[#F1F5F9]">
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-[#14415F] px-5 py-2 text-sm font-semibold text-white disabled:opacity-60"
            >
              {saving ? "…" : t.update}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function sectorLabel(lang: Locale, value: string): string {
  return sectors[lang].find((s) => s.value === value)?.label ?? value;
}

export function sizeLabel(lang: Locale, value: string): string {
  return sizes[lang].find((s) => s.value === value)?.label ?? value;
}
