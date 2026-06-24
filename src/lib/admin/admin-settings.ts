/** Persisted in `admin_team_members.settings` */

export type AdminSettings = {
  notifications: {
    newCandidate: boolean;
    newCompanyRequest: boolean;
    weeklyReport: boolean;
  };
  privacy: {
    showFullAuditDetails: boolean;
    maskPersonalEmails: boolean;
  };
  preferences: {
    uiLocale: "fr" | "en";
  };
  security: {
    twoFactorEnabled: boolean;
    passwordUpdatedAt?: string;
  };
};

export const EMPTY_ADMIN_SETTINGS: AdminSettings = {
  notifications: {
    newCandidate: true,
    newCompanyRequest: true,
    weeklyReport: false,
  },
  privacy: {
    showFullAuditDetails: true,
    maskPersonalEmails: false,
  },
  preferences: {
    uiLocale: "fr",
  },
  security: {
    twoFactorEnabled: false,
  },
};

export function parseAdminSettings(raw: unknown): AdminSettings {
  if (!raw || typeof raw !== "object") return { ...EMPTY_ADMIN_SETTINGS };
  const o = raw as Record<string, unknown>;
  const n = o.notifications as Record<string, unknown> | undefined;
  const p = o.privacy as Record<string, unknown> | undefined;
  const pref = o.preferences as Record<string, unknown> | undefined;
  const s = o.security as Record<string, unknown> | undefined;

  return {
    notifications: {
      newCandidate:
        typeof n?.newCandidate === "boolean" ? n.newCandidate : EMPTY_ADMIN_SETTINGS.notifications.newCandidate,
      newCompanyRequest:
        typeof n?.newCompanyRequest === "boolean"
          ? n.newCompanyRequest
          : EMPTY_ADMIN_SETTINGS.notifications.newCompanyRequest,
      weeklyReport:
        typeof n?.weeklyReport === "boolean" ? n.weeklyReport : EMPTY_ADMIN_SETTINGS.notifications.weeklyReport,
    },
    privacy: {
      showFullAuditDetails:
        typeof p?.showFullAuditDetails === "boolean"
          ? p.showFullAuditDetails
          : EMPTY_ADMIN_SETTINGS.privacy.showFullAuditDetails,
      maskPersonalEmails:
        typeof p?.maskPersonalEmails === "boolean"
          ? p.maskPersonalEmails
          : EMPTY_ADMIN_SETTINGS.privacy.maskPersonalEmails,
    },
    preferences: {
      uiLocale:
        pref?.uiLocale === "en" || pref?.uiLocale === "fr" ? pref.uiLocale : EMPTY_ADMIN_SETTINGS.preferences.uiLocale,
    },
    security: {
      twoFactorEnabled:
        typeof s?.twoFactorEnabled === "boolean" ? s.twoFactorEnabled : EMPTY_ADMIN_SETTINGS.security.twoFactorEnabled,
      passwordUpdatedAt: typeof s?.passwordUpdatedAt === "string" ? s.passwordUpdatedAt : undefined,
    },
  };
}

export function mergeAdminSettings(
  base: AdminSettings,
  patch: Partial<{
    notifications: Partial<AdminSettings["notifications"]>;
    privacy: Partial<AdminSettings["privacy"]>;
    preferences: Partial<AdminSettings["preferences"]>;
    security: Partial<AdminSettings["security"]>;
  }>,
): AdminSettings {
  return {
    notifications: { ...base.notifications, ...(patch.notifications ?? {}) },
    privacy: { ...base.privacy, ...(patch.privacy ?? {}) },
    preferences: { ...base.preferences, ...(patch.preferences ?? {}) },
    security: { ...base.security, ...(patch.security ?? {}) },
  };
}
