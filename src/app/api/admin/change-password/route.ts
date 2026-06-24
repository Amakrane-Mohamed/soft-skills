import { NextResponse, type NextRequest } from "next/server";
import { getDemoAdminEmail, getDemoAdminPassword } from "@/lib/admin-auth";
import { getAdminSessionFromCookieStore } from "@/lib/admin/admin-api-auth";
import { hashAdminPassword, isValidAdminPassword, verifyAdminPassword } from "@/lib/admin/admin-password";
import { mergeAdminSettings, parseAdminSettings } from "@/lib/admin/admin-settings";
import { normalizeAdminEmail } from "@/lib/admin/admin-team";
import { getSupabaseServiceRoleClient } from "@/lib/supabase/service-role";

type Body = {
  currentPassword?: string;
  newPassword?: string;
};

export async function POST(request: NextRequest) {
  const session = getAdminSessionFromCookieStore(request.cookies);
  if (!session) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const currentPassword = String(body.currentPassword ?? "");
  const newPassword = String(body.newPassword ?? "");

  if (!currentPassword || !newPassword) {
    return NextResponse.json({ error: "missing_fields" }, { status: 400 });
  }
  if (!isValidAdminPassword(newPassword)) {
    return NextResponse.json({ error: "weak_password" }, { status: 400 });
  }

  const admin = getSupabaseServiceRoleClient();
  if (!admin) {
    return NextResponse.json({ error: "service_unconfigured" }, { status: 503 });
  }

  const email = normalizeAdminEmail(session.email);
  const { data: member, error: readErr } = await admin
    .from("admin_team_members")
    .select("password_hash, settings")
    .eq("email", email)
    .maybeSingle();

  if (readErr) {
    return NextResponse.json({ error: readErr.message }, { status: 500 });
  }

  const storedHash = typeof member?.password_hash === "string" ? member.password_hash : null;
  const demoMatch =
    email === normalizeAdminEmail(getDemoAdminEmail()) && currentPassword === getDemoAdminPassword();
  const hashMatch = storedHash ? verifyAdminPassword(currentPassword, storedHash) : false;

  if (!demoMatch && !hashMatch) {
    return NextResponse.json({ error: "invalid_current_password" }, { status: 401 });
  }

  const now = new Date().toISOString();
  const nextSettings = mergeAdminSettings(parseAdminSettings(member?.settings), {
    security: { passwordUpdatedAt: now },
  });

  const { error: updateErr } = await admin
    .from("admin_team_members")
    .update({
      password_hash: hashAdminPassword(newPassword),
      settings: nextSettings,
      updated_at: now,
    })
    .eq("email", email);

  if (updateErr) {
    return NextResponse.json({ error: updateErr.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, passwordUpdatedAt: now });
}
