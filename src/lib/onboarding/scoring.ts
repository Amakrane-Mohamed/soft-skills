import { POPSKILLS_QUESTIONS } from "@/lib/onboarding/data";
import type { PersonalityAnswerMap, PopskillsAnswerMap, SoftSkillBand, SoftSkillScore } from "@/lib/onboarding/types";

function getBand(score: number): SoftSkillBand {
  if (score >= 70) return "acquis";
  if (score >= 40) return "en_progression";
  return "non_acquis";
}

export function scorePersonality(answers: PersonalityAnswerMap) {
  const values = Object.values(answers);
  if (!values.length) {
    return {
      type: "LOGICIEN (INTP-A)",
      summary:
        "Votre profil montre une forte curiosite intellectuelle et une approche analytique des problemes.",
    };
  }

  const numericValues = values
    .map((v) => Number(v))
    .filter((n) => !Number.isNaN(n) && n > 0);
  if (!numericValues.length) {
    return {
      type: "Profil en cours d'analyse",
      summary: "Completez le bilan de competences pour affiner votre profil.",
    };
  }

  const average = numericValues.reduce((acc, curr) => acc + curr, 0) / numericValues.length;

  const type = average >= 4 ? "LOGICIEN (INTP-A)" : "AVENTURIER (ISFP-A)";
  const summary =
    average >= 4
      ? "Vous preferez analyser en profondeur avant de decider, avec un style logique et structure."
      : "Vous privilegiez l'experience terrain et l'adaptation rapide aux situations concretes.";

  return { type, summary };
}

export function scorePopskills(answers: PopskillsAnswerMap): SoftSkillScore[] {
  const buckets: Record<string, number[]> = {
    communication: [],
    teamwork: [],
    autonomy: [],
    analysis: [],
    creativity: [],
  };

  POPSKILLS_QUESTIONS.forEach((question) => {
    const answer = answers[question.id];
    if (!answer) return;
    const numeric = Number(answer);
    if (Number.isNaN(numeric)) return;
    const bucketKeys = Object.keys(buckets);
    const bucket = bucketKeys[(question.theme - 1) % bucketKeys.length];
    buckets[bucket].push(numeric);
  });

  return Object.entries(buckets).map(([key, values]) => {
    const ratio = values.length
      ? (values.reduce((acc, curr) => acc + curr, 0) / (values.length * 4)) * 100
      : 0;

    return {
      key,
      label:
        key === "communication"
          ? "Communication"
          : key === "teamwork"
            ? "Travail d'equipe"
            : key === "autonomy"
              ? "Autonomie"
              : key === "analysis"
                ? "Sens de l'analyse"
                : "Creativite",
      score: Math.round(ratio),
      band: getBand(ratio),
    };
  });
}
