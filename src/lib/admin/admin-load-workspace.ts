import type { SupabaseClient } from "@supabase/supabase-js";
import type { User } from "@supabase/supabase-js";
import type { AdminLocale } from "@/lib/admin-home-copy";
import type { AdminEnterpriseDetail, AdminEnterpriseRow, AdminEnterpriseStatus } from "@/lib/admin/admin-enterprise-types";
import type { AdminHomeActivity, AdminHomeCandidatePreview, AdminHomeCompanyPreview, AdminHomeDashboardData } from "@/lib/admin/admin-home-types";
import type { AdminTalentDetail, AdminTalentRow, AdminTalentStatus } from "@/lib/admin/admin-talent-types";
import { getSectorLabelById } from "@/lib/assessments/candidate-audit-data";
import { companyInitialsLogoUrl } from "@/lib/company-branding";
import {
  buildStudentHardSkills,
  mergeStudentPayloadForScoring,
} from "@/lib/matching/offer-student-score";
import { parseCompanyProfileFromMetadata } from "@/lib/onboarding/company-profile-parser";
import {
  parseStudentProfileExtended,
  type StudentProfileExtended,
} from "@/lib/onboarding/student-profile-extended";
import type { StudentOnboardingState } from "@/lib/onboarding/types";
import { resolveStudentAvatarUrl } from "@/lib/student-avatar-url";
import { listAllAuthUsers } from "@/lib/admin/list-auth-users";

type StudentValRow = {
  user_id: string;
  status: string;
  submitted_at: string;
  validated_at: string | null;
  updated_at: string;
};

type EnterpriseValRow = {
  user_id: string;
  status: string;
  submitted_at: string;
  validated_at: string | null;
  updated_at: string;
};

function isStudentUser(u: User): boolean {
  const m = u.user_metadata as Record<string, unknown> | undefined;
  if (!m) return false;
  return m.role === "student" || m.onboarding_profile === "student";
}

function isCompanyUser(u: User): boolean {
  const m = u.user_metadata as Record<string, unknown> | undefined;
  if (!m) return false;
  return m.role === "company" || m.onboarding_profile === "company";
}

function displayNameParts(u: User): { first: string; last: string } {
  const m = (u.user_metadata ?? {}) as Record<string, unknown>;
  const full = typeof m.full_name === "string" ? m.full_name.trim() : "";
  if (full) {
    const parts = full.split(/\s+/).filter(Boolean);
    return { first: parts[0] ?? "—", last: parts.slice(1).join(" ") };
  }
  const fn = typeof m.first_name === "string" ? m.first_name.trim() : "";
  const ln = typeof m.last_name === "string" ? m.last_name.trim() : "";
  if (fn || ln) return { first: fn || "—", last: ln };
  const local = u.email?.split("@")[0]?.trim() ?? "—";
  return { first: local, last: "" };
}

function studentProfileLabel(u: User, loc: AdminLocale): string {
  const m = (u.user_metadata ?? {}) as Record<string, unknown>;
  const ext = parseStudentProfileExtended(m.student_profile);
  if (ext.jobTitle.trim()) return ext.jobTitle.trim();
  const op = m.onboarding_profile;
  if (op === "student") return loc === "en" ? "Student" : "Étudiant";
  if (op === "company") return loc === "en" ? "Company" : "Entreprise";
  return loc === "en" ? "Profile" : "Profil";
}

function mapStudentValidationStatus(
  row: StudentValRow | undefined,
): { ui: AdminTalentStatus; account: "approved" | "pending" | "rejected" | null } {
  const s = row?.status?.trim();
  if (s === "validated") return { ui: "valide", account: "approved" };
  if (s === "rejected") return { ui: "refuse", account: "rejected" };
  return { ui: "en_cours", account: "pending" };
}

function mapEnterpriseValidationStatus(
  row: EnterpriseValRow | undefined,
): {
  ui: AdminEnterpriseStatus;
  contract: "signed" | "review" | "none" | null;
  account: "approved" | "pending" | "rejected" | null;
} {
  const s = row?.status?.trim();
  if (s === "validated") {
    return { ui: "valide", contract: "signed", account: "approved" };
  }
  if (s === "rejected") {
    return { ui: "refuse", contract: "none", account: "rejected" };
  }
  return { ui: "en_cours", contract: "review", account: "pending" };
}

function formatDateShort(iso: string | null | undefined, loc: AdminLocale): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat(loc === "en" ? "en-US" : "fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(d);
}

function formatRelative(iso: string, loc: AdminLocale): string {
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return "—";
  const diffSec = Math.max(0, Math.floor((Date.now() - t) / 1000));
  const mins = Math.floor(diffSec / 60);
  const hours = Math.floor(diffSec / 3600);
  const days = Math.floor(diffSec / 86400);
  if (loc === "en") {
    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  }
  if (mins < 1) return "À l'instant";
  if (mins < 60) return `Il y a ${mins} min`;
  if (hours < 24) return `Il y a ${hours} h`;
  return `Il y a ${days} j`;
}

async function fetchInChunks<T>(
  admin: SupabaseClient,
  table: string,
  column: string,
  ids: string[],
  select: string,
): Promise<T[]> {
  if (ids.length === 0) return [];
  const chunk = 120;
  const out: T[] = [];
  for (let i = 0; i < ids.length; i += chunk) {
    const slice = ids.slice(i, i + chunk);
    const { data, error } = await admin.from(table).select(select).in(column, slice);
    if (error) throw new Error(error.message);
    out.push(...((data ?? []) as T[]));
  }
  return out;
}

const BRAND_CLASSES = [
  "bg-[#2399D4] text-white",
  "bg-[#047857] text-white",
  "bg-[#7C3AED] text-white",
  "bg-[#B45309] text-white",
  "bg-[#0F766E] text-white",
  "bg-[#BE185D] text-white",
] as const;

function brandClassFor(seed: string): string {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (Math.imul(31, h) + seed.charCodeAt(i)) | 0;
  return BRAND_CLASSES[Math.abs(h) % BRAND_CLASSES.length]!;
}

function initialsFromName(name: string): string {
  const p = name.trim().split(/\s+/).filter(Boolean);
  if (p.length === 0) return "?";
  if (p.length === 1) return p[0]!.slice(0, 2).toUpperCase();
  return `${p[0]!.charAt(0)}${p[p.length - 1]!.charAt(0)}`.toUpperCase();
}

function domainFromWebsite(website: string): string {
  const w = website.trim();
  if (!w) return "example.com";
  try {
    const u = new URL(w.startsWith("http") ? w : `https://${w}`);
    return u.hostname.replace(/^www\./i, "") || "example.com";
  } catch {
    return "example.com";
  }
}

function parseSoftSkillsFromScoresJson(raw: unknown, loc: AdminLocale): { label: string; score: number }[] {
  if (!Array.isArray(raw)) return [];
  const out: { label: string; score: number }[] = [];
  for (const item of raw) {
    if (typeof item !== "object" || item === null) continue;
    const o = item as Record<string, unknown>;
    const label = typeof o.label === "string" ? o.label : typeof o.key === "string" ? o.key : "";
    const score = typeof o.score === "number" ? o.score : Number(o.score);
    if (!label || !Number.isFinite(score)) continue;
    out.push({ label, score: Math.max(0, Math.min(100, Math.round(score))) });
  }
  return out.slice(0, 12);
}

type OnboardingTalentFields = {
  city: string;
  phone: string;
  preferredSector: string;
  hardSkills: string[];
  employed: boolean;
  softSkills: { label: string; score: number }[];
};

function resolveTalentFieldsFromOnboarding(
  metadata: Record<string, unknown>,
  sessionPayload: unknown,
  loc: AdminLocale,
  ext: StudentProfileExtended,
): OnboardingTalentFields {
  const merged = mergeStudentPayloadForScoring(metadata, sessionPayload);
  const state = merged as Partial<StudentOnboardingState>;

  const city =
    state.candidateProfile?.city?.trim() ||
    ext.location.trim() ||
    (typeof merged.city === "string" ? merged.city.trim() : "") ||
    "—";

  const phone =
    state.candidateProfile?.phone?.trim() ||
    ext.phone.trim() ||
    state.rdvPhone?.trim() ||
    "—";

  const sectorIds =
    state.selectedSectors && state.selectedSectors.length > 0
      ? state.selectedSectors
      : state.recommendedSectors && state.recommendedSectors.length > 0
        ? state.recommendedSectors
        : (state.sectorFits ?? []).map((fit) => fit.sectorId);

  const otherLabel = state.otherSectorLabel?.trim() ?? "";
  const sectorLabels = sectorIds
    .map((id) => {
      if (id === "autre" && otherLabel) return otherLabel;
      return getSectorLabelById(id, loc);
    })
    .filter((label) => label.length > 0);

  const preferredSector =
    sectorLabels.length > 0
      ? sectorLabels.join(", ")
      : ext.searchPreferences.targetSector.trim() || "—";

  const situation = state.candidateProfile?.currentSituation?.trim() ?? "";
  const employed = situation === "salarie" || situation === "alternant";

  const softSkills = (state.softSkillScores ?? [])
    .map((skill) => ({
      label: (skill.label ?? skill.key ?? "").trim(),
      score:
        typeof skill.score === "number" && Number.isFinite(skill.score)
          ? Math.max(0, Math.min(100, Math.round(skill.score)))
          : 0,
    }))
    .filter((skill) => skill.label.length > 0)
    .slice(0, 12);

  return {
    city,
    phone,
    preferredSector,
    hardSkills: buildStudentHardSkills(merged).slice(0, 12),
    employed,
    softSkills,
  };
}

export type AdminWorkspaceLoad = {
  talentRows: AdminTalentRow[];
  enterpriseRows: AdminEnterpriseRow[];
  home: AdminHomeDashboardData;
};

export async function loadAdminWorkspace(admin: SupabaseClient, loc: AdminLocale): Promise<AdminWorkspaceLoad> {
  const users = await listAllAuthUsers(admin);
  const students = users.filter(isStudentUser);
  const companies = users.filter(isCompanyUser);

  const studentIds = students.map((s) => s.id);
  const companyIds = companies.map((c) => c.id);

  const [studentVals, enterpriseVals, recoCountRes, appCountRes, onboardingSessionRows] = await Promise.all([
    fetchInChunks<StudentValRow>(admin, "student_profile_validation", "user_id", studentIds, "*"),
    fetchInChunks<EnterpriseValRow>(admin, "enterprise_contract_validation", "user_id", companyIds, "*"),
    admin.from("formation_recommendations").select("session_id", { count: "exact", head: true }),
    admin.from("student_applications").select("id", { count: "exact", head: true }),
    fetchInChunks<{ user_id: string; payload: unknown }>(
      admin,
      "onboarding_sessions",
      "user_id",
      studentIds,
      "user_id,payload",
    ),
  ]);

  const svMap = new Map(studentVals.map((r) => [r.user_id, r]));
  const evMap = new Map(enterpriseVals.map((r) => [r.user_id, r]));
  const onboardingPayloadByUserId = new Map(
    onboardingSessionRows.map((row) => [row.user_id, row.payload]),
  );

  const talentRows: AdminTalentRow[] = students.map((u) => {
    const { first, last } = displayNameParts(u);
    const sv = svMap.get(u.id);
    const { ui } = mapStudentValidationStatus(sv);
    const metadata = (u.user_metadata ?? {}) as Record<string, unknown>;
    const ext = parseStudentProfileExtended(metadata.student_profile);
    const onboardingFields = resolveTalentFieldsFromOnboarding(
      metadata,
      onboardingPayloadByUserId.get(u.id),
      loc,
      ext,
    );
    return {
      id: u.id,
      firstName: first,
      lastName: last,
      email: u.email ?? "—",
      city: onboardingFields.city,
      profile: studentProfileLabel(u, loc),
      status: ui,
      seed: u.id,
      avatarUrl: resolveStudentAvatarUrl(u.id, u.user_metadata),
    };
  });

  talentRows.sort((a, b) => {
    const ta = svMap.get(a.id)?.submitted_at ?? "";
    const tb = svMap.get(b.id)?.submitted_at ?? "";
    return tb.localeCompare(ta);
  });

  const enterpriseRows: AdminEnterpriseRow[] = companies.map((u) => {
    const m = (u.user_metadata ?? {}) as Record<string, unknown>;
    const cp = parseCompanyProfileFromMetadata(m.company_profile);
    const { ui } = mapEnterpriseValidationStatus(evMap.get(u.id));
    const domain = domainFromWebsite(cp.website);
    return {
      id: u.id,
      name: cp.companyName.trim() || (u.email?.split("@")[0] ?? "—"),
      email: (u.email ?? cp.contactEmail.trim()) || "—",
      city: cp.city.trim() || "—",
      phone: cp.phone.trim() || "—",
      status: ui,
      domain,
      seed: u.id,
      logoUrl: cp.logoUrl.trim(),
    };
  });

  enterpriseRows.sort((a, b) => {
    const ta = evMap.get(a.id)?.submitted_at ?? "";
    const tb = evMap.get(b.id)?.submitted_at ?? "";
    return tb.localeCompare(ta);
  });

  const pendingStudents = students
    .map((u) => ({ u, sv: svMap.get(u.id) }))
    .filter(({ sv }) => !sv || sv.status === "pending_validation")
    .sort((a, b) => (b.sv?.submitted_at ?? "").localeCompare(a.sv?.submitted_at ?? ""));

  const candidatesPreview: AdminHomeCandidatePreview[] = pendingStudents.slice(0, 5).map(({ u, sv }) => {
    const { first, last } = displayNameParts(u);
    const ext = parseStudentProfileExtended((u.user_metadata as Record<string, unknown>).student_profile);
    const tag =
      ext.jobTitle.trim() ||
      (loc === "en" ? "Profile submitted" : "Profil soumis");
    return {
      userId: u.id,
      name: `${first} ${last}`.trim(),
      tag,
      date: formatDateShort(sv?.submitted_at ?? u.created_at, loc),
      avatarUrl: resolveStudentAvatarUrl(u.id, u.user_metadata),
    };
  });

  const pendingCompanies = companies
    .map((u) => ({ u, ev: evMap.get(u.id) }))
    .filter(({ ev }) => !ev || ev.status === "pending_validation")
    .sort((a, b) => (b.ev?.submitted_at ?? "").localeCompare(a.ev?.submitted_at ?? ""));

  const companiesPreview: AdminHomeCompanyPreview[] = pendingCompanies.slice(0, 5).map(({ u, ev }) => {
    const m = (u.user_metadata ?? {}) as Record<string, unknown>;
    const cp = parseCompanyProfileFromMetadata(m.company_profile);
    const name = cp.companyName.trim() || (u.email?.split("@")[0] ?? "—");
    const line = [cp.industry.trim(), cp.city.trim()].filter(Boolean).join(" — ") || (loc === "en" ? "Company" : "Entreprise");
    const logoUrl =
      cp.logoUrl.trim() ||
      (typeof m.avatar_url === "string" && m.avatar_url.trim() ? m.avatar_url.trim() : "") ||
      companyInitialsLogoUrl(name);
    return {
      userId: u.id,
      name,
      line,
      initials: initialsFromName(name),
      brandClass: brandClassFor(name + u.id),
      logoUrl,
    };
  });

  const nameById = new Map<string, string>();
  for (const u of users) {
    const { first, last } = displayNameParts(u);
    nameById.set(u.id, `${first} ${last}`.trim() || (u.email ?? u.id));
  }

  type Act = AdminHomeActivity & { at: number };
  const acts: Act[] = [];

  const { data: svRecent } = await admin
    .from("student_profile_validation")
    .select("user_id,status,submitted_at,validated_at,updated_at")
    .order("updated_at", { ascending: false })
    .limit(12);
  for (const r of svRecent ?? []) {
    const nm = nameById.get(r.user_id) ?? r.user_id;
    const when = r.validated_at ?? r.updated_at ?? r.submitted_at;
    const t = new Date(when).getTime();
    if (Number.isNaN(t)) continue;
    let text: string;
    let iconKey: AdminHomeActivity["iconKey"] = "userCheck";
    let iconBg = "bg-[#E5F3FF]";
    if (r.status === "validated") {
      text =
        loc === "en"
          ? `${nm} — student profile approved`
          : `${nm} — profil étudiant validé`;
      iconKey = "cert";
      iconBg = "bg-[#ECFDF5]";
    } else if (r.status === "rejected") {
      text = loc === "en" ? `${nm} — student profile rejected` : `${nm} — profil étudiant refusé`;
      iconKey = "flag";
      iconBg = "bg-[#FEF2F2]";
    } else {
      text = loc === "en" ? `${nm} — student profile pending review` : `${nm} — profil étudiant en revue`;
      iconKey = "userCheck";
      iconBg = "bg-[#FFF7ED]";
    }
    acts.push({ text, time: formatRelative(when, loc), iconBg, iconKey, at: t });
  }

  const { data: evRecent } = await admin
    .from("enterprise_contract_validation")
    .select("user_id,status,submitted_at,validated_at,updated_at")
    .order("updated_at", { ascending: false })
    .limit(12);
  for (const r of evRecent ?? []) {
    const nm = nameById.get(r.user_id) ?? r.user_id;
    const when = r.validated_at ?? r.updated_at ?? r.submitted_at;
    const t = new Date(when).getTime();
    if (Number.isNaN(t)) continue;
    const text =
      r.status === "validated"
        ? loc === "en"
          ? `${nm} — company contract validated`
          : `${nm} — contrat entreprise validé`
        : r.status === "rejected"
          ? loc === "en"
            ? `${nm} — company contract rejected`
            : `${nm} — contrat entreprise refusé`
          : loc === "en"
            ? `${nm} — company contract under review`
            : `${nm} — contrat entreprise en révision`;
    acts.push({
      text,
      time: formatRelative(when, loc),
      iconBg: r.status === "validated" ? "bg-[#ECFDF5]" : "bg-[#FFF7ED]",
      iconKey: "contract",
      at: t,
    });
  }

  const { data: appRecent } = await admin
    .from("student_applications")
    .select("student_id,created_at,match_score")
    .order("created_at", { ascending: false })
    .limit(10);
  for (const r of appRecent ?? []) {
    const nm = nameById.get(r.student_id) ?? r.student_id;
    const when = r.created_at as string;
    const t = new Date(when).getTime();
    if (Number.isNaN(t)) continue;
    const score = typeof r.match_score === "number" ? r.match_score : 0;
    acts.push({
      text:
        loc === "en"
          ? `${nm} — new job application (match ${score}%)`
          : `${nm} — nouvelle candidature (match ${score}%)`,
      time: formatRelative(when, loc),
      iconBg: "bg-[#F3E8FF]",
      iconKey: "send",
      at: t,
    });
  }

  acts.sort((a, b) => b.at - a.at);
  const activities: AdminHomeActivity[] = acts.slice(0, 12).map(({ at: _a, ...rest }) => rest);

  const home: AdminHomeDashboardData = {
    stats: {
      talents: students.length,
      entreprises: companies.length,
      formationsRecommendations: recoCountRes.count ?? 0,
      matchings: appCountRes.count ?? 0,
    },
    candidatesPreview,
    companiesPreview,
    activities,
  };

  return { talentRows, enterpriseRows, home };
}

export async function loadAdminTalentDetail(
  admin: SupabaseClient,
  userId: string,
  loc: AdminLocale,
): Promise<AdminTalentDetail | null> {
  const { data: userData, error: userErr } = await admin.auth.admin.getUserById(userId);
  if (userErr || !userData?.user) return null;
  const u = userData.user;
  if (!isStudentUser(u)) return null;

  const { data: sv } = await admin.from("student_profile_validation").select("*").eq("user_id", userId).maybeSingle();

  const { data: sessionRow } = await admin
    .from("onboarding_sessions")
    .select("payload")
    .eq("user_id", userId)
    .eq("profile_type", "student")
    .maybeSingle();

  const { first, last } = displayNameParts(u);
  const m = (u.user_metadata ?? {}) as Record<string, unknown>;
  const ext = parseStudentProfileExtended(m.student_profile);
  const onboardingFields = resolveTalentFieldsFromOnboarding(m, sessionRow?.payload, loc, ext);
  const { ui, account } = mapStudentValidationStatus(sv as StudentValRow | undefined);

  const { data: scoreRow } = await admin
    .from("assessment_scores")
    .select("scores_json")
    .eq("user_id", userId)
    .eq("phase", "popskills")
    .maybeSingle();

  const softSkillsFromScores = parseSoftSkillsFromScoresJson(scoreRow?.scores_json, loc);
  const softSkills = softSkillsFromScores.length ? softSkillsFromScores : onboardingFields.softSkills;

  const { data: apps } = await admin.from("student_applications").select("match_score").eq("student_id", userId);
  const scores = (apps ?? []).map((a) => (typeof a.match_score === "number" ? a.match_score : 0));
  const matchScore =
    scores.length === 0 ? 0 : Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);

  const avatarUrl =
    ext.profilePhotoUrl.trim() ||
    (typeof m.avatar_url === "string" && m.avatar_url.trim()
      ? m.avatar_url.trim()
      : `https://api.dicebear.com/9.x/personas/svg?seed=${encodeURIComponent(userId)}`);

  const city = onboardingFields.city;
  const sector = onboardingFields.preferredSector;

  return {
    id: u.id,
    firstName: first,
    lastName: last,
    email: u.email ?? "—",
    city,
    profile: studentProfileLabel(u, loc),
    status: ui,
    seed: u.id,
    phone: onboardingFields.phone,
    locationLine: city,
    inscribedAtLabel:
      loc === "en"
        ? `Registered ${formatDateShort(u.created_at, loc)}`
        : `Inscrit le ${formatDateShort(u.created_at, loc)}`,
    birthDate: "—",
    preferredSector: sector,
    employed: onboardingFields.employed,
    profileTag: studentProfileLabel(u, loc),
    matchScore,
    softSkills: softSkills.length ? softSkills : [],
    hardSkills: onboardingFields.hardSkills,
    appointment: null,
    avatarUrl,
    accountStatusValue: account,
  };
}

export async function loadAdminEnterpriseDetail(
  admin: SupabaseClient,
  userId: string,
  loc: AdminLocale,
): Promise<AdminEnterpriseDetail | null> {
  const { data: userData, error: userErr } = await admin.auth.admin.getUserById(userId);
  if (userErr || !userData?.user) return null;
  const u = userData.user;
  if (!isCompanyUser(u)) return null;

  const { data: ev } = await admin.from("enterprise_contract_validation").select("*").eq("user_id", userId).maybeSingle();

  const m = (u.user_metadata ?? {}) as Record<string, unknown>;
  const cp = parseCompanyProfileFromMetadata(m.company_profile);
  const { ui, contract, account } = mapEnterpriseValidationStatus(ev as EnterpriseValRow | undefined);

  const name = cp.companyName.trim() || (u.email?.split("@")[0] ?? "—");
  const domain = domainFromWebsite(cp.website);

  return {
    id: u.id,
    name,
    email: (u.email ?? cp.contactEmail.trim()) || "—",
    city: cp.city.trim() || "—",
    phone: cp.phone.trim() || "—",
    status: ui,
    domain,
    seed: userId,
    logoUrl: cp.logoUrl.trim(),
    contactRole: cp.hiringRoles.trim() || "—",
    sector: cp.industry.trim() || "—",
    headquartersAddress: [cp.addressLine.trim(), cp.city.trim()].filter(Boolean).join(", ") || "—",
    vatNumber: "—",
    headcountRange: cp.size.trim() || "—",
    siret: cp.siret.trim() || "—",
    contactEmail: cp.contactEmail.trim() || u.email || "—",
    nafCode: "—",
    kbis: "—",
    companyPhone: cp.phone.trim() || "—",
    mainActivity: cp.industry.trim() || "—",
    inscribedAtLabel:
      loc === "en"
        ? `Registered ${formatDateShort(u.created_at, loc)}`
        : `Inscrit le ${formatDateShort(u.created_at, loc)}`,
    contractStatusValue: contract,
    accountStatusValue: account,
  };
}
