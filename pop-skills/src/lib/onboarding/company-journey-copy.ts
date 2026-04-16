import type { Locale } from "@/lib/onboarding/types";

export const COMPANY_JOURNEY_TOTAL_STEPS = 5;

export const companyJourneyAsideCopy: Record<
  Locale,
  {
    title: string;
    subtitle: string;
    steps: { key: string; label: string }[];
  }
> = {
  fr: {
    title: "Créez votre espace entreprise",
    subtitle:
      "Configurez votre profil, définissez vos besoins en recrutement et commencez à recruter les meilleurs talents.",
    steps: [
      { key: "entreprise", label: "Entreprise" },
      { key: "culture", label: "Culture" },
      { key: "recrutement", label: "Recrutement" },
      { key: "contrat", label: "Contrat" },
      { key: "confirmation", label: "Confirmation" },
    ],
  },
  en: {
    title: "Create your company workspace",
    subtitle:
      "Set up your profile, define your hiring needs, and start recruiting top talent.",
    steps: [
      { key: "company", label: "Company" },
      { key: "culture", label: "Culture" },
      { key: "hiring", label: "Hiring" },
      { key: "contract", label: "Contract" },
      { key: "confirmation", label: "Confirmation" },
    ],
  },
};
