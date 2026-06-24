/** Two-letter initials for the admin sidebar avatar (from email local part). */
export function adminInitialsFromEmail(email: string): string {
  const local = email.split("@")[0]?.replace(/[^a-zA-Z0-9]/g, "") ?? "";
  if (local.length >= 2) {
    return `${local[0]!}${local[1]!}`.toUpperCase();
  }
  if (local.length === 1) {
    return `${local[0]!}${local[0]!}`.toUpperCase();
  }
  return "AD";
}
