/**
 * Google OAuth (Supabase → Authentication → Providers → Google).
 * Set `NEXT_PUBLIC_SHOW_GOOGLE_AUTH=false` to hide the button without removing code.
 * @default true
 */
export const SHOW_GOOGLE_AUTH =
  process.env.NEXT_PUBLIC_SHOW_GOOGLE_AUTH !== "false" &&
  process.env.NEXT_PUBLIC_SHOW_GOOGLE_AUTH !== "0";
