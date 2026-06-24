import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { DEFAULT_CV_INSIGHTS } from "@/lib/onboarding/cv-insights-default";
import { extractCvWithOpenAi } from "@/lib/onboarding/cv-openai-extract";
import {
  createSupabaseRouteHandlerClient,
  getBearerTokenFromRequest,
} from "@/lib/supabase/route-handler";

export const runtime = "nodejs";

const MAX_BYTES = 8 * 1024 * 1024;
const ALLOWED_MIME = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

function isAllowedFile(file: File): boolean {
  const lower = file.name.toLowerCase();
  const extOk = [".pdf", ".doc", ".docx"].some((ext) => lower.endsWith(ext));
  return ALLOWED_MIME.has(file.type) || extOk;
}

function mockCvExtracted() {
  return {
    ...DEFAULT_CV_INSIGHTS,
    source: "mock-no-openai-key" as const,
  };
}

function cvUploadSuccess(
  applyOutboundToResponse: (res: NextResponse) => NextResponse,
  path: string,
  fileName: string,
  cvPublicUrl: string,
  extracted: ReturnType<typeof mockCvExtracted> | Record<string, unknown>,
) {
  return applyOutboundToResponse(
    NextResponse.json({
      cvFilePath: path,
      cvFileName: fileName,
      cvPublicUrl,
      extracted,
    }),
  );
}

export async function POST(request: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !anonKey) {
    return NextResponse.json({ error: "Server misconfigured" }, { status: 500 });
  }

  const bearerToken = getBearerTokenFromRequest(request);

  let supabase: SupabaseClient;
  let applyOutboundToResponse: (res: NextResponse) => NextResponse;

  if (bearerToken) {
    // Session often lives in the browser client only; Cookie header may be empty.
    // JWT in Authorization is enough for getUser + Storage (global header) + Edge invoke.
    supabase = createClient(url, anonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
      global: {
        headers: { Authorization: `Bearer ${bearerToken}` },
      },
    });
    applyOutboundToResponse = (res) => res;
  } else {
    const ctx = createSupabaseRouteHandlerClient(request);
    supabase = ctx.supabase;
    applyOutboundToResponse = ctx.applyOutboundToResponse;
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return applyOutboundToResponse(
      NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    );
  }

  let accessToken: string | null = bearerToken;
  if (!accessToken) {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    accessToken = session?.access_token ?? null;
  }
  if (!accessToken) {
    const { data: refreshed, error: refreshError } = await supabase.auth.refreshSession();
    if (refreshError || !refreshed.session?.access_token) {
      return applyOutboundToResponse(
        NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
      );
    }
    accessToken = refreshed.session.access_token;
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return applyOutboundToResponse(
      NextResponse.json({ error: "Invalid form data" }, { status: 400 }),
    );
  }

  const file = formData.get("file");
  const localeRaw = formData.get("locale");

  if (!(file instanceof File) || file.size === 0) {
    return applyOutboundToResponse(
      NextResponse.json({ error: "Missing file" }, { status: 400 }),
    );
  }

  if (file.size > MAX_BYTES) {
    return applyOutboundToResponse(
      NextResponse.json({ error: "File too large" }, { status: 400 }),
    );
  }

  if (!isAllowedFile(file)) {
    return applyOutboundToResponse(
      NextResponse.json({ error: "Unsupported file type" }, { status: 400 }),
    );
  }

  const locale = localeRaw === "en" ? "en" : "fr";
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const path = `${user.id}/${Date.now()}-${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from("onboarding-cvs")
    .upload(path, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type || "application/octet-stream",
    });

  if (uploadError) {
    return applyOutboundToResponse(
      NextResponse.json({ error: uploadError.message }, { status: 400 }),
    );
  }

  const { data: publicData } = supabase.storage.from("onboarding-cvs").getPublicUrl(path);

  const skipOpenAiCv = process.env.ONBOARDING_OPENAI_CV === "false";
  const openAiKey = process.env.OPENAI_API_KEY?.trim();

  if (skipOpenAiCv) {
    return cvUploadSuccess(
      applyOutboundToResponse,
      path,
      file.name,
      publicData.publicUrl,
      mockCvExtracted(),
    );
  }

  if (openAiKey) {
    const { data: fileData, error: dlErr } = await supabase.storage
      .from("onboarding-cvs")
      .download(path);
    if (dlErr || !fileData) {
      return applyOutboundToResponse(
        NextResponse.json({ error: dlErr?.message ?? "Could not read uploaded CV" }, { status: 400 }),
      );
    }
    const buf = new Uint8Array(await fileData.arrayBuffer());
    const localResult = await extractCvWithOpenAi(buf, path, locale, openAiKey);
    if (localResult.ok) {
      return cvUploadSuccess(
        applyOutboundToResponse,
        path,
        file.name,
        publicData.publicUrl,
        localResult.insights,
      );
    }
    return cvUploadSuccess(
      applyOutboundToResponse,
      path,
      file.name,
      publicData.publicUrl,
      localResult.source === "mock-openai-error"
        ? { ...mockCvExtracted(), source: localResult.source, openaiStatus: localResult.openaiStatus }
        : { ...mockCvExtracted(), source: localResult.source },
    );
  }

  const supabaseUrl = url.replace(/\/$/, "");

  const edgeRes = await fetch(`${supabaseUrl}/functions/v1/extract-cv-profile`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
      apikey: anonKey,
    },
    body: JSON.stringify({
      cvPath: path,
      cvPublicUrl: publicData.publicUrl,
      locale,
    }),
  });

  const edgeText = await edgeRes.text();
  let extracted: unknown;
  try {
    extracted = edgeText ? JSON.parse(edgeText) : null;
  } catch {
    return cvUploadSuccess(
      applyOutboundToResponse,
      path,
      file.name,
      publicData.publicUrl,
      mockCvExtracted(),
    );
  }

  if (!edgeRes.ok) {
    if (edgeRes.status === 401) {
      const reason =
        extracted &&
        typeof extracted === "object" &&
        "reason" in extracted &&
        typeof (extracted as { reason: unknown }).reason === "string"
          ? (extracted as { reason: string }).reason
          : undefined;
      return applyOutboundToResponse(
        NextResponse.json(
          { error: "EDGE_FUNCTION_UNAUTHORIZED", reason },
          { status: 502 },
        ),
      );
    }
    const openaiStatus =
      extracted &&
      typeof extracted === "object" &&
      "openaiStatus" in extracted &&
      typeof (extracted as { openaiStatus: unknown }).openaiStatus === "number"
        ? (extracted as { openaiStatus: number }).openaiStatus
        : undefined;
    return cvUploadSuccess(
      applyOutboundToResponse,
      path,
      file.name,
      publicData.publicUrl,
      openaiStatus !== undefined
        ? { ...mockCvExtracted(), source: "mock-openai-error", openaiStatus }
        : mockCvExtracted(),
    );
  }

  return cvUploadSuccess(
    applyOutboundToResponse,
    path,
    file.name,
    publicData.publicUrl,
    extracted as Record<string, unknown>,
  );
}
