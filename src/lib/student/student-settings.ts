/** Persisted under `user_metadata.student_settings` */

export type StudentSettings = {
  notifications: {
    matchingOffers: boolean;
    applicationUpdates: boolean;
    newsletter: boolean;
  };
  privacy: {
    profileVisibleToRecruiters: boolean;
    shareDataWithCompanies: boolean;
  };
  preferences: {
    uiLocale: "fr" | "en";
  };
  security: {
    twoFactorEnabled: boolean;
    passwordUpdatedAt?: string;
  };
  account: {
    status: "active" | "deactivated";
  };
  internship: {
    /** Preferred internship areas / zones (free text) */
    preferredZones: string;
  };
};

export const EMPTY_STUDENT_SETTINGS: StudentSettings = {
  notifications: {
    matchingOffers: true,
    applicationUpdates: true,
    newsletter: false,
  },
  privacy: {
    profileVisibleToRecruiters: true,
    shareDataWithCompanies: false,
  },
  preferences: {
    uiLocale: "fr",
  },
  security: {
    twoFactorEnabled: false,
  },
  account: {
    status: "active",
  },
  internship: {
    preferredZones: "",
  },
};

export function parseStudentSettings(raw: unknown): StudentSettings {
  if (!raw || typeof raw !== "object") return { ...EMPTY_STUDENT_SETTINGS };
  const o = raw as Record<string, unknown>;
  const n = o.notifications as Record<string, unknown> | undefined;
  const p = o.privacy as Record<string, unknown> | undefined;
  const pref = o.preferences as Record<string, unknown> | undefined;
  const s = o.security as Record<string, unknown> | undefined;
  const a = o.account as Record<string, unknown> | undefined;
  const i = o.internship as Record<string, unknown> | undefined;

  return {
    notifications: {
      matchingOffers:
        typeof n?.matchingOffers === "boolean" ? n.matchingOffers : EMPTY_STUDENT_SETTINGS.notifications.matchingOffers,
      applicationUpdates:
        typeof n?.applicationUpdates === "boolean"
          ? n.applicationUpdates
          : EMPTY_STUDENT_SETTINGS.notifications.applicationUpdates,
      newsletter: typeof n?.newsletter === "boolean" ? n.newsletter : EMPTY_STUDENT_SETTINGS.notifications.newsletter,
    },
    privacy: {
      profileVisibleToRecruiters:
        typeof p?.profileVisibleToRecruiters === "boolean"
          ? p.profileVisibleToRecruiters
          : EMPTY_STUDENT_SETTINGS.privacy.profileVisibleToRecruiters,
      shareDataWithCompanies:
        typeof p?.shareDataWithCompanies === "boolean"
          ? p.shareDataWithCompanies
          : EMPTY_STUDENT_SETTINGS.privacy.shareDataWithCompanies,
    },
    preferences: {
      uiLocale: pref?.uiLocale === "en" || pref?.uiLocale === "fr" ? pref.uiLocale : EMPTY_STUDENT_SETTINGS.preferences.uiLocale,
    },
    security: {
      twoFactorEnabled:
        typeof s?.twoFactorEnabled === "boolean" ? s.twoFactorEnabled : EMPTY_STUDENT_SETTINGS.security.twoFactorEnabled,
      passwordUpdatedAt: typeof s?.passwordUpdatedAt === "string" ? s.passwordUpdatedAt : undefined,
    },
    account: {
      status: a?.status === "deactivated" ? "deactivated" : "active",
    },
    internship: {
      preferredZones: typeof i?.preferredZones === "string" ? i.preferredZones : EMPTY_STUDENT_SETTINGS.internship.preferredZones,
    },
  };
}

export function mergeStudentSettings(
  base: StudentSettings,
  patch: Partial<{
    notifications: Partial<StudentSettings["notifications"]>;
    privacy: Partial<StudentSettings["privacy"]>;
    preferences: Partial<StudentSettings["preferences"]>;
    security: Partial<StudentSettings["security"]>;
    account: Partial<StudentSettings["account"]>;
    internship: Partial<StudentSettings["internship"]>;
  }>,
): StudentSettings {
  return {
    notifications: { ...base.notifications, ...(patch.notifications ?? {}) },
    privacy: { ...base.privacy, ...(patch.privacy ?? {}) },
    preferences: { ...base.preferences, ...(patch.preferences ?? {}) },
    security: { ...base.security, ...(patch.security ?? {}) },
    account: { ...base.account, ...(patch.account ?? {}) },
    internship: { ...base.internship, ...(patch.internship ?? {}) },
  };
}
