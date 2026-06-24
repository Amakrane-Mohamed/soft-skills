import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { parseCookie } from "cookie";
import { NextResponse } from "next/server";

type OutboundCookie = { name: string; value: string; options: CookieOptions };

/** Access token sent by the browser when Supabase session is not in Cookie headers. */
export function getBearerTokenFromRequest(request: Request): string | null {
  const raw = request.headers.get("authorization");
  if (!raw) return null;
  const m = /^Bearer\s+(\S+)/i.exec(raw.trim());
  return m?.[1] ?? null;
}

/**
 * Supabase server client for Route Handlers: reads the raw `Cookie` header (more
 * reliable than `cookies()` from `next/headers` on some POST + FormData flows)
 * and captures `setAll` output so it can be merged onto the JSON response.
 */
export function createSupabaseRouteHandlerClient(request: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error(
      "Missing Supabase env vars. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    );
  }

  const outboundCookies: OutboundCookie[] = [];
  const outboundHeaders: Record<string, string> = {};

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll(_keyHints?: string[]) {
        const raw = request.headers.get("cookie") ?? "";
        const jar = parseCookie(raw);
        return Object.entries(jar).map(([name, value]) => ({
          name,
          value: value ?? "",
        }));
      },
      setAll(cookiesToSet, headers) {
        outboundCookies.push(...cookiesToSet);
        Object.assign(outboundHeaders, headers);
      },
    },
  });

  function applyOutboundToResponse(res: NextResponse) {
    for (const [k, v] of Object.entries(outboundHeaders)) {
      res.headers.set(k, v);
    }
    for (const { name, value, options } of outboundCookies) {
      if (value) {
        res.cookies.set(name, value, options);
      } else {
        res.cookies.delete(name);
      }
    }
    return res;
  }

  return { supabase, applyOutboundToResponse };
}
