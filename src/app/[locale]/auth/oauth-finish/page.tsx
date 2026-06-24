import { AuthCallbackClient } from "../callback/auth-callback-client";

/** Browser fallback when the server cannot exchange the OAuth PKCE code. */
export default async function OAuthFinishPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  return (
    <AuthCallbackClient locale={locale === "en" ? "en" : "fr"} />
  );
}
