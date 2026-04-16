import "@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

type RequestBody = {
  cvPath?: string;
  cvPublicUrl?: string;
  locale?: "fr" | "en";
};

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const mockInsights = {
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

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Missing authorization header" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const admin = createClient(supabaseUrl, serviceRoleKey);

    const token = authHeader.replace("Bearer ", "");
    const {
      data: { user },
      error: userError,
    } = await admin.auth.getUser(token);

    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = (await req.json()) as RequestBody;
    if (!body.cvPath && !body.cvPublicUrl) {
      return new Response(JSON.stringify({ error: "Missing CV path" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(
      JSON.stringify({
        ...mockInsights,
        source: "mock-cv-parser-v1",
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
