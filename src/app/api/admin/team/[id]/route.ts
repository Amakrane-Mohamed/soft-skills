import { NextResponse, type NextRequest } from "next/server";
import { getAdminSessionFromCookieStore } from "@/lib/admin/admin-api-auth";
import { hashAdminPassword, isValidAdminPassword } from "@/lib/admin/admin-password";
import { normalizeAdminEmail } from "@/lib/admin/admin-team";
import { getSupabaseServiceRoleClient } from "@/lib/supabase/service-role";

type PatchBody = {
  initialPassword?: string;
};

/** Set login password for a member who does not have one yet (e.g. added before this feature). */
export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const session = getAdminSessionFromCookieStore(request.cookies);
  if (!session) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!id?.trim()) {
    return NextResponse.json({ error: "missing_id" }, { status: 400 });
  }

  let body: PatchBody;
  try {
    body = (await request.json()) as PatchBody;
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const initialPassword = String(body.initialPassword ?? "");
  if (!isValidAdminPassword(initialPassword)) {
    return NextResponse.json({ error: "weak_password" }, { status: 400 });
  }

  const admin = getSupabaseServiceRoleClient();
  if (!admin) {
    return NextResponse.json({ error: "service_unconfigured" }, { status: 503 });
  }

  const { data: target, error: readErr } = await admin
    .from("admin_team_members")
    .select("id, password_hash")
    .eq("id", id)
    .maybeSingle();

  if (readErr) {
    return NextResponse.json({ error: readErr.message }, { status: 500 });
  }
  if (!target) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  if (typeof target.password_hash === "string" && target.password_hash.length > 0) {
    return NextResponse.json({ error: "password_already_set" }, { status: 400 });
  }

  const now = new Date().toISOString();
  const { error: updateErr } = await admin
    .from("admin_team_members")
    .update({
      password_hash: hashAdminPassword(initialPassword),
      updated_at: now,
    })
    .eq("id", id);

  if (updateErr) {
    return NextResponse.json({ error: updateErr.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const session = getAdminSessionFromCookieStore(request.cookies);
  if (!session) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!id?.trim()) {
    return NextResponse.json({ error: "missing_id" }, { status: 400 });
  }

  const admin = getSupabaseServiceRoleClient();
  if (!admin) {
    return NextResponse.json({ error: "service_unconfigured" }, { status: 503 });
  }

  const sessionEmail = normalizeAdminEmail(session.email);

  const { data: target, error: readErr } = await admin
    .from("admin_team_members")
    .select("id, email, role")
    .eq("id", id)
    .maybeSingle();

  if (readErr) {
    return NextResponse.json({ error: readErr.message }, { status: 500 });
  }
  if (!target) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  if (normalizeAdminEmail(target.email) === sessionEmail) {
    return NextResponse.json({ error: "cannot_remove_self" }, { status: 400 });
  }

  if (target.role === "super") {
    const { count } = await admin
      .from("admin_team_members")
      .select("id", { count: "exact", head: true })
      .eq("role", "super");
    if ((count ?? 0) <= 1) {
      return NextResponse.json({ error: "last_super_admin" }, { status: 400 });
    }
  }

  const { error: delErr } = await admin.from("admin_team_members").delete().eq("id", id);
  if (delErr) {
    return NextResponse.json({ error: delErr.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
