import { NextResponse, type NextRequest } from "next/server";
import { getDemoAdminEmail } from "@/lib/admin-auth";
import { getAdminSessionFromCookieStore } from "@/lib/admin/admin-api-auth";
import {
  displayNameFromAdminEmail,
  isAdminTeamRole,
  mapAdminTeamRow,
  normalizeAdminEmail,
  type AdminTeamMemberRow,
} from "@/lib/admin/admin-team";
import { hashAdminPassword, isValidAdminPassword } from "@/lib/admin/admin-password";
import { getSupabaseServiceRoleClient } from "@/lib/supabase/service-role";

async function touchLastSeen(admin: NonNullable<ReturnType<typeof getSupabaseServiceRoleClient>>, email: string) {
  const now = new Date().toISOString();
  await admin
    .from("admin_team_members")
    .update({ last_seen_at: now, updated_at: now })
    .eq("email", email);
}

async function bootstrapIfEmpty(
  admin: NonNullable<ReturnType<typeof getSupabaseServiceRoleClient>>,
  sessionEmail: string,
) {
  const { count } = await admin
    .from("admin_team_members")
    .select("id", { count: "exact", head: true });

  if ((count ?? 0) > 0) return;

  const email = normalizeAdminEmail(sessionEmail);
  const now = new Date().toISOString();
  await admin.from("admin_team_members").insert({
    email,
    full_name: displayNameFromAdminEmail(email),
    role: "super",
    last_seen_at: now,
    created_at: now,
    updated_at: now,
  });
}

export async function GET(request: NextRequest) {
  const session = getAdminSessionFromCookieStore(request.cookies);
  if (!session) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const admin = getSupabaseServiceRoleClient();
  if (!admin) {
    return NextResponse.json({ error: "service_unconfigured" }, { status: 503 });
  }

  const sessionEmail = normalizeAdminEmail(session.email);
  await bootstrapIfEmpty(admin, sessionEmail);
  await touchLastSeen(admin, sessionEmail);

  const { data, error } = await admin
    .from("admin_team_members")
    .select("id, email, full_name, role, last_seen_at, created_at, password_hash")
    .order("created_at", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const members = (data ?? []).map((row) => {
    const r = row as AdminTeamMemberRow & { password_hash?: string | null };
    const hasHash = typeof r.password_hash === "string" && r.password_hash.length > 0;
    const isDemoAdmin = normalizeAdminEmail(r.email) === getDemoAdminEmail().toLowerCase();
    const loginReady = hasHash || isDemoAdmin;
    return mapAdminTeamRow(r, sessionEmail, loginReady);
  });

  return NextResponse.json({ members });
}

type PostBody = {
  fullName?: string;
  email?: string;
  role?: string;
  initialPassword?: string;
};

export async function POST(request: NextRequest) {
  const session = getAdminSessionFromCookieStore(request.cookies);
  if (!session) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  let body: PostBody;
  try {
    body = (await request.json()) as PostBody;
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const fullName = String(body.fullName ?? "").trim();
  const email = normalizeAdminEmail(String(body.email ?? ""));
  const role = String(body.role ?? "");
  const initialPassword = String(body.initialPassword ?? "");

  if (!fullName || !email || !email.includes("@") || !initialPassword) {
    return NextResponse.json({ error: "invalid_fields" }, { status: 400 });
  }
  if (!isAdminTeamRole(role)) {
    return NextResponse.json({ error: "invalid_role" }, { status: 400 });
  }
  if (!isValidAdminPassword(initialPassword)) {
    return NextResponse.json({ error: "weak_password" }, { status: 400 });
  }

  const admin = getSupabaseServiceRoleClient();
  if (!admin) {
    return NextResponse.json({ error: "service_unconfigured" }, { status: 503 });
  }

  const now = new Date().toISOString();
  const { data, error } = await admin
    .from("admin_team_members")
    .insert({
      email,
      full_name: fullName,
      role,
      password_hash: hashAdminPassword(initialPassword),
      created_at: now,
      updated_at: now,
    })
    .select("id, email, full_name, role, last_seen_at, created_at, password_hash")
    .single();

  if (error) {
    if (error.code === "23505") {
      const { data: existing, error: readErr } = await admin
        .from("admin_team_members")
        .select("id, email, full_name, role, last_seen_at, created_at, password_hash")
        .eq("email", email)
        .maybeSingle();

      if (readErr || !existing) {
        return NextResponse.json({ error: "email_exists" }, { status: 409 });
      }

      const hasHash =
        typeof existing.password_hash === "string" && existing.password_hash.length > 0;
      if (hasHash) {
        return NextResponse.json({ error: "email_exists" }, { status: 409 });
      }

      const { data: updated, error: updateErr } = await admin
        .from("admin_team_members")
        .update({
          full_name: fullName,
          role,
          password_hash: hashAdminPassword(initialPassword),
          updated_at: now,
        })
        .eq("id", existing.id)
        .select("id, email, full_name, role, last_seen_at, created_at, password_hash")
        .single();

      if (updateErr || !updated) {
        return NextResponse.json({ error: updateErr?.message ?? "update_failed" }, { status: 500 });
      }

      const row = updated as AdminTeamMemberRow & { password_hash?: string | null };
      const member = mapAdminTeamRow(row, normalizeAdminEmail(session.email), true);
      return NextResponse.json({ member, passwordSetOnExisting: true }, { status: 200 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const row = data as AdminTeamMemberRow & { password_hash?: string | null };
  const member = mapAdminTeamRow(row, normalizeAdminEmail(session.email), Boolean(row.password_hash));
  return NextResponse.json({ member }, { status: 201 });
}
