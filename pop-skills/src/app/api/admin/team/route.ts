import { NextResponse, type NextRequest } from "next/server";
import { getAdminSessionFromCookieStore } from "@/lib/admin/admin-api-auth";
import {
  displayNameFromAdminEmail,
  isAdminTeamRole,
  mapAdminTeamRow,
  normalizeAdminEmail,
  type AdminTeamMemberRow,
} from "@/lib/admin/admin-team";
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
    .select("id, email, full_name, role, last_seen_at, created_at")
    .order("created_at", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const members = (data ?? []).map((row) =>
    mapAdminTeamRow(row as AdminTeamMemberRow, sessionEmail),
  );

  return NextResponse.json({ members });
}

type PostBody = {
  fullName?: string;
  email?: string;
  role?: string;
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

  if (!fullName || !email || !email.includes("@")) {
    return NextResponse.json({ error: "invalid_fields" }, { status: 400 });
  }
  if (!isAdminTeamRole(role)) {
    return NextResponse.json({ error: "invalid_role" }, { status: 400 });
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
      created_at: now,
      updated_at: now,
    })
    .select("id, email, full_name, role, last_seen_at, created_at")
    .single();

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json({ error: "email_exists" }, { status: 409 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const member = mapAdminTeamRow(data as AdminTeamMemberRow, normalizeAdminEmail(session.email));
  return NextResponse.json({ member }, { status: 201 });
}
