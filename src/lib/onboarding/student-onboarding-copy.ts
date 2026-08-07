import type { Locale, MacroStepKey, SoftSkillScore } from "./types";

export type StudentOnboardingCopy = {
  macro: Record<MacroStepKey, string>;
  audit: {
    resultatsTitle: string;
    resultatsSubtitle: string;
    dominantSoftSkills: string;
    compatibleSectors: string;
    recommendedJobs: string;
    globalScore: string;
    whyMatch: string;
    breakdown: {
      softSkills: string;
      values: string;
      environment: string;
      sector: string;
      motivation: string;
      culture: string;
    };
    familyScores: string;
    compatibleEnterprises: string;
    otherSectorLabel: string;
    otherSectorPlaceholder: string;
    valuesPickError: string;
    valuesRankError: string;
    profileRequired: string;
    sectorsRequired: string;
  };
  welcome: {
    title: string;
    subtitle: string;
    steps: { index: string; title: string; subtitle: string }[];
    skip: string;
    letsGo: string;
  };
  stepPill: (step: number, total: number) => string;
  stepProgress: (page: number, total: number) => string;
  questionProgress: (page: number, total: number) => string;
  themeLabel: (n: number) => string;
  personalityIntro: { title: string; body: string };
  likertAgree: string;
  likertDisagree: string;
  responseAria: (n: number) => string;
  back: string;
  continue: string;
  next: string;
  loading: string;
  seeResult: string;
  uploadShort: string;
  personalityResultTitle: string;
  personalityResultYourType: string;
  defaultPersonalityType: string;
  defaultPersonalitySummary: string;
  popskillsIntro: { title: string; body: string };
  yourAnswer: string;
  textareaPlaceholder: string;
  noQuestionsForTheme: string;
  popskillsResultTitle: string;
  popskillsResultSubtitle: string;
  band: { acquis: string; en_progression: string; non_acquis: string };
  popskillsResultBlurb: string;
  aiSummaryLoading: string;
  competencesIntro: { title: string; body: string };
  importCvTitle: string;
  importCvSubtitle: string;
  uploadClick: string;
  uploadDrag: string;
  uploadHint: string;
  fileUploaded: (name: string) => string;
  /** Shown when CV step used sample/mock extraction instead of the uploaded file */
  cvInsightsSampleBanner: string;
  /** Clarifies that Next .env.local does not supply the Edge function */
  cvInsightsKeyLocationNote: string;
  /** When OpenAI was called but returned an error (status from Edge) */
  cvInsightsOpenAiFailed: (httpStatus: string) => string;
  /** When OpenAI returned OK but the model output was not valid JSON for parsing */
  cvInsightsOpenAiParseFallback: string;
  competencesReviewTitle: string;
  sectionTechnical: string;
  sectionLanguages: string;
  sectionExperience: string;
  add: string;
  confirmInfoCheckbox: string;
  formationsIntro: { title: string; body: string };
  formationsListTitle: string;
  formationsListSubtitle: string;
  loadingFormations: string;
  fundingBadge: string;
  rdvIntro: { title: string; body: string };
  rdvFormTitle: string;
  rdvBrandLabel: string;
  rdvDuration: string;
  rdvVisio: string;
  rdvDescription: string;
  rdvCookieSettings: string;
  rdvReportAbuse: string;
  rdvScheduleTitle: string;
  rdvTimezoneLabel: string;
  rdvTroubleshoot: string;
  rdvPhoneLabel: string;
  rdvPhonePlaceholder: string;
  rdvSubmit: string;
  rdvWeekdays: string[];
  recapTitle: string;
  recapPhone: string;
  recapFormation: string;
  recapSkills: string;
  atTime: string;
  preparationTitle: string;
  preparationBody: string;
  validate: string;
  dialog: {
    skillAdd: string;
    skillEdit: string;
    languageAdd: string;
    languageEdit: string;
    experienceAdd: string;
    experienceEdit: string;
    close: string;
    cancel: string;
    save: string;
    placeholderSkill: string;
    placeholderSkillsCsv: string;
    skillsEditHint: string;
    skillsAddHint: string;
    placeholderLanguage: string;
    placeholderLevel: string;
    placeholderPercent: string;
    placeholderRole: string;
    placeholderCompany: string;
    placeholderCity: string;
    placeholderPeriod: string;
    placeholderDuration: string;
    placeholderDescription: string;
    placeholderExpSkills: string;
  };
  errors: {
    skillRequired: string;
    skillDuplicate: string;
    skillsNonEmpty: string;
    languageName: string;
    percentInvalid: string;
    roleRequired: string;
  };
  cvErrors: {
    format: string;
    size: string;
    unauthenticated: string;
    extractFailed: string;
    sessionMissing: string;
    edgeExtractAuth: string;
  };
  defaultLanguageLevel: string;
  defaultExpDescription: string;
  defaultCompanyPlaceholder: string;
  popsConfirmTitle: string;
  popsConfirmBody: string;
  fallbackReason: string;
  defaultPopskillsResult: SoftSkillScore[];
};

const FR: StudentOnboardingCopy = {
  macro: {
    profil: "Profil",
    secteurs: "Secteurs",
    environnement: "Environnement",
    valeurs: "Valeurs",
    "auto-evaluation": "Soft-skills",
    scenarios: "Mises en situation",
    projet: "Projet pro",
    disponibilite: "Disponibilité",
    resultats: "Résultats",
    personality: "Bilan",
    popskills: "Popskills",
    competences: "Compétences",
    formations: "Formation",
    rdv: "RDV",
    validation: "Validation",
  },
  audit: {
    resultatsTitle: "Résultats Pop'Skills",
    resultatsSubtitle: "Voici votre profil soft-skills et vos compatibilités sectorielles.",
    dominantSoftSkills: "Soft-skills dominantes",
    compatibleSectors: "Secteurs compatibles",
    recommendedJobs: "Métiers recommandés",
    globalScore: "Score de matching global",
    whyMatch: "Pourquoi ce profil ?",
    breakdown: {
      softSkills: "Compatibilité Soft-skills",
      values: "Compatibilité Valeurs",
      environment: "Compatibilité Environnement",
      sector: "Compatibilité Secteur",
      motivation: "Compatibilité Motivation",
      culture: "Compatibilité culture d'entreprise",
    },
    familyScores: "Scores par famille (référentiel V1)",
    compatibleEnterprises: "Entreprises compatibles",
    otherSectorLabel: "Précisez votre secteur",
    otherSectorPlaceholder: "Ex. Événementiel, Éducation…",
    valuesPickError: "Sélectionnez exactement 10 valeurs.",
    valuesRankError: "Classez vos 5 valeurs principales.",
    profileRequired: "Remplissez tous les champs du profil.",
    sectorsRequired: "Sélectionnez au moins un secteur.",
  },
  welcome: {
    title: "Bienvenue sur PopSkills !",
    subtitle: "Votre audit soft-skills Pop'Skills en 8 étapes :",
    steps: [
      { index: "01", title: "Profil candidat", subtitle: "Informations générales" },
      { index: "02", title: "Secteurs", subtitle: "Secteurs qui vous intéressent" },
      { index: "03", title: "Environnement", subtitle: "Votre environnement idéal" },
      { index: "04", title: "Valeurs", subtitle: "Choix et classement" },
      { index: "05", title: "Auto-évaluation", subtitle: "13 soft-skills (1 à 5) + confiance" },
      { index: "06", title: "Mises en situation", subtitle: "Scénarios sectoriels" },
      { index: "07", title: "Projet pro", subtitle: "Métier visé et attentes" },
      { index: "08", title: "Disponibilité", subtitle: "Contrat et mobilité" },
    ],
    skip: "Passer",
    letsGo: "C'est parti",
  },
  stepPill: (step, total) => `ÉTAPE ${step}/${total}`,
  stepProgress: (page, total) => `Étape ${page} sur ${total}`,
  questionProgress: (page, total) => `Question ${page} sur ${total}`,
  themeLabel: (n) => `Thème ${n}`,
  personalityIntro: {
    title: "Bilan de compétences",
    body:
      "Répondez à 10 questions pour mieux vous connaître, identifier vos compétences et orienter votre parcours professionnel.",
  },
  likertAgree: "D'accord",
  likertDisagree: "En désaccord",
  responseAria: (n) => `Réponse ${n}`,
  back: "Retour",
  continue: "Continuer",
  next: "Suivant",
  loading: "Chargement...",
  seeResult: "Voir le résultat",
  uploadShort: "Upload...",
  personalityResultTitle: "Résultats du bilan de compétences",
  personalityResultYourType: "Votre profil professionnel :",
  defaultPersonalityType: "LOGICIEN (INTP-A)",
  defaultPersonalitySummary:
    "En tant qu’INTP (Logicien), vous possédez un mélange unique de curiosité intellectuelle, de prouesses analytiques et d’un penchant pour la pensée abstraite. Votre esprit est un terrain de jeu d’idées, explorant constamment des concepts complexes et cherchant à comprendre les principes sous-jacents du monde qui vous entoure. Vous abordez la vie avec un état d’esprit rationnel et logique, préférant vous appuyer sur les faits et la raison plutôt que sur les émotions ou les idées reçues. Votre soif insatiable de connaissances vous pousse à approfondir les sujets qui captent votre intérêt. Vous ne vous contentez pas d’une compréhension superficielle ; au contraire, vous vous efforcez de saisir les subtilités des systèmes et des théories, élaborant souvent des solutions innovantes à des problèmes complexes. Cette profondeur intellectuelle, associée à votre capacité à sortir des sentiers battus, vous distingue dans les sphères personnelles et professionnelles.",
  popskillsIntro: {
    title: "Test Popskills",
    body:
      "Notre intelligence artificielle vous propose un test de quelques minutes pour évaluer vos soft skills afin de mieux vous orienter par la suite.",
  },
  yourAnswer: "Votre réponse",
  textareaPlaceholder: "Écrivez votre réponse ici...",
  noQuestionsForTheme: "Aucune question disponible pour ce thème.",
  popskillsResultTitle: "Résultats de votre test",
  popskillsResultSubtitle: "Voici l'analyse de vos soft skills par notre IA",
  band: {
    acquis: "Acquis",
    en_progression: "En progression",
    non_acquis: "Non acquis",
  },
  popskillsResultBlurb:
    "Vos résultats montrent un bon niveau en travail d'équipe. Nous recommandons de renforcer vos compétences en créativité et analyse grâce à nos formations ciblées.",
  aiSummaryLoading: "Génération du résumé IA...",
  competencesIntro: {
    title: "Compétences techniques",
    body:
      "Renseignez vos compétences techniques : langages, frameworks, outils, diplômes et certifications pour compléter votre profil.",
  },
  importCvTitle: "Importez votre CV",
  importCvSubtitle: "Importez votre CV pour ajouter vos hard skills.",
  uploadClick: "Cliquez pour importer",
  uploadDrag: "ou glissez-déposez",
  uploadHint: "DOC, DOCX, PDF (max. 8MB)",
  fileUploaded: (name) => `Fichier téléversé : ${name}`,
  cvInsightsSampleBanner:
    "Ces compétences sont des données d’exemple (pas extraites de votre PDF). Pour analyser votre vrai CV : ajoutez OPENAI_API_KEY=sk-… dans le fichier .env.local à la racine du projet, redémarrez npm run dev, puis importez à nouveau votre CV. (Alternative : secret OPENAI_API_KEY dans Supabase → Edge Functions → Secrets, puis redéployez extract-cv-profile.)",
  cvInsightsKeyLocationNote:
    "Vérifiez aussi qu’un seul serveur npm run dev tourne (localhost:3000) et que vous avez bien re-téléversé le PDF après avoir ajouté la clé.",
  cvInsightsOpenAiFailed: (httpStatus) =>
    httpStatus === "429"
      ? "L’API OpenAI a appliqué une limite de débit (HTTP 429, « trop de requêtes »). Attendez une ou deux minutes avant de réessayer, évitez plusieurs clics rapides sur l’envoi du CV, et consultez les quotas de votre organisation sur platform.openai.com. Les journaux Edge contiennent le détail renvoyé par OpenAI."
      : httpStatus === "401"
        ? "Clé API OpenAI refusée (HTTP 401). La clé est invalide, expirée ou mal copiée. Sur platform.openai.com : vérifiez la facturation (crédits / carte), créez une nouvelle clé secrète (API keys), remplacez OPENAI_API_KEY dans .env.local, redémarrez npm run dev, puis re-importez le CV."
        : `OpenAI a renvoyé une erreur (HTTP ${httpStatus}). Vérifiez le solde du compte, les restrictions de la clé, et le modèle (OPENAI_MODEL, défaut gpt-4o). Les journaux de la fonction Edge montrent le détail.`,
  cvInsightsOpenAiParseFallback:
    "OpenAI a répondu, mais le format n’a pas pu être interprété (JSON attendu). Consultez les journaux Edge pour le texte renvoyé par le modèle.",
  competencesReviewTitle: "Renseignez vos compétences techniques",
  sectionTechnical: "Compétences techniques",
  sectionLanguages: "Langues",
  sectionExperience: "Expérience professionnelle",
  add: "+ Ajouter",
  confirmInfoCheckbox: "Je confirme que ces informations sont réelles.",
  formationsIntro: {
    title: "Choisissez une formation",
    body:
      "Découvrez les formations recommandées en fonction de vos compétences et objectifs. Financement disponible pour chaque programme.",
  },
  formationsListTitle: "Formations recommandées",
  formationsListSubtitle:
    "Chaque suggestion s’appuie sur vos soft skills, secteurs testés et projet professionnel. Sélectionnez celle qui vous correspond.",
  loadingFormations: "Chargement des recommandations...",
  fundingBadge: "+ 4 financements",
  rdvIntro: {
    title: "Rendez-vous",
    body:
      "Planifiez un rendez-vous téléphonique avec un conseiller pour finaliser votre inscription et discuter de votre projet de formation.",
  },
  rdvFormTitle: "Rendez-vous",
  rdvBrandLabel: "POPSKILLS",
  rdvDuration: "30 min",
  rdvVisio: "Appel Visio",
  rdvDescription:
    "Prenez rendez-vous avec un conseiller de Pop'skills pour bénéficier d'une orientation professionnelle.",
  rdvCookieSettings: "Paramètres des cookies",
  rdvReportAbuse: "Signaler un abus",
  rdvScheduleTitle: "Sélectionnez une date et une heure",
  rdvTimezoneLabel: "Fuseau horaire",
  rdvTroubleshoot: "Dépannage",
  rdvPhoneLabel: "Téléphone",
  rdvPhonePlaceholder: "+33 6 00 00 00 00",
  rdvSubmit: "Valider",
  rdvWeekdays: ["Di", "Lu", "Ma", "Me", "Je", "Ve", "Sa"],
  recapTitle: "Récapitulatif",
  recapPhone: "Rendez-vous téléphonique",
  recapFormation: "Formation sélectionnée",
  recapSkills: "Compétences",
  atTime: "à",
  preparationTitle: "Préparation de votre espace",
  preparationBody: "Nous finalisons votre espace personnalisé.",
  validate: "Valider",
  dialog: {
    skillAdd: "Ajouter une compétence",
    skillEdit: "Modifier les compétences",
    languageAdd: "Ajouter une langue",
    languageEdit: "Modifier la langue",
    experienceAdd: "Ajouter une expérience",
    experienceEdit: "Modifier l'expérience",
    close: "Fermer",
    cancel: "Annuler",
    save: "Enregistrer",
    placeholderSkill: "Saisissez une compétence (ex. : React)",
    placeholderSkillsCsv: "Une compétence par ligne ou séparées par des virgules",
    skillsEditHint:
      "Ajoutez vos langages, frameworks et outils. Une compétence par ligne ou séparées par des virgules.",
    skillsAddHint: "Commencez à taper pour voir des suggestions.",
    placeholderLanguage: "Langue",
    placeholderLevel: "Niveau",
    placeholderPercent: "Progression %",
    placeholderRole: "Poste",
    placeholderCompany: "Entreprise",
    placeholderCity: "Ville",
    placeholderPeriod: "Période",
    placeholderDuration: "Durée",
    placeholderDescription: "Description",
    placeholderExpSkills: "Compétences (virgules)",
  },
  errors: {
    skillRequired: "Veuillez saisir une compétence.",
    skillDuplicate: "Cette compétence existe déjà.",
    skillsNonEmpty: "Ajoutez au moins une compétence.",
    languageName: "Nom de langue requis.",
    percentInvalid: "Progression invalide.",
    roleRequired: "Poste requis.",
  },
  cvErrors: {
    format: "Formats acceptés : DOC, DOCX, PDF.",
    size: "Le fichier dépasse 8MB.",
    unauthenticated: "Utilisateur non authentifié.",
    extractFailed:
      "L'analyse du CV n'a pas pu être effectuée. Réessayez dans quelques instants ou vérifiez que la fonction Edge « extract-cv-profile » est déployée.",
    sessionMissing:
      "Aucun jeton de session dans le navigateur. Ouvrez le site sur la même URL que lors de la connexion (même port, ex. :3001), ou déconnectez-vous puis reconnectez-vous.",
    edgeExtractAuth:
      "La fonction Edge a refusé le jeton (401). Vérifiez que « extract-cv-profile » est déployée sur le même projet que l’app (même URL Supabase), puis redéployez la fonction.",
  },
  defaultLanguageLevel: "Intermédiaire (B1)",
  defaultExpDescription: "Description de l'expérience.",
  defaultCompanyPlaceholder: "Entreprise",
  popsConfirmTitle: "Confirmer vos réponses",
  popsConfirmBody:
    "Vous êtes à la fin des mises en situation. Confirmer rend vos réponses définitives — vous ne pourrez plus les modifier. Annuler vous renvoie à la dernière question.",
  fallbackReason: "Proposées selon vos soft skills, secteurs et objectifs.",
  defaultPopskillsResult: [
    { key: "creative", label: "Créatif", score: 16, band: "non_acquis" },
    { key: "communication", label: "Communication", score: 52, band: "en_progression" },
    { key: "teamwork", label: "Travail d'équipe", score: 86, band: "acquis" },
    { key: "autonomy", label: "Autonomie", score: 58, band: "en_progression" },
    { key: "analysis", label: "Sens de l'analyse", score: 22, band: "non_acquis" },
  ],
};

const EN: StudentOnboardingCopy = {
  macro: {
    profil: "Profile",
    secteurs: "Sectors",
    environnement: "Environment",
    valeurs: "Values",
    "auto-evaluation": "Soft skills",
    scenarios: "Scenarios",
    projet: "Career project",
    disponibilite: "Availability",
    resultats: "Results",
    personality: "Assessment",
    popskills: "Popskills",
    competences: "Skills",
    formations: "Training",
    rdv: "Appointment",
    validation: "Review",
  },
  audit: {
    resultatsTitle: "Pop'Skills Results",
    resultatsSubtitle: "Here is your soft-skills profile and sector compatibility.",
    dominantSoftSkills: "Dominant soft skills",
    compatibleSectors: "Compatible sectors",
    recommendedJobs: "Recommended jobs",
    globalScore: "Overall matching score",
    whyMatch: "Why this profile?",
    breakdown: {
      softSkills: "Soft-skills compatibility",
      values: "Values compatibility",
      environment: "Environment compatibility",
      sector: "Sector compatibility",
      motivation: "Motivation compatibility",
      culture: "Company culture compatibility",
    },
    familyScores: "Scores by family (V1 framework)",
    compatibleEnterprises: "Compatible companies",
    otherSectorLabel: "Specify your sector",
    otherSectorPlaceholder: "e.g. Events, Education…",
    valuesPickError: "Select exactly 10 values.",
    valuesRankError: "Rank your top 5 values.",
    profileRequired: "Please complete all profile fields.",
    sectorsRequired: "Select at least one sector.",
  },
  welcome: {
    title: "Welcome to PopSkills!",
    subtitle: "Your Pop'Skills soft-skills audit in 8 steps:",
    steps: [
      { index: "01", title: "Candidate profile", subtitle: "General information" },
      { index: "02", title: "Sectors", subtitle: "Sectors that interest you" },
      { index: "03", title: "Environment", subtitle: "Your ideal work environment" },
      { index: "04", title: "Values", subtitle: "Selection and ranking" },
      { index: "05", title: "Self-assessment", subtitle: "13 soft skills (1 to 5) + confidence" },
      { index: "06", title: "Scenarios", subtitle: "Sector situational tests" },
      { index: "07", title: "Career project", subtitle: "Target role and expectations" },
      { index: "08", title: "Availability", subtitle: "Contract and mobility" },
    ],
    skip: "Skip",
    letsGo: "Let's go",
  },
  stepPill: (step, total) => `STEP ${step}/${total}`,
  stepProgress: (page, total) => `Step ${page} of ${total}`,
  questionProgress: (page, total) => `Question ${page} of ${total}`,
  themeLabel: (n) => `Theme ${n}`,
  personalityIntro: {
    title: "Skills assessment",
    body:
      "Answer 10 questions to understand yourself better, identify your skills, and guide your career path.",
  },
  likertAgree: "Agree",
  likertDisagree: "Disagree",
  responseAria: (n) => `Answer ${n}`,
  back: "Back",
  continue: "Continue",
  next: "Next",
  loading: "Loading...",
  seeResult: "See results",
  uploadShort: "Upload...",
  personalityResultTitle: "Skills assessment results",
  personalityResultYourType: "Your professional profile:",
  defaultPersonalityType: "LOGICIAN (INTP-A)",
  defaultPersonalitySummary:
    "As an INTP (Logician), you combine intellectual curiosity, analytical strength, and a drive for abstract thinking. Your mind is a playground of ideas, constantly exploring complex concepts and seeking to understand the principles behind the world around you. You approach life rationally and logically, preferring facts and reason to emotion or convention. Your thirst for knowledge pushes you to go deep on topics that interest you—you rarely settle for surface-level understanding, and you often build innovative solutions to hard problems. That intellectual depth, together with your ability to think off the beaten path, sets you apart personally and professionally.",
  popskillsIntro: {
    title: "Popskills test",
    body:
      "Our AI offers a short test to evaluate your soft skills so we can guide you more effectively afterward.",
  },
  yourAnswer: "Your answer",
  textareaPlaceholder: "Write your answer here...",
  noQuestionsForTheme: "No questions available for this theme.",
  popskillsResultTitle: "Your test results",
  popskillsResultSubtitle: "Here is our AI’s analysis of your soft skills",
  band: {
    acquis: "Proficient",
    en_progression: "In progress",
    non_acquis: "Not yet",
  },
  popskillsResultBlurb:
    "Your results show a solid level in teamwork. We recommend strengthening creativity and analytical skills with our targeted programs.",
  aiSummaryLoading: "Generating AI summary...",
  competencesIntro: {
    title: "Technical skills",
    body:
      "Add your technical skills: languages, frameworks, tools, degrees, and certifications to complete your profile.",
  },
  importCvTitle: "Upload your CV",
  importCvSubtitle: "Upload your CV to add your hard skills.",
  uploadClick: "Click to upload",
  uploadDrag: "or drag and drop",
  uploadHint: "DOC, DOCX, PDF (max. 8MB)",
  fileUploaded: (name) => `File uploaded: ${name}`,
  cvInsightsSampleBanner:
    "These skills are sample data (not parsed from your PDF). To parse your real CV: add OPENAI_API_KEY=sk-… to .env.local at the project root, restart npm run dev, then upload your CV again. (Alternative: OPENAI_API_KEY secret in Supabase → Edge Functions → Secrets, then redeploy extract-cv-profile.)",
  cvInsightsKeyLocationNote:
    "Also confirm only one npm run dev is running (localhost:3000) and that you re-uploaded the PDF after adding the key.",
  cvInsightsOpenAiFailed: (httpStatus) =>
    httpStatus === "429"
      ? "OpenAI rate-limited the request (HTTP 429, too many requests). Wait a minute or two before retrying, avoid rapid repeated CV uploads, and check your organization’s usage limits on platform.openai.com. Edge logs include OpenAI’s response body."
      : httpStatus === "401"
        ? "OpenAI rejected the API key (HTTP 401). The key is invalid, expired, or copied incorrectly. On platform.openai.com: confirm billing/credits, create a new secret key (API keys), update OPENAI_API_KEY in .env.local, restart npm run dev, then upload your CV again."
        : `OpenAI returned an error (HTTP ${httpStatus}). Check billing, key restrictions, and OPENAI_MODEL (default gpt-4o). Edge function logs include the full error.`,
  cvInsightsOpenAiParseFallback:
    "OpenAI responded, but the output could not be parsed as the expected JSON. Check Edge logs for the raw model output.",
  competencesReviewTitle: "Enter your technical skills",
  sectionTechnical: "Technical skills",
  sectionLanguages: "Languages",
  sectionExperience: "Work experience",
  add: "+ Add",
  confirmInfoCheckbox: "I confirm this information is accurate.",
  formationsIntro: {
    title: "Choose a program",
    body:
      "Explore recommended programs based on your skills and goals. Funding options are available for each track.",
  },
  formationsListTitle: "Recommended programs",
  formationsListSubtitle:
    "Each suggestion is based on your soft skills, tested sectors, and career project. Pick the one that fits you.",
  loadingFormations: "Loading recommendations...",
  fundingBadge: "+ 4 funding options",
  rdvIntro: {
    title: "Appointment",
    body:
      "Schedule a phone call with an advisor to finalize your registration and discuss your training plans.",
  },
  rdvFormTitle: "Appointment",
  rdvBrandLabel: "POPSKILLS",
  rdvDuration: "30 min",
  rdvVisio: "Video call",
  rdvDescription:
    "Book a session with a PopSkills advisor for professional orientation and next steps.",
  rdvCookieSettings: "Cookie settings",
  rdvReportAbuse: "Report abuse",
  rdvScheduleTitle: "Select a date and time",
  rdvTimezoneLabel: "Time zone",
  rdvTroubleshoot: "Troubleshooting",
  rdvPhoneLabel: "Phone",
  rdvPhonePlaceholder: "+1 555 000 0000",
  rdvSubmit: "Confirm",
  rdvWeekdays: ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"],
  recapTitle: "Summary",
  recapPhone: "Phone appointment",
  recapFormation: "Selected program",
  recapSkills: "Skills",
  atTime: "at",
  preparationTitle: "Setting up your space",
  preparationBody: "We’re finalizing your personalized space.",
  validate: "Submit",
  dialog: {
    skillAdd: "Add a skill",
    skillEdit: "Edit skills",
    languageAdd: "Add a language",
    languageEdit: "Edit language",
    experienceAdd: "Add experience",
    experienceEdit: "Edit experience",
    close: "Close",
    cancel: "Cancel",
    save: "Save",
    placeholderSkill: "Type a skill (e.g. React)",
    placeholderSkillsCsv: "One skill per line or comma-separated",
    skillsEditHint:
      "Add languages, frameworks, and tools. One skill per line or comma-separated.",
    skillsAddHint: "Start typing to see suggestions.",
    placeholderLanguage: "Language",
    placeholderLevel: "Level",
    placeholderPercent: "Progress %",
    placeholderRole: "Role",
    placeholderCompany: "Company",
    placeholderCity: "City",
    placeholderPeriod: "Period",
    placeholderDuration: "Duration",
    placeholderDescription: "Description",
    placeholderExpSkills: "Skills (comma-separated)",
  },
  errors: {
    skillRequired: "Please enter a skill.",
    skillDuplicate: "This skill already exists.",
    skillsNonEmpty: "Add at least one skill.",
    languageName: "Language name is required.",
    percentInvalid: "Invalid progress value.",
    roleRequired: "Role is required.",
  },
  cvErrors: {
    format: "Allowed formats: DOC, DOCX, PDF.",
    size: "File exceeds 8MB.",
    unauthenticated: "User not signed in.",
    extractFailed:
      "We couldn't analyze your CV. Try again shortly, or confirm the « extract-cv-profile » Edge Function is deployed on your Supabase project.",
    sessionMissing:
      "No session token in this browser. Use the same site URL as when you signed in (same port, e.g. :3001), or sign out and sign in again.",
    edgeExtractAuth:
      "The Edge function rejected the token (401). Deploy « extract-cv-profile » on the same Supabase project as the app (same project URL), then redeploy the function.",
  },
  defaultLanguageLevel: "Intermediate (B1)",
  defaultExpDescription: "Experience description.",
  defaultCompanyPlaceholder: "Company",
  popsConfirmTitle: "Confirm your answers",
  popsConfirmBody:
    "You’ve reached the end of the scenarios. Confirming locks your answers — you won’t be able to change them. Cancel returns you to the last question.",
  fallbackReason: "Suggested from your soft skills, sectors, and goals.",
  defaultPopskillsResult: [
    { key: "creative", label: "Creativity", score: 16, band: "non_acquis" },
    { key: "communication", label: "Communication", score: 52, band: "en_progression" },
    { key: "teamwork", label: "Teamwork", score: 86, band: "acquis" },
    { key: "autonomy", label: "Autonomy", score: 58, band: "en_progression" },
    { key: "analysis", label: "Analytical thinking", score: 22, band: "non_acquis" },
  ],
};

export function getStudentOnboardingCopy(locale: Locale): StudentOnboardingCopy {
  return locale === "en" ? EN : FR;
}
