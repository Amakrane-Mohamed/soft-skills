import type { Locale, MacroStepKey, SoftSkillScore } from "./types";

export type StudentOnboardingCopy = {
  macro: Record<MacroStepKey, string>;
  welcome: {
    title: string;
    subtitle: string;
    steps: { index: string; title: string; subtitle: string }[];
    skip: string;
    letsGo: string;
  };
  stepPill: (step: number, total: number) => string;
  stepProgress: (page: number, total: number) => string;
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
    personality: "Test de personnalité",
    popskills: "Test Popskills",
    competences: "Compétences",
    formations: "Formation",
    rdv: "RDV",
    validation: "Validation",
  },
  welcome: {
    title: "Bienvenue sur PopSkills !",
    subtitle: "Votre parcours personnalisé en 4 étapes rapides :",
    steps: [
      {
        index: "01",
        title: "Test de personnalité",
        subtitle: "Évaluation de vos soft skills",
      },
      {
        index: "02",
        title: "Test Popskills",
        subtitle: "Renseignez vos hard skills",
      },
      {
        index: "03",
        title: "Compétences",
        subtitle: "Renseignez vos hard skills",
      },
      {
        index: "04",
        title: "Formation",
        subtitle: "Choisissez votre programme",
      },
      {
        index: "05",
        title: "Rendez-vous",
        subtitle: "Planifiez un appel conseiller",
      },
    ],
    skip: "Passer",
    letsGo: "C'est parti",
  },
  stepPill: (step, total) => `ÉTAPE ${step}/${total}`,
  stepProgress: (page, total) => `Étape ${page} sur ${total}`,
  themeLabel: (n) => `Thème ${n}`,
  personalityIntro: {
    title: "Test de personnalité",
    body:
      "Obtenez, en 10 minutes seulement, une description « incroyablement exacte » de qui vous êtes et pourquoi vous agissez comme vous le faites.",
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
  personalityResultTitle: "Résultats du test de personnalité",
  personalityResultYourType: "Votre type de personnalité est :",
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
    "Sélectionnez la formation qui correspond à vos objectifs. Financement disponible.",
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
    placeholderSkill: "Ex : React",
    placeholderSkillsCsv: "Figma, Photoshop, HTML/CSS",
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
  },
  defaultLanguageLevel: "Intermédiaire (B1)",
  defaultExpDescription: "Description de l'expérience.",
  defaultCompanyPlaceholder: "Entreprise",
  popsConfirmTitle: "Confirmer vos réponses",
  popsConfirmBody:
    "Une fois validé, vous ne pourrez plus modifier vos réponses au questionnaire.",
  fallbackReason: "fallback",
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
    personality: "Personality test",
    popskills: "Popskills test",
    competences: "Skills",
    formations: "Training",
    rdv: "Appointment",
    validation: "Review",
  },
  welcome: {
    title: "Welcome to PopSkills!",
    subtitle: "Your personalized journey in 4 quick steps:",
    steps: [
      {
        index: "01",
        title: "Personality test",
        subtitle: "Assess your soft skills",
      },
      {
        index: "02",
        title: "Popskills test",
        subtitle: "Share your hard skills",
      },
      {
        index: "03",
        title: "Skills",
        subtitle: "Share your hard skills",
      },
      {
        index: "04",
        title: "Training",
        subtitle: "Choose your program",
      },
      {
        index: "05",
        title: "Appointment",
        subtitle: "Book a call with an advisor",
      },
    ],
    skip: "Skip",
    letsGo: "Let's go",
  },
  stepPill: (step, total) => `STEP ${step}/${total}`,
  stepProgress: (page, total) => `Step ${page} of ${total}`,
  themeLabel: (n) => `Theme ${n}`,
  personalityIntro: {
    title: "Personality test",
    body:
      "In just 10 minutes, get an “amazingly accurate” description of who you are and why you behave the way you do.",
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
  personalityResultTitle: "Personality test results",
  personalityResultYourType: "Your personality type is:",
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
    "Select the program that matches your goals. Funding available.",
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
    placeholderSkill: "e.g. React",
    placeholderSkillsCsv: "Figma, Photoshop, HTML/CSS",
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
  },
  defaultLanguageLevel: "Intermediate (B1)",
  defaultExpDescription: "Experience description.",
  defaultCompanyPlaceholder: "Company",
  popsConfirmTitle: "Confirm your answers",
  popsConfirmBody:
    "Once confirmed, you won’t be able to change your questionnaire answers.",
  fallbackReason: "fallback",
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
