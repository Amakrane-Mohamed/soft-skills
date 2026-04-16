/** Persisted under `user_metadata.enterprise_settings` */
export type EnterpriseSettings = {
  notifications: {
    newMatches: boolean;
    matchingUpdates: boolean;
    contractUpdates: boolean;
    newsletter: boolean;
  };
  privacy: {
    profileVisible: boolean;
    showActiveOffers: boolean;
    autoMatching: boolean;
    shareDataWithCandidates: boolean;
  };
  preferences: {
    uiLocale: "fr" | "en";
  };
  security: {
    twoFactorEnabled: boolean;
    /** ISO date string of last password change (client-set) */
    passwordUpdatedAt?: string;
  };
  account: {
    status: "active" | "deactivated";
  };
};

export const EMPTY_ENTERPRISE_SETTINGS: EnterpriseSettings = {
  notifications: {
    newMatches: true,
    matchingUpdates: true,
    contractUpdates: true,
    newsletter: false,
  },
  privacy: {
    profileVisible: true,
    showActiveOffers: true,
    autoMatching: true,
    shareDataWithCandidates: false,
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
};

export function parseEnterpriseSettings(raw: unknown): EnterpriseSettings {
  if (!raw || typeof raw !== "object") return { ...EMPTY_ENTERPRISE_SETTINGS };
  const o = raw as Record<string, unknown>;
  const n = o.notifications as Record<string, unknown> | undefined;
  const p = o.privacy as Record<string, unknown> | undefined;
  const pref = o.preferences as Record<string, unknown> | undefined;
  const s = o.security as Record<string, unknown> | undefined;
  const a = o.account as Record<string, unknown> | undefined;

  return {
    notifications: {
      newMatches: typeof n?.newMatches === "boolean" ? n.newMatches : EMPTY_ENTERPRISE_SETTINGS.notifications.newMatches,
      matchingUpdates:
        typeof n?.matchingUpdates === "boolean" ? n.matchingUpdates : EMPTY_ENTERPRISE_SETTINGS.notifications.matchingUpdates,
      contractUpdates:
        typeof n?.contractUpdates === "boolean" ? n.contractUpdates : EMPTY_ENTERPRISE_SETTINGS.notifications.contractUpdates,
      newsletter: typeof n?.newsletter === "boolean" ? n.newsletter : EMPTY_ENTERPRISE_SETTINGS.notifications.newsletter,
    },
    privacy: {
      profileVisible: typeof p?.profileVisible === "boolean" ? p.profileVisible : EMPTY_ENTERPRISE_SETTINGS.privacy.profileVisible,
      showActiveOffers:
        typeof p?.showActiveOffers === "boolean" ? p.showActiveOffers : EMPTY_ENTERPRISE_SETTINGS.privacy.showActiveOffers,
      autoMatching: typeof p?.autoMatching === "boolean" ? p.autoMatching : EMPTY_ENTERPRISE_SETTINGS.privacy.autoMatching,
      shareDataWithCandidates:
        typeof p?.shareDataWithCandidates === "boolean"
          ? p.shareDataWithCandidates
          : EMPTY_ENTERPRISE_SETTINGS.privacy.shareDataWithCandidates,
    },
    preferences: {
      uiLocale: pref?.uiLocale === "en" || pref?.uiLocale === "fr" ? pref.uiLocale : EMPTY_ENTERPRISE_SETTINGS.preferences.uiLocale,
    },
    security: {
      twoFactorEnabled:
        typeof s?.twoFactorEnabled === "boolean" ? s.twoFactorEnabled : EMPTY_ENTERPRISE_SETTINGS.security.twoFactorEnabled,
      passwordUpdatedAt: typeof s?.passwordUpdatedAt === "string" ? s.passwordUpdatedAt : undefined,
    },
    account: {
      status: a?.status === "deactivated" ? "deactivated" : "active",
    },
  };
}

export function mergeEnterpriseSettings(
  base: EnterpriseSettings,
  patch: Partial<{
    notifications: Partial<EnterpriseSettings["notifications"]>;
    privacy: Partial<EnterpriseSettings["privacy"]>;
    preferences: Partial<EnterpriseSettings["preferences"]>;
    security: Partial<EnterpriseSettings["security"]>;
    account: Partial<EnterpriseSettings["account"]>;
  }>,
): EnterpriseSettings {
  return {
    notifications: { ...base.notifications, ...(patch.notifications ?? {}) },
    privacy: { ...base.privacy, ...(patch.privacy ?? {}) },
    preferences: { ...base.preferences, ...(patch.preferences ?? {}) },
    security: { ...base.security, ...(patch.security ?? {}) },
    account: { ...base.account, ...(patch.account ?? {}) },
  };
}
