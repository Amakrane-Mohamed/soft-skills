import competenceSuggestions from "@/data/onboarding/competence-suggestions.json";
import formationsData from "@/data/onboarding/formations.json";

export const FALLBACK_EDUCATION_PROGRAMS = [
  { id: "bac", label_fr: "Baccalauréat", label_en: "High school diploma" },
  { id: "bts", label_fr: "BTS", label_en: "BTS (2-year technical degree)" },
  { id: "dut", label_fr: "DUT", label_en: "University technology diploma (DUT)" },
  { id: "licence", label_fr: "Licence", label_en: "Bachelor's degree" },
  { id: "master", label_fr: "Master", label_en: "Master's degree" },
  { id: "ingenieur", label_fr: "Diplôme d'ingénieur", label_en: "Engineering degree" },
  { id: "bootcamp", label_fr: "Bootcamp / formation intensive", label_en: "Bootcamp / intensive program" },
  { id: "certif", label_fr: "Certification professionnelle", label_en: "Professional certification" },
] as const;

export const FALLBACK_TECHNICAL_SKILLS = competenceSuggestions as readonly string[];

export const FALLBACK_FORMATIONS_CATALOG = formationsData.map((f) => ({
  id: f.id,
  title: f.title,
  description: f.description,
  image_url: null as string | null,
}));
