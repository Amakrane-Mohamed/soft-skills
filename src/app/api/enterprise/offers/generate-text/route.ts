import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/api/require-auth";
import { callOpenAiResponses } from "@/lib/openai/responses";

type FieldKey = "description" | "roleDetails" | "interviewProcess";

type OfferContext = {
  title?: string;
  salary?: string;
  location?: string;
  workArrangement?: string;
  educationLevel?: string;
  experienceYears?: string;
  sectorLabel?: string;
  hardSkills?: string[];
  softSkills?: string[];
};

type Body = {
  locale?: "fr" | "en";
  fieldKey?: FieldKey;
  sectionTitle?: string;
  spokenNotes?: string;
  offerContext?: OfferContext;
};

const FIELD_GUIDANCE: Record<FieldKey, { fr: string; en: string }> = {
  description: {
    fr: "Rédige une description d'offre d'emploi attractive : présentation de l'entreprise, contexte du recrutement et valeur du poste. 2 à 4 paragraphes courts.",
    en: "Write an attractive job posting description: company presentation, hiring context and role value. 2 to 4 short paragraphs.",
  },
  roleDetails: {
    fr: "Rédige la section « Le poste » : missions principales, responsabilités et activités quotidiennes. Utilise des puces si pertinent.",
    en: "Write the « Role » section: main missions, responsibilities and day-to-day activities. Use bullet points when helpful.",
  },
  interviewProcess: {
    fr: "Rédige le déroulement des entretiens : étapes, durée estimée et ce que le candidat peut attendre.",
    en: "Write the interview process: stages, estimated timeline and what candidates can expect.",
  },
};

function mockGeneratedText(
  locale: "fr" | "en",
  fieldKey: FieldKey,
  spokenNotes: string,
  offerContext: OfferContext,
): string {
  const role = offerContext.title?.trim() || (locale === "en" ? "this role" : "ce poste");
  const base = spokenNotes.trim();
  if (base) {
    return locale === "en"
      ? `${base}\n\nWe are looking for a motivated candidate for ${role}.`
      : `${base}\n\nNous recherchons un candidat motivé pour ${role}.`;
  }
  if (fieldKey === "description") {
    return locale === "en"
      ? `Join our team as ${role}. We offer a dynamic environment and meaningful projects.`
      : `Rejoignez notre équipe en tant que ${role}. Nous offrons un environnement dynamique et des missions valorisantes.`;
  }
  if (fieldKey === "roleDetails") {
    return locale === "en"
      ? `• Carry out missions related to ${role}\n• Collaborate with internal teams\n• Contribute to project success`
      : `• Réaliser les missions liées au poste de ${role}\n• Collaborer avec les équipes internes\n• Contribuer à la réussite des projets`;
  }
  return locale === "en"
    ? "1. Phone screening\n2. Technical interview\n3. Final interview with the manager"
    : "1. Entretien téléphonique\n2. Entretien technique\n3. Entretien final avec le manager";
}

function hasOfferContext(ctx: OfferContext): boolean {
  return Boolean(
    ctx.title?.trim() ||
      ctx.salary?.trim() ||
      ctx.location?.trim() ||
      ctx.workArrangement?.trim() ||
      ctx.educationLevel?.trim() ||
      ctx.experienceYears?.trim() ||
      ctx.sectorLabel?.trim() ||
      (ctx.hardSkills?.length ?? 0) > 0 ||
      (ctx.softSkills?.length ?? 0) > 0,
  );
}

export async function POST(request: Request) {
  const auth = await requireApiUser();
  if (!auth.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: auth.status });
  }

  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const locale = body.locale === "en" ? "en" : "fr";
  const fieldKey = body.fieldKey;
  if (!fieldKey || !FIELD_GUIDANCE[fieldKey]) {
    return NextResponse.json({ error: "Invalid fieldKey" }, { status: 400 });
  }

  const spokenNotes = (body.spokenNotes ?? "").trim();
  const offerContext = body.offerContext ?? {};
  const sectionTitle = body.sectionTitle?.trim() || fieldKey;
  const guidance = FIELD_GUIDANCE[fieldKey][locale];

  if (!spokenNotes && !hasOfferContext(offerContext)) {
    return NextResponse.json(
      {
        error:
          locale === "en"
            ? "Dictate, type notes, or fill in the offer details first."
            : "Dictez, saisissez des notes ou remplissez d'abord les détails de l'offre.",
      },
      { status: 400 },
    );
  }

  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json({
      text: mockGeneratedText(locale, fieldKey, spokenNotes, offerContext),
    });
  }

  const systemPrompt =
    locale === "en"
      ? `You are an HR copywriter for PopSkills job offers. ${guidance} Return only the final text — no titles, no markdown fences, no commentary.`
      : `Tu es rédacteur RH pour les offres PopSkills. ${guidance} Retourne uniquement le texte final — pas de titre, pas de balises markdown, pas de commentaire.`;

  const userPrompt = spokenNotes
    ? locale === "en"
      ? `Section: ${sectionTitle}\nSpoken notes to transform:\n${spokenNotes}\n\nOffer context:\n${JSON.stringify(offerContext, null, 2)}`
      : `Section : ${sectionTitle}\nNotes dictées à transformer :\n${spokenNotes}\n\nContexte de l'offre :\n${JSON.stringify(offerContext, null, 2)}`
    : locale === "en"
      ? `Section: ${sectionTitle}\nWrite professional offer text using this offer context:\n${JSON.stringify(offerContext, null, 2)}`
      : `Section : ${sectionTitle}\nRédige un texte professionnel à partir de ce contexte d'offre :\n${JSON.stringify(offerContext, null, 2)}`;

  const result = await callOpenAiResponses(apiKey, systemPrompt, userPrompt);
  if (!result.ok) {
    console.error("[generate-text] OpenAI error:", result.status, result.detail);
    return NextResponse.json(
      {
        error:
          locale === "en"
            ? "Text generation failed. Please try again."
            : "Échec de la génération. Veuillez réessayer.",
      },
      { status: 502 },
    );
  }

  return NextResponse.json({ text: result.text });
}
