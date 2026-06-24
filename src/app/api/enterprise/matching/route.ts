import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseServiceRoleClient } from "@/lib/supabase/service-role";
import type { CvExperience, CvInsights, CvLanguage } from "@/lib/onboarding/types";
import {
  buildStudentHardSkills,
  extractStudentPayloadFromUserMetadata,
  formatMatchExplanations,
  mapStudentAboutForMatching,
  mapStudentContactForMatching,
  mapStudentEducationForMatching,
  mapStudentInterestsForMatching,
  mergeStudentPayloadForScoring,
  scoreOfferForStudent,
  studentDisplayName,
  topMatchedSoftSkills,
} from "@/lib/matching/offer-student-score";
import { loadEnterpriseAuditProfiles } from "@/lib/matching/load-enterprise-audit-profiles";
import { buildStudentUserContextMaps, dicebearPersonasAvatarUrl } from "@/lib/student-avatar-url";

type OfferRow = {
  id: string;
  title: string | null;
  hard_skills: string[] | null;
  soft_skills: string[] | null;
};

type SessionRow = {
  user_id: string;
  status: string;
  payload: Record<string, unknown>;
};

type CachedScore = {
  student_id: string;
  offer_id: string;
  score: number;
};

function mapExperiences(insights: CvInsights | null | undefined) {
  const ex = insights?.experiences ?? [];
  return ex.map((e: CvExperience) => ({
    title: e.title,
    company: e.company,
    city: e.location,
    period: e.period,
    duration: e.duration,
    summary: e.summary,
    tags: Array.isArray(e.skills) ? e.skills : [],
  }));
}

function mapLanguages(insights: CvInsights | null | undefined) {
  const langs = insights?.languages ?? [];
  return langs.map((l: CvLanguage) => ({
    name: l.name,
    level: l.level,
    score: Math.min(100, Math.max(0, Math.round(Number(l.percent)))),
  }));
}

export async function GET() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ candidates: [] }, { status: 401 });
  }

  // Enterprise's published offers
  const { data: offers, error: offersErr } = await supabase
    .from("enterprise_offers")
    .select("id,title,hard_skills,soft_skills")
    .eq("user_id", user.id)
    .eq("published", true);

  if (offersErr) {
    return NextResponse.json({ candidates: [], error: offersErr.message }, { status: 500 });
  }

  const offerList = (offers as OfferRow[] | null) ?? [];
  if (offerList.length === 0) {
    return NextResponse.json({ candidates: [] });
  }

  const offerIds = offerList.map((o) => o.id);

  // Read pre-computed scores for this enterprise's offers from match_scores
  const { data: cachedScores } = await supabase
    .from("match_scores")
    .select("student_id,offer_id,score")
    .in("offer_id", offerIds);

  // Build map: student_id → { best score, best offer title }
  const cachedBest = new Map<string, { score: number; offerTitle: string }>();
  if (cachedScores) {
    for (const row of cachedScores as CachedScore[]) {
      const offerTitle = offerList.find((o) => o.id === row.offer_id)?.title ?? "—";
      const existing = cachedBest.get(row.student_id);
      if (!existing || row.score > existing.score) {
        cachedBest.set(row.student_id, { score: row.score, offerTitle: offerTitle ?? "—" });
      }
    }
  }

  // All student sessions — requires service role to bypass RLS (students only expose
  // their own session; enterprise matching is a privileged cross-user read).
  const serviceClient = getSupabaseServiceRoleClient();
  if (!serviceClient) {
    return NextResponse.json({ candidates: [], error: "Service client unavailable" }, { status: 503 });
  }

  const { data: studentSessions, error: sessionsErr } = await serviceClient
    .from("onboarding_sessions")
    .select("user_id,status,payload")
    .eq("profile_type", "student");

  let sessions = (studentSessions as SessionRow[] | null) ?? [];
  if (sessionsErr) {
    // Graceful fallback when onboarding_sessions read fails on remote:
    // build student payloads from auth user metadata (onboarding.student).
    const { data: usersRes, error: usersErr } = await serviceClient.auth.admin.listUsers({
      page: 1,
      perPage: 1000,
    });
    if (usersErr) {
      return NextResponse.json(
        { candidates: [], error: `matching fallback failed: ${usersErr.message}` },
        { status: 500 },
      );
    }

    const fallbackSessions = (usersRes.users ?? [])
      .map((u) => {
        const student = extractStudentPayloadFromUserMetadata(u.user_metadata);
        if (!student) return null;
        const completedAt = student.completedAt;
        const status = typeof completedAt === "string" && completedAt.trim().length > 0 ? "completed" : "in_progress";
        return {
          user_id: u.id,
          status,
          payload: student as unknown as Record<string, unknown>,
        } as SessionRow;
      })
      .filter((row): row is SessionRow => row !== null);

    if (fallbackSessions.length === 0) {
      return NextResponse.json({ candidates: [] });
    }
    sessions = fallbackSessions;
  }

  const candidateSessions = sessions.filter((row) => row.user_id !== user.id);

  const { data: validatedRows } = await serviceClient
    .from("student_profile_validation")
    .select("user_id")
    .eq("status", "validated");

  const validatedStudentIds = new Set(
    ((validatedRows as Array<{ user_id: string }> | null) ?? []).map((row) => row.user_id),
  );

  const eligibleSessions =
    validatedStudentIds.size > 0
      ? candidateSessions.filter((row) => validatedStudentIds.has(row.user_id))
      : [];

  const { avatarUrlByUserId, userMetadataByUserId } =
    eligibleSessions.length > 0
      ? await buildStudentUserContextMaps(serviceClient, eligibleSessions.map((r) => r.user_id))
      : { avatarUrlByUserId: new Map<string, string>(), userMetadataByUserId: new Map<string, Record<string, unknown>>() };

  const enterpriseProfiles = await loadEnterpriseAuditProfiles(serviceClient, [user.id]);
  const enterpriseAudit = enterpriseProfiles.get(user.id) ?? null;

  const candidates = eligibleSessions
    .map((row, index) => {
      const payload = mergeStudentPayloadForScoring(userMetadataByUserId.get(row.user_id), row.payload);

      const cached = cachedBest.get(row.user_id);
      let bestScore: number;
      let bestTitle: string;
      let bestExplanations: Array<{ key: string; textFr: string; textEn: string }> = [];

      if (enterpriseAudit) {
        bestScore = 0;
        bestTitle = offerList[0]?.title ?? "—";
        for (const o of offerList) {
          const result = scoreOfferForStudent(o.hard_skills, o.soft_skills, payload, enterpriseAudit, "fr");
          if (result.score > bestScore) {
            bestScore = result.score;
            bestTitle = o.title ?? bestTitle;
            bestExplanations = result.explanations;
          }
        }
      } else if (cached) {
        bestScore = cached.score;
        bestTitle = cached.offerTitle;
      } else {
        bestScore = 0;
        bestTitle = offerList[0]?.title ?? "—";
        for (const o of offerList) {
          const result = scoreOfferForStudent(o.hard_skills, o.soft_skills, payload, null, "fr");
          if (result.score > bestScore) {
            bestScore = result.score;
            bestTitle = o.title ?? bestTitle;
            bestExplanations = result.explanations;
          }
        }
      }

      const insights = payload.cvInsights as CvInsights | null | undefined;
      const topSoft = topMatchedSoftSkills(payload, 6);
      const matchedSkills = topSoft.map((t) => ({ label: t.label, score: Math.min(100, Math.max(0, t.score)) }));

      const competences = Array.isArray(payload.competences)
        ? payload.competences.filter((c): c is string => typeof c === "string" && c.trim().length > 0)
        : [];
      const role =
        typeof payload.jobSearchTitle === "string" && payload.jobSearchTitle.trim()
          ? payload.jobSearchTitle.trim()
          : competences[0] ?? "Candidat";

      const experiences = mapExperiences(insights);
      const expStr =
        experiences[0]?.duration?.trim() ||
        experiences[0]?.period?.trim() ||
        (typeof payload.experienceLabel === "string" ? payload.experienceLabel : "") ||
        "—";

      const fullName = studentDisplayName(payload, index, userMetadataByUserId.get(row.user_id));
      const certified = row.status === "completed";
      const availability =
        typeof payload.availabilityLabel === "string" && payload.availabilityLabel.trim()
          ? payload.availabilityLabel.trim()
          : "—";

      const analysisFallback =
        bestScore >= 75
          ? "Profil solide par rapport à vos offres publiées : bonne adéquation sur les compétences demandées."
          : bestScore >= 50
            ? "Adéquation partielle : affinez les compétences clés de l'offre ou complétez le profil candidat."
            : "Faible recouvrement sur les compétences listées sur vos offres.";

      const analysis = formatMatchExplanations(bestExplanations, "fr", analysisFallback);

      const userMeta = userMetadataByUserId.get(row.user_id);
      const contact = mapStudentContactForMatching(payload, userMeta);
      const education = mapStudentEducationForMatching(payload, userMeta, "fr");
      const interests = mapStudentInterestsForMatching(payload, userMeta, "fr");
      const hardSkills = buildStudentHardSkills(payload);

      return {
        id: row.user_id,
        fullName,
        role,
        certified,
        availability,
        topMatch: bestScore >= 85,
        matchScore: bestScore,
        avatarUrl: avatarUrlByUserId.get(row.user_id) ?? dicebearPersonasAvatarUrl(row.user_id),
        aiAnalysis: analysis,
        matchExplanations: bestExplanations,
        matchedSkills,
        offerTitle: (bestTitle ?? "").trim() || "—",
        experience: expStr,
        city: contact.city,
        country: typeof payload.country === "string" ? payload.country : undefined,
        email: contact.email,
        phone: contact.phone,
        about: mapStudentAboutForMatching(payload, userMeta, experiences[0]?.summary),
        technicalSkills: hardSkills.length > 0 ? hardSkills : (insights?.technicalSkills ?? competences),
        languages: mapLanguages(insights),
        interests,
        experiences,
        education,
      };
    })
    .filter((c) => c.matchScore > 0)
    .sort((a, b) => b.matchScore - a.matchScore);

  return NextResponse.json({ candidates });
}
