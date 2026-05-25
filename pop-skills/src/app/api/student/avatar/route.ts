import type { SupabaseClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseServiceRoleClient } from "@/lib/supabase/service-role";
import {
  mergeStudentProfileExtended,
  parseStudentProfileExtended,
} from "@/lib/onboarding/student-profile-extended";

const BUCKET = "student-avatars";
const MAX_BYTES = 2 * 1024 * 1024;

function isBucketMissingError(message: string) {
  const m = message.toLowerCase();
  return m.includes("bucket not found") || m.includes("not found") || m.includes("does not exist");
}

function bucketMissingUserMessage(request: Request) {
  const al = request.headers.get("accept-language") ?? "";
  const preferEn = al.toLowerCase().startsWith("en");
  if (preferEn) {
    return (
      'Storage bucket "student-avatars" does not exist. Either: (1) In Supabase Dashboard → Storage → New bucket, ' +
      "name it exactly student-avatars, enable Public; then run the SQL file supabase/migrations/20260417120000_student_avatars_bucket.sql " +
      "in SQL Editor if uploads still fail. Or (2) add SUPABASE_SERVICE_ROLE_KEY to .env.local (Dashboard → Project Settings → API → service_role secret) and restart the dev server so the bucket can be created automatically."
    );
  }
  return (
    'Le bucket Storage « student-avatars » est absent. Soit : (1) Supabase → Storage → New bucket, nom exact student-avatars, cocher Public ; ' +
    "puis exécuter le fichier SQL supabase/migrations/20260417120000_student_avatars_bucket.sql dans l’éditeur SQL si l’upload échoue encore. " +
    "Soit (2) ajouter SUPABASE_SERVICE_ROLE_KEY dans .env.local (Paramètres du projet → API → secret service_role), puis redémarrer le serveur."
  );
}

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid form data" }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Missing file" }, { status: 400 });
  }
  if (!file.type.startsWith("image/")) {
    return NextResponse.json({ error: "File must be an image" }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "Image too large (max 2 MB)" }, { status: 400 });
  }

  const admin = getSupabaseServiceRoleClient();
  /** Prefer service role for uploads (works before Storage RLS policies exist). */
  const primaryStorage = admin ?? supabase;

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_") || "avatar";
  const path = `${user.id}/avatar-${Date.now()}-${safeName}`;
  const bytes = new Uint8Array(await file.arrayBuffer());
  const contentType = file.type || "image/jpeg";

  async function uploadWith(client: SupabaseClient) {
    return client.storage.from(BUCKET).upload(path, bytes, {
      cacheControl: "3600",
      upsert: true,
      contentType,
    });
  }

  let { error: uploadError } = await uploadWith(primaryStorage);

  if (uploadError && isBucketMissingError(uploadError.message)) {
    if (admin) {
      const { error: bucketErr } = await admin.storage.createBucket(BUCKET, {
        public: true,
        fileSizeLimit: MAX_BYTES,
        allowedMimeTypes: ["image/jpeg", "image/png", "image/webp", "image/gif"],
      });
      const bucketErrMsg = bucketErr?.message?.toLowerCase() ?? "";
      if (
        bucketErr &&
        !bucketErrMsg.includes("already exists") &&
        !bucketErrMsg.includes("duplicate") &&
        !bucketErrMsg.includes("resource already exists")
      ) {
        return NextResponse.json({ error: bucketErr.message }, { status: 400 });
      }
      ({ error: uploadError } = await uploadWith(admin));
    } else {
      return NextResponse.json({ error: bucketMissingUserMessage(request) }, { status: 400 });
    }
  }

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 400 });
  }

  const publicClient = admin ?? supabase;
  const {
    data: { publicUrl },
  } = publicClient.storage.from(BUCKET).getPublicUrl(path);

  const current = parseStudentProfileExtended(user.user_metadata?.student_profile);
  const next = mergeStudentProfileExtended(current, { profilePhotoUrl: publicUrl });

  const { error: updateErr } = await supabase.auth.updateUser({
    data: {
      student_profile: next,
    },
  });

  if (updateErr) {
    return NextResponse.json({ error: updateErr.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true, student_profile: next });
}
