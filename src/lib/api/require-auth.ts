import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { User } from "@supabase/supabase-js";

type AuthResult =
  | { ok: true; user: User }
  | { ok: false; status: 401 };

/** Require a logged-in Supabase user for API route handlers. */
export async function requireApiUser(): Promise<AuthResult> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, status: 401 };
  }

  return { ok: true, user };
}
