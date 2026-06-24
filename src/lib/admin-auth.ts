import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_SESSION_COOKIE = "popskills_admin_session";

const DEV_ADMIN_EMAIL = "admin@gmail.com";
const DEV_ADMIN_PASSWORD = "1234567890";
const DEV_SESSION_SECRET = "dev-admin-session-secret-change-in-production";

function isProduction(): boolean {
  return process.env.NODE_ENV === "production";
}

/** Demo admin — override via env in production. */
export function getDemoAdminEmail(): string {
  const email = process.env.ADMIN_DEMO_EMAIL?.trim();
  if (email) return email;
  if (isProduction()) {
    throw new Error("ADMIN_DEMO_EMAIL must be set in production");
  }
  return DEV_ADMIN_EMAIL;
}

export function getDemoAdminPassword(): string {
  const password = process.env.ADMIN_DEMO_PASSWORD;
  if (password) return password;
  if (isProduction()) {
    throw new Error("ADMIN_DEMO_PASSWORD must be set in production");
  }
  return DEV_ADMIN_PASSWORD;
}

function signingSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (secret) return secret;
  if (isProduction()) {
    throw new Error("ADMIN_SESSION_SECRET must be set in production");
  }
  return DEV_SESSION_SECRET;
}

function signPayload(payload: string): string {
  return createHmac("sha256", signingSecret()).update(payload).digest("hex");
}

export function buildAdminSessionValue(
  email: string,
  expiresAtSec: number,
): string {
  const payload = `${email}|${expiresAtSec}`;
  const sig = signPayload(payload);
  return Buffer.from(`${payload}|${sig}`, "utf8").toString("base64url");
}

export function parseAdminSessionValue(
  token: string,
): { email: string } | null {
  try {
    const raw = Buffer.from(token, "base64url").toString("utf8");
    const lastBar = raw.lastIndexOf("|");
    if (lastBar === -1) return null;
    const sig = raw.slice(lastBar + 1);
    const rest = raw.slice(0, lastBar);
    const secondBar = rest.lastIndexOf("|");
    if (secondBar === -1) return null;
    const email = rest.slice(0, secondBar);
    const expStr = rest.slice(secondBar + 1);
    const exp = Number(expStr);
    if (!email || !Number.isFinite(exp) || exp < Date.now() / 1000) {
      return null;
    }
    const signedPart = `${email}|${expStr}`;
    const expected = signPayload(signedPart);
    const a = Buffer.from(sig, "hex");
    const b = Buffer.from(expected, "hex");
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
    return { email };
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<{ email: string } | null> {
  const jar = await cookies();
  const raw = jar.get(ADMIN_SESSION_COOKIE)?.value;
  if (!raw) return null;
  return parseAdminSessionValue(raw);
}
