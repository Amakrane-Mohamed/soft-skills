import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseServiceRoleClient } from "@/lib/supabase/service-role";

const BUCKET = "company-media";
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"];

function mediaTypeFromMime(mime: string): "image" | "video" | null {
  if (IMAGE_TYPES.includes(mime)) return "image";
  if (VIDEO_TYPES.includes(mime)) return "video";
  return null;
}

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid form data" }, { status: 400 });
  }

  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "No file provided" }, { status: 400 });

  const mediaType = mediaTypeFromMime(file.type);
  if (!mediaType) {
    return NextResponse.json({ error: "Unsupported file type. Use JPG, PNG, WebP, GIF, MP4, or WebM." }, { status: 400 });
  }

  const maxSize = mediaType === "video" ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
  if (file.size > maxSize) {
    const limitMb = maxSize / (1024 * 1024);
    return NextResponse.json({ error: `File exceeds ${limitMb} MB limit` }, { status: 400 });
  }

  const admin = getSupabaseServiceRoleClient();
  if (!admin) return NextResponse.json({ error: "Storage unavailable" }, { status: 500 });

  const { data: bucket } = await admin.storage.getBucket(BUCKET);
  if (!bucket) {
    const { error: createErr } = await admin.storage.createBucket(BUCKET, {
      public: true,
      fileSizeLimit: MAX_VIDEO_BYTES,
    });
    if (createErr) return NextResponse.json({ error: createErr.message }, { status: 500 });
  }

  const ext = file.name.split(".").pop()?.toLowerCase() ?? (mediaType === "video" ? "mp4" : "jpg");
  const path = `${user.id}/${Date.now()}-media.${ext}`;
  const bytes = await file.arrayBuffer();
  const safeContentType =
    mediaType === "video"
      ? VIDEO_TYPES.includes(file.type)
        ? file.type
        : "video/mp4"
      : IMAGE_TYPES.includes(file.type)
        ? file.type
        : "image/jpeg";

  const { error: uploadError } = await admin.storage
    .from(BUCKET)
    .upload(path, bytes, { contentType: safeContentType, upsert: true });

  if (uploadError) return NextResponse.json({ error: uploadError.message }, { status: 500 });

  const {
    data: { publicUrl },
  } = admin.storage.from(BUCKET).getPublicUrl(path);

  return NextResponse.json({ url: publicUrl, type: mediaType });
}
