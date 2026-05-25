import { NextResponse, type NextRequest } from "next/server";
import { getAdminSessionFromCookieStore } from "@/lib/admin/admin-api-auth";
import { normalizeAdminEmail } from "@/lib/admin/admin-team";
import { getSupabaseServiceRoleClient } from "@/lib/supabase/service-role";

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
