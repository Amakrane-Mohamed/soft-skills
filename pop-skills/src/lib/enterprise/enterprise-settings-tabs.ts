export const ENTERPRISE_SETTINGS_TAB_IDS = [
  "entreprise",
  "securite",
  "notifications",
  "confidentialite",
  "preferences",
  "danger",
] as const;

export type EnterpriseSettingsTabId = (typeof ENTERPRISE_SETTINGS_TAB_IDS)[number];

export function parseEnterpriseSettingsTab(raw: string | undefined): EnterpriseSettingsTabId {
  if (raw && ENTERPRISE_SETTINGS_TAB_IDS.includes(raw as EnterpriseSettingsTabId)) {
    return raw as EnterpriseSettingsTabId;
  }
  return "entreprise";
}
