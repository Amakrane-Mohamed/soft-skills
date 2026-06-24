export const ADMIN_SETTINGS_TAB_IDS = [
  "compte",
  "securite",
  "notifications",
  "confidentialite",
  "equipe",
  "preferences",
] as const;

export type AdminSettingsTabId = (typeof ADMIN_SETTINGS_TAB_IDS)[number];

export function parseAdminSettingsTab(raw: string | undefined): AdminSettingsTabId {
  if (raw && (ADMIN_SETTINGS_TAB_IDS as readonly string[]).includes(raw)) {
    return raw as AdminSettingsTabId;
  }
  return "compte";
}
