export const STUDENT_SETTINGS_TAB_IDS = [
  "compte",
  "securite",
  "notifications",
  "confidentialite",
  "preferences",
  "stages",
  "danger",
] as const;

export type StudentSettingsTabId = (typeof STUDENT_SETTINGS_TAB_IDS)[number];

export function parseStudentSettingsTab(raw: string | undefined): StudentSettingsTabId {
  if (raw && (STUDENT_SETTINGS_TAB_IDS as readonly string[]).includes(raw)) return raw as StudentSettingsTabId;
  return "compte";
}
