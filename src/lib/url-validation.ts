/** Normalize user-entered URL (add https if missing). Returns empty string when input is blank. */
export function normalizeWebsiteUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export type UrlValidationResult =
  | { ok: true; normalized: string }
  | { ok: false; messageFr: string; messageEn: string };

/** Validates optional URL fields (website, portfolio). Empty is allowed. */
export function validateOptionalUrl(raw: string): UrlValidationResult {
  const trimmed = raw.trim();
  if (!trimmed) return { ok: true, normalized: "" };

  const normalized = normalizeWebsiteUrl(trimmed);
  try {
    const parsed = new URL(normalized);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      throw new Error("invalid protocol");
    }
    if (!parsed.hostname || parsed.hostname === "//" || !parsed.hostname.includes(".")) {
      throw new Error("invalid host");
    }
    return { ok: true, normalized };
  } catch {
    return {
      ok: false,
      messageFr: "URL invalide. Exemple : www.exemple.com",
      messageEn: "Invalid URL. Example: www.example.com",
    };
  }
}

export function urlErrorMessage(
  result: Extract<UrlValidationResult, { ok: false }>,
  locale: "fr" | "en",
): string {
  return locale === "fr" ? result.messageFr : result.messageEn;
}
