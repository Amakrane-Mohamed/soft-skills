import { NextResponse, type NextRequest } from "next/server";
import { getAdminSessionFromCookieStore } from "@/lib/admin/admin-api-auth";
import { getSupabaseServiceRoleClient } from "@/lib/supabase/service-role";

type Body = {
  userId?: string;
  status?: "validated" | "rejected" | "pending_validation";
};

export async function PATCH(request: NextRequest) {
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

  const userId = typeof body.userId === "string" ? body.userId.trim() : "";
  const status = body.status;
  if (!userId || !status) {
    return NextResponse.json({ error: "missing_fields" }, { status: 400 });
  }
  if (!["validated", "rejected", "pending_validation"].includes(status)) {
    return NextResponse.json({ error: "invalid_status" }, { status: 400 });
  }

  const admin = getSupabaseServiceRoleClient();
  if (!admin) {
    return NextResponse.json({ error: "service_unconfigured" }, { status: 503 });
  }

  const now = new Date().toISOString();
  const validatedAt = status === "validated" ? now : null;

  const { data: existing } = await admin
    .from("enterprise_contract_validation")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();

  if (!existing) {
    const { error } = await admin.from("enterprise_contract_validation").insert({
      user_id: userId,
      status,
      submitted_at: now,
      validated_at: validatedAt,
      updated_at: now,
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  } else {
    const { error } = await admin
      .from("enterprise_contract_validation")
      .update({
        status,
        validated_at: validatedAt,
        updated_at: now,
      })
      .eq("user_id", userId);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
