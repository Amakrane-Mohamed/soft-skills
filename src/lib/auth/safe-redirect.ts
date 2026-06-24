/**
 * Only allow same-origin relative paths for the current locale (open-redirect safe).
 * Used for `?next=` after login / OAuth.
 */
export function isSafeRelativeNextPath(
  locale: string,
  next: string,
): boolean {
  if (!next.startsWith("/") || next.includes("//") || next.includes("..")) {
    return false;
  }
  return next.startsWith(`/${locale}/`);
}
