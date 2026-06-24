import { NextResponse, type NextRequest } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  buildAdminSessionValue,
  getDemoAdminEmail,
  getDemoAdminPassword,
} from "@/lib/admin-auth";
import { verifyAdminPassword } from "@/lib/admin/admin-password";
import {
  displayNameFromAdminEmail,
  normalizeAdminEmail,
} from "@/lib/admin/admin-team";
import { getSupabaseServiceRoleClient } from "@/lib/supabase/service-role";

type Body = {
  email?: string;
  password?: string;
  rememberMe?: boolean;
  locale?: string;
  next?: string;
};

function isSafeRelativeNext(locale: string, next: string) {
  if (!next.startsWith("/") || next.includes("//") || next.includes("..")) {
    return false;
  }
  return next.startsWith(`/${locale}/`);
}

export async function POST(request: NextRequest) {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const locale = body.locale === "en" ? "en" : "fr";
  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  const rememberMe = Boolean(body.rememberMe);

  const expectedEmail = getDemoAdminEmail().toLowerCase();
  const expectedPassword = getDemoAdminPassword();

  const adminClient = getSupabaseServiceRoleClient();
  if (adminClient) {
    const { data: member } = await adminClient
      .from("admin_team_members")
      .select("password_hash")
      .eq("email", email)
      .maybeSingle();

    const storedHash = typeof member?.password_hash === "string" ? member.password_hash : null;
    if (storedHash) {
      if (!verifyAdminPassword(password, storedHash)) {
        return NextResponse.json({ error: "invalid_credentials" }, { status: 401 });
      }
    } else if (!member) {
      return NextResponse.json({ error: "invalid_credentials" }, { status: 401 });
    } else if (email !== expectedEmail || password !== expectedPassword) {
      return NextResponse.json({ error: "invalid_credentials" }, { status: 401 });
    }
  } else if (email !== expectedEmail || password !== expectedPassword) {
    return NextResponse.json({ error: "invalid_credentials" }, { status: 401 });
  }

  let nextPath = `/${locale}/parcours/admin`;
  if (body.next) {
    try {
      const decoded = decodeURIComponent(body.next);
      if (isSafeRelativeNext(locale, decoded)) nextPath = decoded;
    } catch {
      /* keep default */
    }
  }

  const nowSec = Math.floor(Date.now() / 1000);
  const ttlSec = rememberMe ? 60 * 60 * 24 * 30 : 60 * 60 * 24;
  const exp = nowSec + ttlSec;
  const value = buildAdminSessionValue(email, exp);

  if (adminClient) {
    const adminEmail = normalizeAdminEmail(email);
    const now = new Date().toISOString();
    const { data: existing } = await adminClient
      .from("admin_team_members")
      .select("id")
      .eq("email", adminEmail)
      .maybeSingle();
    if (existing) {
      await adminClient
        .from("admin_team_members")
        .update({ last_seen_at: now, updated_at: now })
        .eq("email", adminEmail);
    } else {
      await adminClient.from("admin_team_members").insert({
        email: adminEmail,
        full_name: displayNameFromAdminEmail(adminEmail),
        role: "super",
        last_seen_at: now,
        created_at: now,
        updated_at: now,
      });
    }
  }

  const res = NextResponse.json({ ok: true, next: nextPath });
  res.cookies.set(ADMIN_SESSION_COOKIE, value, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ttlSec,
  });
  return res;
}
