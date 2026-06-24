import { relativeTimeLabels } from "@/lib/format-relative";
import { dicebearPersonasAvatarUrl } from "@/lib/student-avatar-url";

export type AdminTeamRole = "super" | "moderator" | "manager";

export type AdminTeamMemberRow = {
  id: string;
  email: string;
  full_name: string;
  role: AdminTeamRole;
  last_seen_at: string | null;
  created_at: string;
};

export type AdminTeamMemberDto = {
  id: string;
  initials: string;
  name: string;
  email: string;
  avatarUrl: string;
  statusFr: string;
  statusEn: string;
  role: AdminTeamRole;
  /** True when the member can sign in (password has been set). */
  loginReady: boolean;
  isYou?: boolean;
  avatarBg?: string;
};

export function normalizeAdminEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function initialsFromName(name: string): string {
  const p = name.trim().split(/\s+/).filter(Boolean);
  if (p.length >= 2) return `${p[0]![0]}${p[1]![0]}`.toUpperCase();
  return (name.slice(0, 2).toUpperCase() || "??");
}

export function displayNameFromAdminEmail(email: string): string {
  const local = email.split("@")[0] ?? "admin";
  const cleaned = local.replace(/[._-]+/g, " ").trim();
  return cleaned
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

function activityStatus(lastSeenAt: string | null): { statusFr: string; statusEn: string } {
  if (!lastSeenAt) {
    return { statusFr: "Jamais connecté", statusEn: "Never signed in" };
  }
  const t = new Date(lastSeenAt).getTime();
  if (!Number.isFinite(t)) {
    return { statusFr: "Récemment", statusEn: "Recently" };
  }
  const diff = Date.now() - t;
  if (diff < 5 * 60 * 1000) {
    return { statusFr: "Actif maintenant", statusEn: "Active now" };
  }
  const rel = relativeTimeLabels(lastSeenAt);
  return { statusFr: rel.fr, statusEn: rel.en };
}

export function mapAdminTeamRow(
  row: AdminTeamMemberRow,
  sessionEmail: string,
  loginReady = false,
): AdminTeamMemberDto {
  const email = normalizeAdminEmail(row.email);
  const isYou = email === normalizeAdminEmail(sessionEmail);
  const { statusFr, statusEn } = activityStatus(row.last_seen_at);
  return {
    id: row.id,
    initials: initialsFromName(row.full_name),
    name: row.full_name,
    email,
    avatarUrl: dicebearPersonasAvatarUrl(email),
    statusFr,
    statusEn,
    role: row.role,
    loginReady,
    isYou,
    avatarBg: isYou ? undefined : "bg-[#E5F3FF]",
  };
}

export function isAdminTeamRole(value: string): value is AdminTeamRole {
  return value === "super" || value === "moderator" || value === "manager";
}
