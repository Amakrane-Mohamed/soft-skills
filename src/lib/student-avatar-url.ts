import type { SupabaseClient } from "@supabase/supabase-js";
import { parseStudentProfileExtended } from "@/lib/onboarding/student-profile-extended";

export function dicebearPersonasAvatarUrl(seed: string): string {
  return `https://api.dicebear.com/9.x/personas/svg?seed=${encodeURIComponent(seed)}`;
}

/** Same resolution order as the student profile page: custom photo, OAuth avatar, DiceBear. */
export function resolveStudentAvatarUrl(userId: string, userMetadata: unknown): string {
  const m =
    userMetadata && typeof userMetadata === "object"
      ? (userMetadata as Record<string, unknown>)
      : {};
  const ext = parseStudentProfileExtended(m.student_profile);
  const custom = ext.profilePhotoUrl.trim();
  if (custom.length > 0) return custom;
  const oauth = typeof m.avatar_url === "string" ? m.avatar_url.trim() : "";
  if (oauth.length > 0) return oauth;
  return dicebearPersonasAvatarUrl(userId);
}

/** Uploaded photo or OAuth avatar only — empty when the user has no custom profile image. */
export function resolveCustomStudentAvatarUrl(userMetadata: unknown): string {
  const m =
    userMetadata && typeof userMetadata === "object"
      ? (userMetadata as Record<string, unknown>)
      : {};
  const ext = parseStudentProfileExtended(m.student_profile);
  const custom = ext.profilePhotoUrl.trim();
  if (custom.length > 0) return custom;
  const oauth = typeof m.avatar_url === "string" ? m.avatar_url.trim() : "";
  if (oauth.length > 0) return oauth;
  return "";
}

const LIST_USERS_PER_PAGE = 1000;
const LIST_USERS_MAX_PAGES = 50;

export type StudentUserContextMaps = {
  avatarUrlByUserId: Map<string, string>;
  userMetadataByUserId: Map<string, Record<string, unknown>>;
};

/**
 * Resolves avatar URLs and raw Auth `user_metadata` for a set of user ids (admin client).
 * Any id not found after pagination gets a DiceBear URL and empty metadata.
 */
export async function buildStudentUserContextMaps(
  admin: SupabaseClient,
  wantedUserIds: Iterable<string>,
): Promise<StudentUserContextMaps> {
  const wanted = new Set(
    [...wantedUserIds].filter((id) => typeof id === "string" && id.trim().length > 0),
  );
  const avatarUrlByUserId = new Map<string, string>();
  const userMetadataByUserId = new Map<string, Record<string, unknown>>();
  let page = 1;
  while (avatarUrlByUserId.size < wanted.size && page <= LIST_USERS_MAX_PAGES) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: LIST_USERS_PER_PAGE });
    if (error || !data?.users?.length) break;
    for (const u of data.users) {
      if (!wanted.has(u.id)) continue;
      avatarUrlByUserId.set(u.id, resolveStudentAvatarUrl(u.id, u.user_metadata));
      userMetadataByUserId.set(u.id, {
        ...((u.user_metadata ?? {}) as Record<string, unknown>),
        ...(u.email ? { email: u.email } : {}),
      });
    }
    if (data.users.length < LIST_USERS_PER_PAGE) break;
    page++;
  }
  for (const id of wanted) {
    if (!avatarUrlByUserId.has(id)) avatarUrlByUserId.set(id, dicebearPersonasAvatarUrl(id));
    if (!userMetadataByUserId.has(id)) userMetadataByUserId.set(id, {});
  }
  return { avatarUrlByUserId, userMetadataByUserId };
}

/** Avatars only — use {@link buildStudentUserContextMaps} when you also need `user_metadata` per id. */
export async function buildStudentAvatarUrlMap(
  admin: SupabaseClient,
  wantedUserIds: Iterable<string>,
): Promise<Map<string, string>> {
  const { avatarUrlByUserId } = await buildStudentUserContextMaps(admin, wantedUserIds);
  return avatarUrlByUserId;
}
