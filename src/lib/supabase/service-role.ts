import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Admin client for storage bucket creation / uploads when the bucket may not exist yet.
 * Set `SUPABASE_SERVICE_ROLE_KEY` in `.env.local` (Dashboard → Project Settings → API — never expose to the browser).
 */
export function getSupabaseServiceRoleClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
