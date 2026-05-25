import { ADMIN_SESSION_COOKIE, parseAdminSessionValue } from "@/lib/admin-auth";

type CookieGet = { get(name: string): { value: string } | undefined };

export function getAdminSessionFromCookieStore(store: CookieGet): { email: string } | null {
  const raw = store.get(ADMIN_SESSION_COOKIE)?.value;
  if (!raw) return null;
  return parseAdminSessionValue(raw);
}
