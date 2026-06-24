import { NextResponse, type NextRequest } from "next/server";
import { getAdminSessionFromCookieStore } from "@/lib/admin/admin-api-auth";
import {
  displayNameFromAdminEmail,
  normalizeAdminEmail,
} from "@/lib/admin/admin-team";
import {
  mergeAdminSettings,
  parseAdminSettings,
  type AdminSettings,
} from "@/lib/admin/admin-settings";
import { getSupabaseServiceRoleClient } from "@/lib/supabase/service-role";

type AdminProfileRow = {
  email: string;
  full_name: string;
  phone: string | null;
  settings: unknown;
};

async function loadMember(admin: NonNullable<ReturnType<typeof getSupabaseServiceRoleClient>>, email: string) {
  const { data, error } = await admin
    .from("admin_team_members")
    .select("email, full_name, phone, settings")
    .eq("email", email)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data as AdminProfileRow | null;
}

async function ensureMember(
  admin: NonNullable<ReturnType<typeof getSupabaseServiceRoleClient>>,
  email: string,
) {
  const existing = await loadMember(admin, email);
  if (existing) return existing;

  const now = new Date().toISOString();
  const { data, error } = await admin
    .from("admin_team_members")
    .insert({
      email,
      full_name: displayNameFromAdminEmail(email),
      phone: "",
      settings: {},
      role: "super",
      last_seen_at: now,
      created_at: now,
      updated_at: now,
    })
    .select("email, full_name, phone, settings")
    .single();

  if (error) throw new Error(error.message);
  return data as AdminProfileRow;
}

function toProfileDto(row: AdminProfileRow) {
  return {
    fullName: row.full_name,
    email: row.email,
    phone: row.phone ?? "",
    settings: parseAdminSettings(row.settings),
  };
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

  try {
    const email = normalizeAdminEmail(session.email);
    const row = await ensureMember(admin, email);
    return NextResponse.json(toProfileDto(row));
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "load_failed" }, { status: 500 });
  }
}

type PatchBody = {
  fullName?: string;
  phone?: string;
  settings?: Partial<{
    notifications: Partial<AdminSettings["notifications"]>;
    privacy: Partial<AdminSettings["privacy"]>;
    preferences: Partial<AdminSettings["preferences"]>;
    security: Partial<AdminSettings["security"]>;
  }>;
};

export async function PATCH(request: NextRequest) {
  const session = getAdminSessionFromCookieStore(request.cookies);
  if (!session) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  let body: PatchBody;
  try {
    body = (await request.json()) as PatchBody;
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const admin = getSupabaseServiceRoleClient();
  if (!admin) {
    return NextResponse.json({ error: "service_unconfigured" }, { status: 503 });
  }

  const email = normalizeAdminEmail(session.email);

  try {
    const current = await ensureMember(admin, email);
    const nextSettings =
      body.settings && typeof body.settings === "object"
        ? mergeAdminSettings(parseAdminSettings(current.settings), body.settings)
        : parseAdminSettings(current.settings);

    const patch: Record<string, unknown> = {
      settings: nextSettings,
      updated_at: new Date().toISOString(),
    };

    if (typeof body.fullName === "string") {
      const trimmed = body.fullName.trim();
      if (trimmed.length > 0) patch.full_name = trimmed;
    }
    if (typeof body.phone === "string") {
      patch.phone = body.phone.trim();
    }

    const { data, error } = await admin
      .from("admin_team_members")
      .update(patch)
      .eq("email", email)
      .select("email, full_name, phone, settings")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(toProfileDto(data as AdminProfileRow));
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "update_failed" }, { status: 500 });
  }
}
