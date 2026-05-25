import type { CvInsights } from "@/lib/onboarding/types";

/** Fallback CV structure when extraction is skipped or unavailable. */
export const DEFAULT_CV_INSIGHTS: CvInsights = {
  technicalSkills: [
    "Figma",
    "Photoshop",
    "HTML / CSS",
    "User Testing",
    "Adobe XD",
    "Sketch",
    "Motion Design",
    "Design System",
    "Illustrator",
    "Prototypage",
  ],
  languages: [
    { name: "Francais", level: "Natif", percent: 100 },
    { name: "Anglais", level: "Courant (C1)", percent: 88 },
    { name: "Espagnol", level: "Intermediaire (B1)", percent: 60 },
  ],
  experiences: [
    {
      title: "UX Designer Senior",
      company: "Acme Corp",
      location: "Paris",
      period: "2022 - Present",
      duration: "2 ans",
      summary:
        "Lead design sur plusieurs projets produits B2B. Mise en place du design system et animation de workshops utilisateurs avec les equipes produit.",
      skills: ["Figma", "UX Research", "Design System", "Design Sprint"],
    },
    {
      title: "Product Designer",
      company: "TechFlow",
      location: "Lyon",
      period: "2020 - 2022",
      duration: "2 ans",
      summary:
        "Conception d'interfaces pour produits SaaS en forte croissance. Collaboration etroite avec les equipes dev en mode agile.",
      skills: ["Figma", "Prototypage", "User Testing", "Agile"],
    },
    {
      title: "UI Designer Junior",
      company: "Studio Creatif",
      location: "Paris",
      period: "2018 - 2020",
      duration: "2 ans",
      summary:
        "Creation de maquettes et supports visuels pour un portefeuille de clients varies (retail, finance, sante).",
      skills: ["Adobe XD", "Illustrator", "Branding"],
    },
  ],
};
