import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const TEST_MATCHING_DATA = [
  {
    id: "cand_1",
    fullName: "Joshua Torino",
    role: "UX Designer Senior",
    certified: true,
    availability: "Immédiate",
    topMatch: true,
    matchScore: 92,
    avatarUrl: "https://api.dicebear.com/9.x/personas/svg?seed=joshua-torino",
    aiAnalysis:
      "Profil exceptionnel en créativité et communication. Forte adéquation avec votre culture d’entreprise orientée innovation.",
    matchedSkills: [
      { label: "Communication", score: 92 },
      { label: "Créativité", score: 88 },
      { label: "Adaptabilité", score: 85 },
      { label: "Travail d'équipe", score: 90 },
      { label: "Intelligence émotionnelle", score: 78 },
      { label: "Résolution de problèmes", score: 82 },
    ],
    offerTitle: "UX Designer",
    experience: "6 ans",
    city: "Paris",
    country: "France",
    email: "jean.dupont@email.com",
    phone: "+33 6 12 34 56 78",
    about:
      "Designer UX/UI passionné avec 6 ans d’expérience dans la conception d’interfaces intuitives et esthétiques. Spécialisé dans les produits SaaS B2B et les applications mobiles, j’allie rigueur méthodologique et créativité pour livrer des expériences utilisateur mémorables.",
    technicalSkills: ["Figma", "Photoshop", "HTML / CSS", "User Testing", "Adobe XD", "Sketch", "Motion Design", "Design System", "Illustrator", "Prototypage"],
    languages: [
      { name: "Français", level: "Natif", score: 100 },
      { name: "Anglais", level: "Courant (C1)", score: 86 },
      { name: "Espagnol", level: "Intermédiaire (B1)", score: 64 },
    ],
    interests: ["Photographie", "Voyages", "Musique", "Running", "Café & Design"],
    experiences: [
      {
        title: "UX Designer Senior",
        company: "Acme Corp",
        city: "Paris",
        period: "2022 - Présent",
        duration: "2 ans",
        summary:
          "Lead design sur plusieurs projets produits B2B. Mise en place du design system et animation de workshops utilisateurs avec les équipes produit.",
        tags: ["Figma", "UX Research", "Design System", "Design Sprint"],
      },
      {
        title: "Product Designer",
        company: "TechFlow",
        city: "Lyon",
        period: "2020 - 2022",
        duration: "2 ans",
        summary:
          "Conception d’interfaces pour produits SaaS en forte croissance. Collaboration étroite avec les équipes dev en mode agile.",
        tags: ["Figma", "Prototypage", "User Testing", "Agile"],
      },
      {
        title: "UI Designer Junior",
        company: "Studio Créatif",
        city: "Paris",
        period: "2018 - 2020",
        duration: "2 ans",
        summary:
          "Création de maquettes et supports visuels pour un portefeuille de clients variés (retail, finance, santé).",
        tags: ["Adobe XD", "Illustrator", "Branding"],
      },
    ],
    education: [
      {
        title: "Master Design UX/UI",
        school: "École Supérieure de Design",
        city: "Paris",
        period: "2016 - 2018",
        summary:
          "Spécialisation en expérience utilisateur et interfaces numériques. Mémoire sur l’accessibilité dans les apps mobiles.",
      },
      {
        title: "Licence Arts Numériques",
        school: "Université Paris 8",
        city: "Saint-Denis",
        period: "2013 - 2016",
        summary:
          "Design graphique, communication visuelle et culture numérique.",
      },
    ],
  },
  {
    id: "cand_2",
    fullName: "Thomas Petit",
    role: "Chef de projet",
    certified: true,
    availability: "Sous 2 semaines",
    topMatch: false,
    matchScore: 75,
    avatarUrl: "https://api.dicebear.com/9.x/personas/svg?seed=thomas-petit",
    aiAnalysis: "",
    matchedSkills: [],
    offerTitle: "Chef de projet",
    experience: "2 ans",
  },
  {
    id: "cand_3",
    fullName: "Sofia Benali",
    role: "Développeuse Full-stack",
    certified: true,
    availability: "Immédiate",
    topMatch: false,
    matchScore: 75,
    avatarUrl: "https://api.dicebear.com/9.x/personas/svg?seed=sofia-benali",
    aiAnalysis: "",
    matchedSkills: [],
    offerTitle: "Développeuse Full-stack",
    experience: "1 an",
  },
];

export async function GET() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ candidates: [] }, { status: 401 });
  }

  return NextResponse.json({ candidates: TEST_MATCHING_DATA });
}
