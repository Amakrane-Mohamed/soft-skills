"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Props = {
  locale: "fr" | "en";
  className?: string;
};

const copy: Record<Props["locale"], string> = {
  fr: "Déconnexion admin",
  en: "Admin sign out",
};

export function AdminLogoutButton({ locale, className }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function onLogout() {
    setBusy(true);
    await fetch("/api/admin/logout", { method: "POST" });
    router.push(`/${locale}/auth/admin/login`);
    router.refresh();
  }

  return (
    <button
      type="button"
      disabled={busy}
      onClick={() => void onLogout()}
      className={
        className ??
        "rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-60"
      }
    >
      {busy ? "…" : copy[locale]}
    </button>
  );
}
