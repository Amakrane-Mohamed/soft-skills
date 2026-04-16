import type { SupabaseClient } from "@supabase/supabase-js";

/** Persisted in `public.enterprise_contract_validation.status` */
export const ENTERPRISE_CONTRACT_STATUSES = [
  "pending_validation",
  "validated",
  "rejected",
] as const;

export type EnterpriseContractStatus = (typeof ENTERPRISE_CONTRACT_STATUSES)[number];

export function isEnterpriseContractStatus(value: unknown): value is EnterpriseContractStatus {
  return (
    typeof value === "string" &&
    (ENTERPRISE_CONTRACT_STATUSES as readonly string[]).includes(value)
  );
}

/**
 * Resolves contract gate for the enterprise dashboard.
 * Missing row means the account has not been validated yet (same as pending).
 */
export async function getEnterpriseContractStatus(
  supabase: SupabaseClient,
  userId: string,
): Promise<EnterpriseContractStatus> {
  const { data, error } = await supabase
    .from("enterprise_contract_validation")
    .select("status")
    .eq("user_id", userId)
    .maybeSingle();

  if (error || !data?.status) return "pending_validation";
  return isEnterpriseContractStatus(data.status) ? data.status : "pending_validation";
}

/**
 * Call after the enterprise submits the contracting step (before redirect).
 * Does not downgrade rows already marked validated by admin (server-side policy + client guard).
 */
export async function recordEnterpriseContractSubmitted(
  supabase: SupabaseClient,
  userId: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  const { data: existing, error: readErr } = await supabase
    .from("enterprise_contract_validation")
    .select("status")
    .eq("user_id", userId)
    .maybeSingle();

  if (readErr) return { ok: false, message: readErr.message };

  if (existing?.status === "validated") return { ok: true };

  const now = new Date().toISOString();

  if (!existing) {
    const { error: insErr } = await supabase.from("enterprise_contract_validation").insert({
      user_id: userId,
      status: "pending_validation",
      submitted_at: now,
      updated_at: now,
    });
    if (insErr) return { ok: false, message: insErr.message };
    return { ok: true };
  }

  const { error: upErr } = await supabase
    .from("enterprise_contract_validation")
    .update({
      status: "pending_validation",
      submitted_at: now,
      updated_at: now,
    })
    .eq("user_id", userId);

  if (upErr) return { ok: false, message: upErr.message };
  return { ok: true };
}
