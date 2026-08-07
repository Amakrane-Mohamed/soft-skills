"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Urbanist } from "next/font/google";
import {
  getAllSoftSkillLabels,
  getSectorById,
  getSectorExperienceLabel,
  getSectorLabel,
  SECTOR_ASSESSMENTS,
} from "@/lib/catalog/sector-assessments";

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

type Locale = "fr" | "en";

export type EnterpriseOfferDraft = {
  id?: string;
  sectorId?: string;
  title: string;
  salary: string;
  startDate: string;
  educationLevel: string;
  experienceYears: string;
  location: string;
  workArrangement: string;
  description: string;
  roleDetails: string;
  interviewProcess: string;
  hardSkills: string[];
  softSkills: string[];
  qaEnabled: boolean;
  qaItems: Array<{ question: string; answer: string }>;
  maxDate?: string;
  published: boolean;
  createdAt: string;
};

const copy: Record<
  Locale,
  {
    modalTitle: (n: number) => string;
    publishOffer: string;
    poste: string;
    salaire: string;
    niveauxEtude: string;
    lieux: string;
    dateDebut: string;
    anneesExp: string;
    typePresence: string;
    placeholder: string;
    datePlaceholder: string;
    selectPlaceholder: string;
    rolePlaceholder: string;
    salaryPlaceholder: string;
    locationPlaceholder: string;
    presencePlaceholder: string;
    descriptionPlaceholder: string;
    roleDetailsPlaceholder: string;
    qaQuestionPlaceholder: string;
    qaAnswerPlaceholder: string;
    description: string;
    lePoste: string;
    deroulementEntretiens: string;
    heading1: string;
    paragraph: string;
    generateText: string;
    talkToWrite: string;
    listening: string;
    stopRecording: string;
    transcribing: string;
    generating: string;
    speechUnsupported: string;
    speechError: string;
    noInputError: string;
    apiKeyMissing: string;
    selectHardskills: string;
    addHardskills: string;
    selectSoftskills: string;
    addSoftskills: string;
    sector: string;
    sectorPlaceholder: string;
    sectorHint: string;
    qaTitle: string;
    qaToggle: string;
    question: string;
    reponse: string;
    ajouter: string;
  }
> = {
  fr: {
    modalTitle: (n) => `Offre n°${n}- Ajouter Nouvelle Offre/ Modifier une Offre`,
    publishOffer: "Publier l’offre",
    poste: "Poste",
    salaire: "Salaire",
    niveauxEtude: "Niveaux d’étude",
    lieux: "Lieux",
    dateDebut: "Date de commencement",
    anneesExp: "Nombre d’année d’expérience",
    typePresence: "Type de présence",
    placeholder: "Saisir…",
    datePlaceholder: "jj/mm/aaaa",
    selectPlaceholder: "Choisir…",
    rolePlaceholder: "Ex. Développeur Front-End Junior",
    salaryPlaceholder: "Ex. 28–32 k€",
    locationPlaceholder: "Ex. Paris / Hybride",
    presencePlaceholder: "Ex. Hybride, remote, présentiel",
    descriptionPlaceholder: "Décrivez le contexte et les missions…",
    roleDetailsPlaceholder: "Détaillez le poste, l’équipe, les enjeux…",
    qaQuestionPlaceholder: "Votre question",
    qaAnswerPlaceholder: "La réponse attendue",
    description: "Description",
    lePoste: "Le poste",
    deroulementEntretiens: "Déroulement des entretiens",
    heading1: "Titre",
    paragraph: "Paragraphe",
    generateText: "Générer un texte",
    talkToWrite: "Dicter",
    listening: "Écoute en cours…",
    stopRecording: "Arrêter",
    transcribing: "Transcription…",
    generating: "Génération…",
    speechUnsupported: "La dictée vocale n'est pas disponible sur ce navigateur (micro requis).",
    speechError: "Impossible d'accéder au micro.",
    noInputError: "Dictez, saisissez des notes ou remplissez les détails de l'offre.",
    apiKeyMissing:
      "Clé OpenAI manquante : ajoutez OPENAI_API_KEY dans .env.local, enregistrez le fichier, puis redémarrez npm run dev.",
    selectHardskills: "Sélectionner des hardskills",
    addHardskills: "Ajouter des hardskills",
    selectSoftskills: "Sélectionner des softskills",
    addSoftskills: "Ajouter des softskills",
    sector: "Secteur PopSkills",
    sectorPlaceholder: "Choisir un secteur",
    sectorHint: "Les soft skills du secteur sont pré-remplies — vous pouvez les ajuster.",
    qaTitle: "Question et réponses sur l’offre",
    qaToggle: "Activer ou désactiver le bloc",
    question: "Questions",
    reponse: "Réponse",
    ajouter: "Ajouter",
  },
  en: {
    modalTitle: (n) => `Offer #${n} — Add new offer / Edit offer`,
    publishOffer: "Publish offer",
    poste: "Role",
    salaire: "Salary",
    niveauxEtude: "Education level",
    lieux: "Location",
    dateDebut: "Start date",
    anneesExp: "Years of experience",
    typePresence: "Work arrangement",
    placeholder: "Enter…",
    datePlaceholder: "dd/mm/yyyy",
    selectPlaceholder: "Select…",
    rolePlaceholder: "e.g. Junior Front-End Developer",
    salaryPlaceholder: "e.g. €28–32k",
    locationPlaceholder: "e.g. Paris / Hybrid",
    presencePlaceholder: "e.g. Hybrid, remote, on-site",
    descriptionPlaceholder: "Describe the context and missions…",
    roleDetailsPlaceholder: "Detail the role, team, and challenges…",
    qaQuestionPlaceholder: "Your question",
    qaAnswerPlaceholder: "Expected answer",
    description: "Description",
    lePoste: "The role",
    deroulementEntretiens: "Interview process",
    heading1: "Heading",
    paragraph: "Paragraph",
    generateText: "Generate text",
    talkToWrite: "Dictate",
    listening: "Listening…",
    stopRecording: "Stop",
    transcribing: "Transcribing…",
    generating: "Generating…",
    speechUnsupported: "Voice dictation is not available in this browser (microphone required).",
    speechError: "Could not access the microphone.",
    noInputError: "Dictate, type notes, or fill in the offer details first.",
    apiKeyMissing:
      "OpenAI key missing: add OPENAI_API_KEY to .env.local, save the file, then restart npm run dev.",
    selectHardskills: "Select hard skills",
    addHardskills: "Add hard skills",
    selectSoftskills: "Select soft skills",
    addSoftskills: "Add soft skills",
    sector: "PopSkills sector",
    sectorPlaceholder: "Choose a sector",
    sectorHint: "Sector soft skills are pre-filled — you can adjust them.",
    qaTitle: "Questions and answers about the offer",
    qaToggle: "Enable or disable this block",
    question: "Question",
    reponse: "Answer",
    ajouter: "Add",
  },
};

type OfferFieldKey = "description" | "roleDetails" | "interviewProcess";

type OfferAiContext = {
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

function MicIcon() {
  return (
    <svg width="21" height="21" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path
        d="M10 12.5C11.3807 12.5 12.5 11.3807 12.5 10V5C12.5 3.61929 11.3807 2.5 10 2.5C8.61929 2.5 7.5 3.61929 7.5 5V10C7.5 11.3807 8.61929 12.5 10 12.5Z"
        fill="#F1F9FE"
      />
      <path
        d="M5 9.16667V10C5 12.7614 7.23858 15 10 15C12.7614 15 15 12.7614 15 10V9.16667H16.6667V10C16.6667 13.4962 13.9135 16.3508 10.4167 16.657V18.3333H9.58333V16.657C6.08654 16.3508 3.33333 13.4962 3.33333 10V9.16667H5Z"
        fill="#F1F9FE"
      />
    </svg>
  );
}

function GradientToolbarButton({
  children,
  onClick,
  disabled,
  active,
  ariaLabel,
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  active?: boolean;
  ariaLabel?: string;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      aria-label={ariaLabel}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      style={{
        background: "linear-gradient(180deg, #901EFB 0%, #EA37E1 88.92%, #FF5FCC 161.67%)",
      }}
      className={`${urbanist.className} inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full border-2 border-transparent px-4 text-sm font-medium leading-[160%] text-[#F1F9FE] shadow-sm disabled:opacity-60 sm:h-11 sm:px-[18px] sm:text-base ${
        active ? "animate-pulse ring-2 ring-[#EA37E1]/50 ring-offset-1" : ""
      }`}
    >
      {children}
    </button>
  );
}

function hasOfferContext(ctx: OfferAiContext): boolean {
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

type AudioRecordingSession = {
  recorder: MediaRecorder;
  stream: MediaStream;
  chunks: BlobPart[];
  mimeType: string;
};

function pickAudioMimeType(): string | null {
  if (typeof MediaRecorder === "undefined") return null;
  const candidates = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];
  return candidates.find((type) => MediaRecorder.isTypeSupported(type)) ?? null;
}

function mimeToFilename(mimeType: string): string {
  if (mimeType.includes("mp4")) return "recording.m4a";
  if (mimeType.includes("ogg")) return "recording.ogg";
  return "recording.webm";
}

function canRecordAudio(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof MediaRecorder !== "undefined" &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    pickAudioMimeType() !== null
  );
}

function formatEditorError(
  message: string,
  t: (typeof copy)["fr"],
): string {
  if (/openai api key not configured/i.test(message)) return t.apiKeyMissing;
  if (/api key not configured/i.test(message)) return t.apiKeyMissing;
  return message;
}

function MagicWandIcon() {
  return (
    <svg width="21" height="21" viewBox="0 0 21 21" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path
        d="M2.10639 13.4187C2.30139 13.6137 2.55739 13.7117 2.81339 13.7117C3.06939 13.7117 3.32539 13.6147 3.52039 13.4187L5.64039 11.2957C6.03039 10.9047 6.03039 10.2727 5.63939 9.88173C5.24939 9.49173 4.61638 9.49073 4.22539 9.88273L2.10539 12.0047C1.71539 12.3957 1.71539 13.0287 2.10639 13.4187Z"
        fill="#F1F9FE"
      />
      <path
        d="M3.64039 7.69273C3.72639 7.71573 3.81439 7.72673 3.89939 7.72673C4.34039 7.72673 4.74439 7.43173 4.86439 6.98573C5.00739 6.45173 4.69139 5.90373 4.15739 5.76073L1.25939 4.98373C0.726385 4.84073 0.177385 5.15673 0.0343853 5.69073C-0.108615 6.22473 0.207385 6.77273 0.741385 6.91573L3.64039 7.69273Z"
        fill="#F1F9FE"
      />
      <path
        d="M9.88339 5.64073C10.0784 5.83573 10.3344 5.93373 10.5904 5.93373C10.8464 5.93373 11.1024 5.83573 11.2974 5.64073L13.4194 3.51873C13.8104 3.12773 13.8104 2.49573 13.4194 2.10473C13.0284 1.71373 12.3964 1.71373 12.0054 2.10473L9.88339 4.22673C9.49239 4.61773 9.49239 5.24973 9.88339 5.64073Z"
        fill="#F1F9FE"
      />
      <path
        d="M5.76139 4.15673C5.88039 4.60373 6.28539 4.89873 6.72639 4.89873C6.81239 4.89873 6.89939 4.88673 6.98639 4.86373C7.52039 4.72073 7.83638 4.17173 7.69339 3.63873L6.91639 0.741728C6.77339 0.207728 6.22539 -0.109272 5.69139 0.0347278C5.15839 0.177728 4.84139 0.725728 4.98439 1.25973L5.76139 4.15673Z"
        fill="#F1F9FE"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12.7624 20.7617C12.3604 20.7617 11.9944 20.5197 11.8394 20.1467L6.83938 8.14674C6.68338 7.77274 6.76838 7.34174 7.05538 7.05474C7.34238 6.76774 7.77338 6.68074 8.14738 6.83874L20.1474 11.8387C20.5314 11.9987 20.7764 12.3797 20.7614 12.7957C20.7474 13.2107 20.4784 13.5747 20.0834 13.7087L16.3801 14.9655L19.7834 18.3688C20.1744 18.7598 20.1744 19.3918 19.7834 19.7828C19.5884 19.9788 19.3324 20.0758 19.0764 20.0758C18.8204 20.0758 18.5644 19.9778 18.3694 19.7828L14.9661 16.3795L13.7094 20.0827C13.5754 20.4777 13.2114 20.7467 12.7964 20.7607C12.7844 20.7617 12.7734 20.7617 12.7624 20.7617ZM9.61938 9.61874L12.6664 16.9327L13.5894 14.2147C13.6904 13.9197 13.9204 13.6897 14.2154 13.5887L16.9334 12.6657L9.61938 9.61874Z"
        fill="#F1F9FE"
      />
    </svg>
  );
}

function ModalCloseIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 17 17" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path
        d="M0.346568 16.1995C0.577023 16.4299 0.879568 16.5457 1.18211 16.5457C1.48466 16.5457 1.7872 16.4299 2.01766 16.1995L8.27302 9.94411L14.5284 16.1995C14.7588 16.4299 15.0614 16.5457 15.3639 16.5457C15.6665 16.5457 15.969 16.4299 16.1995 16.1995C16.6616 15.7374 16.6616 14.9905 16.1995 14.5284L9.94411 8.27302L16.1995 2.01766C16.6616 1.55557 16.6616 0.808659 16.1995 0.346568C15.7374 -0.115523 14.9905 -0.115523 14.5284 0.346568L8.27302 6.60193L2.01766 0.346568C1.55557 -0.115523 0.808659 -0.115523 0.346568 0.346568C-0.115523 0.808659 -0.115523 1.55557 0.346568 2.01766L6.60193 8.27302L0.346568 14.5284C-0.115523 14.9905 -0.115523 15.7374 0.346568 16.1995Z"
        fill="#475569"
      />
    </svg>
  );
}

function ModalCloseButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full transition hover:brightness-[0.98] active:brightness-95"
      style={{
        boxSizing: "border-box",
        width: 52,
        height: 52,
        padding: 10.64,
        border: "2px solid transparent",
        backgroundImage:
          "linear-gradient(#FFFFFF, #FFFFFF), linear-gradient(180deg, rgba(255, 255, 255, 0.12) 0%, rgba(255, 255, 255, 0) 100%)",
        backgroundOrigin: "padding-box, border-box",
        backgroundClip: "padding-box, border-box",
      }}
    >
      <ModalCloseIcon />
    </button>
  );
}

function UndoIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path d="M9.70699 14.707C9.51199 14.902 9.25599 15 8.99999 15C8.74399 15 8.48799 14.902 8.29299 14.707L3.30912 9.72313C3.23335 9.65071 3.16896 9.5665 3.11889 9.47345C2.96196 9.18221 2.96005 8.83006 3.11316 8.53734C3.16408 8.4399 3.23058 8.35189 3.30937 8.27663L8.29299 3.29301C8.68399 2.90201 9.31599 2.90201 9.70699 3.29301C10.098 3.68401 10.098 4.31601 9.70699 4.70701L6.414 8H14.5C18.084 8 21 10.916 21 14.5C21 18.084 18.084 21 14.5 21H11C10.447 21 10 20.553 10 20C10 19.447 10.447 19 11 19H14.5C16.981 19 19 16.981 19 14.5C19 12.019 16.981 10 14.5 10H6.41399L9.70699 13.293C10.098 13.684 10.098 14.316 9.70699 14.707Z" fill="#1E293B" />
    </svg>
  );
}

function RedoIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path d="M14.293 14.707C14.488 14.902 14.744 15 15 15C15.256 15 15.512 14.902 15.707 14.707L20.6909 9.72313C20.7667 9.65071 20.831 9.5665 20.8811 9.47345C21.038 9.18221 21.0399 8.83006 20.8868 8.53734C20.8359 8.4399 20.7694 8.35189 20.6906 8.27663L15.707 3.29301C15.316 2.90201 14.684 2.90201 14.293 3.29301C13.902 3.68401 13.902 4.31601 14.293 4.70701L17.586 8H9.5C5.916 8 3 10.916 3 14.5C3 18.084 5.916 21 9.5 21H13C13.553 21 14 20.553 14 20C14 19.447 13.553 19 13 19H9.5C7.019 19 5 16.981 5 14.5C5 12.019 7.019 10 9.5 10H17.586L14.293 13.293C13.902 13.684 13.902 14.316 14.293 14.707Z" fill="#1E293B" />
    </svg>
  );
}

function BoldIcon() {
  return (
    <svg width="9" height="13" viewBox="0 0 9 13" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path d="M-7.80821e-05 12.6V-2.52724e-05H4.58992C5.25592 -2.52724e-05 5.85592 0.137975 6.38992 0.413975C6.92992 0.683975 7.35592 1.07398 7.66792 1.58397C7.98592 2.08797 8.14492 2.68497 8.14492 3.37497C8.14492 3.68098 8.09992 3.98998 8.00992 4.30198C7.91992 4.61398 7.78192 4.89597 7.59592 5.14797C7.40992 5.39398 7.16992 5.57698 6.87592 5.69698C7.26592 5.79298 7.58392 5.96698 7.82992 6.21898C8.07592 6.47098 8.26792 6.76798 8.40592 7.10998C8.54392 7.44598 8.63692 7.79098 8.68492 8.14498C8.73892 8.49298 8.76592 8.81698 8.76592 9.11698C8.76592 9.78298 8.60092 10.377 8.27092 10.899C7.94092 11.421 7.49692 11.835 6.93892 12.141C6.38692 12.447 5.77492 12.6 5.10292 12.6H-7.80821e-05ZM2.19592 10.719H4.87792C5.23792 10.719 5.56192 10.632 5.84992 10.458C6.13792 10.284 6.36892 10.044 6.54292 9.73798C6.71692 9.43198 6.80392 9.08398 6.80392 8.69398C6.80392 8.35798 6.71692 8.03998 6.54292 7.73998C6.36892 7.43998 6.13792 7.19698 5.84992 7.01098C5.56192 6.82498 5.23792 6.73198 4.87792 6.73198H2.19592V10.719ZM2.19592 4.87798H4.33792C4.78192 4.87798 5.15992 4.73998 5.47192 4.46398C5.78992 4.18798 5.94892 3.82198 5.94892 3.36598C5.94892 2.87998 5.78992 2.51398 5.47192 2.26798C5.15992 2.01598 4.78192 1.88998 4.33792 1.88998H2.19592V4.87798Z" fill="#1E293B" />
    </svg>
  );
}

function ItalicIcon() {
  return (
    <svg width="5" height="14" viewBox="0 0 5 14" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path d="M4.94107 -2.81334e-05L2.76778 13.0909H2.21916e-05L2.17332 -2.81334e-05H4.94107Z" fill="#1E293B" />
    </svg>
  );
}

function UnderlineIcon() {
  return (
    <svg width="13" height="15" viewBox="0 0 13 15" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path d="M6.129 12.834C5.121 12.834 4.236 12.588 3.474 12.096C2.718 11.604 2.13 10.944 1.71 10.116C1.29 9.28198 1.08 8.35798 1.08 7.34398V-2.52724e-05H3.276V7.34398C3.276 7.94398 3.387 8.49598 3.609 8.99998C3.837 9.49798 4.161 9.89698 4.581 10.197C5.007 10.491 5.523 10.638 6.129 10.638C6.741 10.638 7.257 10.491 7.677 10.197C8.097 9.89698 8.415 9.49798 8.631 8.99998C8.853 8.49598 8.964 7.94398 8.964 7.34398V-2.52724e-05H11.16V7.34398C11.16 8.10598 11.04 8.81998 10.8 9.48598C10.56 10.146 10.218 10.728 9.774 11.232C9.33 11.736 8.799 12.129 8.181 12.411C7.569 12.693 6.885 12.834 6.129 12.834Z" fill="#1E293B" />
      <path d="M0 13.725H12.24V14.175H0V13.725Z" fill="#1E293B" />
    </svg>
  );
}

function HeadingChevronIcon() {
  return (
    <svg width="14" height="8" viewBox="0 0 14 8" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path d="M7.00025 8.00025C6.74425 8.00025 6.48825 7.90225 6.29325 7.70725L0.29325 1.70725C-0.09775 1.31625 -0.09775 0.68425 0.29325 0.29325C0.68425 -0.09775 1.31625 -0.09775 1.70725 0.29325L7.00025 5.58625L12.2932 0.29325C12.6842 -0.09775 13.3163 -0.09775 13.7073 0.29325C14.0983 0.68425 14.0983 1.31625 13.7073 1.70725L7.70725 7.70725C7.51225 7.90225 7.25625 8.00025 7.00025 8.00025Z" fill="#1E293B" />
    </svg>
  );
}

function AlignLeftIcon({ active }: { active?: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path d="M21 7H3C2.448 7 2 6.552 2 6C2 5.448 2.448 5 3 5H21C21.553 5 22 5.448 22 6C22 6.552 21.553 7 21 7Z" fill={active ? "white" : "#1E293B"} />
      <path d="M15 13H3C2.448 13 2 12.552 2 12C2 11.448 2.448 11 3 11H15C15.553 11 16 11.448 16 12C16 12.552 15.553 13 15 13Z" fill={active ? "white" : "#1E293B"} />
      <path d="M3 19H17C17.553 19 18 18.553 18 18C18 17.447 17.553 17 17 17H3C2.448 17 2 17.447 2 18C2 18.553 2.448 19 3 19Z" fill={active ? "white" : "#1E293B"} />
    </svg>
  );
}

function AlignCenterIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path d="M21 7H3C2.448 7 2 6.552 2 6C2 5.448 2.448 5 3 5H21C21.553 5 22 5.448 22 6C22 6.552 21.553 7 21 7Z" fill="currentColor" />
      <path d="M17 13H7C6.448 13 6 12.552 6 12C6 11.448 6.448 11 7 11H17C17.553 11 18 11.448 18 12C18 12.552 17.553 13 17 13Z" fill="currentColor" />
      <path d="M18 19H6C5.448 19 5 18.553 5 18C5 17.447 5.448 17 6 17H18C18.553 17 19 17.447 19 18C19 18.553 18.553 19 18 19Z" fill="currentColor" />
    </svg>
  );
}

function AlignRightIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path d="M21 7H3C2.448 7 2 6.552 2 6C2 5.448 2.448 5 3 5H21C21.553 5 22 5.448 22 6C22 6.552 21.553 7 21 7Z" fill="currentColor" />
      <path d="M21 13H9C8.448 13 8 12.552 8 12C8 11.448 8.448 11 9 11H21C21.553 11 22 11.448 22 12C22 12.552 21.553 13 21 13Z" fill="currentColor" />
      <path d="M21 19H7C6.448 19 6 18.553 6 18C6 17.447 6.448 17 7 17H21C21.553 17 22 17.447 22 18C22 18.553 21.553 19 21 19Z" fill="currentColor" />
    </svg>
  );
}

function AlignJustifyIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path d="M21 7H3C2.448 7 2 6.552 2 6C2 5.448 2.448 5 3 5H21C21.553 5 22 5.448 22 6C22 6.552 21.553 7 21 7Z" fill="currentColor" />
      <path d="M21 13H3C2.448 13 2 12.552 2 12C2 11.448 2.448 11 3 11H21C21.553 11 22 11.448 22 12C22 12.552 21.553 13 21 13Z" fill="currentColor" />
      <path d="M21 19H3C2.448 19 2 18.553 2 18C2 17.447 2.448 17 3 17H21C21.553 17 22 17.447 22 18C22 18.553 21.553 19 21 19Z" fill="currentColor" />
    </svg>
  );
}

function EmojiIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path d="M6.20001 13.6C6.27301 13.698 8.03401 16 11 16C13.966 16 15.727 13.698 15.799 13.601C16.129 13.161 16.04 12.539 15.602 12.207C15.164 11.873 14.537 11.96 14.203 12.396C14.172 12.4351 12.9328 14 11 14C9.06501 14 7.82701 12.435 7.79701 12.397C7.46501 11.959 6.84201 11.87 6.40001 12.201C5.95801 12.532 5.86801 13.159 6.20001 13.6Z" fill="#1E293B" />
      <path d="M8.01 9C7.458 9 7.005 8.552 7.005 8C7.005 7.448 7.448 7 8 7H8.01C8.56201 7 9.01 7.448 9.01 8C9.01 8.552 8.56201 9 8.01 9Z" fill="#1E293B" />
      <path d="M13.005 8C13.005 8.552 13.457 9 14.01 9C14.563 9 15.01 8.552 15.01 8C15.01 7.448 14.563 7 14.01 7H14C13.447 7 13.005 7.448 13.005 8Z" fill="#1E293B" />
      <path fillRule="evenodd" clipRule="evenodd" d="M0 11C0 17.065 4.935 22 11 22C17.065 22 22 17.065 22 11C22 4.935 17.065 0 11 0C4.935 0 0 4.935 0 11ZM2 11C2 6.038 6.038 2 11 2C15.963 2 20 6.038 20 11C20 15.963 15.963 20 11 20C6.038 20 2 15.963 2 11Z" fill="#1E293B" />
    </svg>
  );
}

function ChevronDownIcon() {
  return (
    <svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path
        d="M4.66683 5.3335C4.49617 5.3335 4.3255 5.26817 4.1955 5.13817L0.1955 1.13817C-0.0651667 0.8775 -0.0651667 0.456167 0.1955 0.1955C0.456167 -0.0651667 0.8775 -0.0651667 1.13817 0.1955L4.66683 3.72417L8.1955 0.1955C8.45617 -0.0651667 8.8775 -0.0651667 9.13817 0.1955C9.39883 0.456167 9.39883 0.8775 9.13817 1.13817L5.13817 5.13817C5.00817 5.26817 4.8375 5.3335 4.66683 5.3335Z"
        fill="#1E293B"
      />
    </svg>
  );
}

function DragHandleIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path d="M21 7H3C2.448 7 2 6.552 2 6C2 5.448 2.448 5 3 5H21C21.553 5 22 5.448 22 6C22 6.552 21.553 7 21 7Z" fill="#94A3B8" />
      <path d="M21 13H3C2.448 13 2 12.552 2 12C2 11.448 2.448 11 3 11H21C21.553 11 22 11.448 22 12C22 12.552 21.553 13 21 13Z" fill="#94A3B8" />
      <path d="M3 19H21C21.553 19 22 18.553 22 18C22 17.447 21.553 17 21 17H3C2.448 17 2 17.447 2 18C2 18.553 2.448 19 3 19Z" fill="#94A3B8" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg width="29" height="29" viewBox="0 0 29 29" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path
        d="M11.8181 21.2728C11.1657 21.2728 10.6363 20.7445 10.6363 20.091V13.0001C10.6363 12.3477 11.1657 11.8182 11.8181 11.8182C12.4704 11.8182 12.9999 12.3477 12.9999 13.0001V20.091C12.9999 20.7445 12.4704 21.2728 11.8181 21.2728Z"
        fill="#64748B"
      />
      <path
        d="M15.3635 20.091C15.3635 20.7445 15.8918 21.2728 16.5453 21.2728C17.1989 21.2728 17.7272 20.7445 17.7272 20.091V13.0001C17.7272 12.3477 17.1989 11.8182 16.5453 11.8182C15.8918 11.8182 15.3635 12.3477 15.3635 13.0001V20.091Z"
        fill="#64748B"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M8.27262 5.90916V4.72734C8.27262 2.90498 9.99571 1.18188 11.8181 1.18188H16.5453C18.3677 1.18188 20.0908 2.90498 20.0908 4.72734V5.90916H24.8181C25.4716 5.90916 25.9999 6.43861 25.9999 7.09098C25.9999 7.74334 25.4716 8.27279 24.8181 8.27279H23.6363V23.6364C23.6363 25.4588 21.9132 27.1819 20.0908 27.1819H8.27262C6.45025 27.1819 4.72716 25.4588 4.72716 23.6364V8.27279H3.54534C2.89298 8.27279 2.36353 7.74334 2.36353 7.09098C2.36353 6.43861 2.89298 5.90916 3.54534 5.90916H8.27262ZM7.0908 8.27279V23.6364C7.0908 24.1659 7.74198 24.8182 8.27262 24.8182H20.0908C20.6203 24.8182 21.2726 24.1659 21.2726 23.6364V8.27279H7.0908ZM17.7272 4.72734V5.90916H10.6363V4.72734C10.6363 4.1967 11.2874 3.54552 11.8181 3.54552H16.5453C17.0748 3.54552 17.7272 4.1967 17.7272 4.72734Z"
        fill="#64748B"
      />
    </svg>
  );
}

function ToolbarIcon({
  children,
  active,
  label,
  onClick,
}: {
  children: React.ReactNode;
  active?: boolean;
  label: string;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`inline-flex size-8 shrink-0 items-center justify-center rounded-md text-[#1E293B] transition ${
        active ? "bg-[#157AB4] text-white" : "hover:bg-[#F1F5F9]"
      }`}
    >
      {children}
    </button>
  );
}

function FakeRichEditor({
  title,
  t,
  locale,
  fieldKey,
  offerContext,
  value,
  onChange,
}: {
  title: string;
  t: (typeof copy)["fr"];
  locale: Locale;
  fieldKey: OfferFieldKey;
  offerContext: OfferAiContext;
  value?: string;
  onChange?: (value: string) => void;
}) {
  const [align, setAlign] = useState<"left" | "center" | "right" | "justify">("left");
  const [boldOn, setBoldOn] = useState(false);
  const [italicOn, setItalicOn] = useState(false);
  const [underlineOn, setUnderlineOn] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const valueKey = value ?? "";
  const [emptyState, setEmptyState] = useState<{ valueKey: string; touched: boolean | null }>({
    valueKey,
    touched: null,
  });
  if (emptyState.valueKey !== valueKey) {
    setEmptyState({ valueKey, touched: null });
  }
  const isEmpty = emptyState.touched ?? valueKey.trim().length === 0;
  const editorRef = useRef<HTMLDivElement>(null);
  const recordingSessionRef = useRef<AudioRecordingSession | null>(null);
  const shouldGenerateAfterStopRef = useRef(false);

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;
    const next = value ?? "";
    if (editor.innerText !== next) editor.innerText = next;
  }, [value]);

  useEffect(() => {
    return () => {
      const session = recordingSessionRef.current;
      if (!session) return;
      session.recorder.onstop = null;
      if (session.recorder.state !== "inactive") session.recorder.stop();
      session.stream.getTracks().forEach((track) => track.stop());
      recordingSessionRef.current = null;
    };
  }, []);

  const applyEditorText = useCallback(
    (text: string) => {
      const editor = editorRef.current;
      if (editor) editor.innerText = text;
      const trimmed = text.replace(/\n/g, "").trim();
      setEmptyState({ valueKey, touched: trimmed.length === 0 });
      onChange?.(text);
    },
    [onChange, valueKey],
  );

  const generateFromNotes = useCallback(
    async (spokenNotes: string) => {
      const notes = spokenNotes.trim();
      if (!notes && !hasOfferContext(offerContext)) {
        setSpeechError(t.noInputError);
        return;
      }

      setIsGenerating(true);
      setSpeechError(null);
      try {
        const res = await fetch("/api/enterprise/offers/generate-text", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            locale,
            fieldKey,
            sectionTitle: title,
            spokenNotes: notes,
            offerContext,
          }),
        });
        const data = (await res.json()) as { text?: string; error?: string };
        if (!res.ok || !data.text) {
          throw new Error(data.error || "Generation failed");
        }
        applyEditorText(data.text);
      } catch (err) {
        const message = err instanceof Error ? err.message : "";
        setSpeechError(
          formatEditorError(
            message ||
              (locale === "en" ? "Could not generate text." : "Impossible de générer le texte."),
            t,
          ),
        );
      } finally {
        setIsGenerating(false);
      }
    },
    [applyEditorText, fieldKey, locale, offerContext, t, title],
  );

  const transcribeRecording = useCallback(
    async (blob: Blob, mimeType: string) => {
      setIsTranscribing(true);
      setSpeechError(null);
      try {
        const formData = new FormData();
        formData.append("audio", blob, mimeToFilename(mimeType));
        formData.append("locale", locale);
        formData.append("filename", mimeToFilename(mimeType));

        const res = await fetch("/api/enterprise/offers/transcribe", {
          method: "POST",
          body: formData,
        });
        const data = (await res.json()) as { text?: string; error?: string };
        if (!res.ok || !data.text) {
          throw new Error(data.error || "Transcription failed");
        }

        const transcript = data.text.trim();
        applyEditorText(transcript);
        if (shouldGenerateAfterStopRef.current && transcript) {
          shouldGenerateAfterStopRef.current = false;
          await generateFromNotes(transcript);
        }
      } catch (err) {
        shouldGenerateAfterStopRef.current = false;
        const message = err instanceof Error ? err.message : "";
        setSpeechError(
          formatEditorError(
            message ||
              (locale === "en" ? "Could not transcribe audio." : "Impossible de transcrire l'audio."),
            t,
          ),
        );
      } finally {
        setIsTranscribing(false);
      }
    },
    [applyEditorText, generateFromNotes, locale, t],
  );

  const stopListening = useCallback(() => {
    const session = recordingSessionRef.current;
    if (!session) {
      setIsListening(false);
      return;
    }

    shouldGenerateAfterStopRef.current = true;
    setIsListening(false);

    session.recorder.onstop = () => {
      session.stream.getTracks().forEach((track) => track.stop());
      recordingSessionRef.current = null;
      const blob = new Blob(session.chunks, { type: session.mimeType });
      if (blob.size === 0) {
        shouldGenerateAfterStopRef.current = false;
        setSpeechError(t.speechError);
        return;
      }
      void transcribeRecording(blob, session.mimeType);
    };

    if (session.recorder.state !== "inactive") session.recorder.stop();
  }, [t, transcribeRecording]);

  const startListening = useCallback(async () => {
    if (!canRecordAudio()) {
      setSpeechError(t.speechUnsupported);
      return;
    }

    const mimeType = pickAudioMimeType();
    if (!mimeType) {
      setSpeechError(t.speechUnsupported);
      return;
    }

    setSpeechError(null);
    shouldGenerateAfterStopRef.current = false;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks: BlobPart[] = [];
      const recorder = new MediaRecorder(stream, { mimeType });
      const session: AudioRecordingSession = { recorder, stream, chunks, mimeType };

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.push(event.data);
      };
      recorder.onerror = () => {
        shouldGenerateAfterStopRef.current = false;
        stream.getTracks().forEach((track) => track.stop());
        recordingSessionRef.current = null;
        setIsListening(false);
        setSpeechError(t.speechError);
      };

      recordingSessionRef.current = session;
      recorder.start();
      setIsListening(true);
    } catch {
      setSpeechError(t.speechError);
      recordingSessionRef.current = null;
      setIsListening(false);
    }
  }, [t]);

  const toggleListening = useCallback(() => {
    if (isListening || isTranscribing || isGenerating) {
      if (isListening) stopListening();
      return;
    }
    void startListening();
  }, [isGenerating, isListening, isTranscribing, startListening, stopListening]);

  const handleGenerateClick = useCallback(() => {
    if (isListening) {
      stopListening();
      return;
    }
    const notes = (editorRef.current?.innerText ?? value ?? "").trim();
    void generateFromNotes(notes);
  }, [generateFromNotes, isListening, stopListening, value]);

  const ensureEditorSelection = useCallback(() => {
    const editor = editorRef.current;
    if (!editor) return;
    const sel = window.getSelection();
    if (!sel) return;
    if (sel.rangeCount > 0) {
      const range = sel.getRangeAt(0);
      if (editor.contains(range.commonAncestorContainer)) return;
    }
    const range = document.createRange();
    range.selectNodeContents(editor);
    range.collapse(false);
    sel.removeAllRanges();
    sel.addRange(range);
  }, []);

  const syncInlineStates = useCallback(() => {
    setBoldOn(document.queryCommandState("bold"));
    setItalicOn(document.queryCommandState("italic"));
    setUnderlineOn(document.queryCommandState("underline"));
  }, []);

  const runEditorCommand = useCallback(
    (command: string, value?: string) => {
      editorRef.current?.focus();
      ensureEditorSelection();
      document.execCommand(command, false, value);
      syncInlineStates();
      const txt = editorRef.current?.innerText.replace(/\n/g, "").trim() ?? "";
      setEmptyState({ valueKey, touched: txt.length === 0 });
    },
    [ensureEditorSelection, syncInlineStates, valueKey],
  );

  const applyAlign = useCallback(
    (nextAlign: "left" | "center" | "right" | "justify") => {
      const commandByAlign = {
        left: "justifyLeft",
        center: "justifyCenter",
        right: "justifyRight",
        justify: "justifyFull",
      } as const;
      setAlign(nextAlign);
      runEditorCommand(commandByAlign[nextAlign]);
    },
    [runEditorCommand],
  );

  return (
    <div className={`${urbanist.className} flex min-h-[353px] w-full max-w-[1040px] flex-col gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-6`}>
      <div>
        <h3 className="text-left text-[18px] font-semibold leading-[160%] text-[#1E293B]">{title}</h3>
      </div>
      <div className="h-[260px] overflow-hidden rounded-xl border border-[#CBD5E1] bg-[#FFFFFF]">
        <div
          className="flex h-[60px] min-h-[60px] w-full shrink-0 flex-nowrap items-center gap-2 overflow-x-auto border-b border-[#CBD5E1] bg-white px-2 sm:gap-3 sm:px-3"
          role="toolbar"
          aria-label={title}
        >
          <div className="flex shrink-0 items-center gap-1">
            <ToolbarIcon label="Undo" onClick={() => runEditorCommand("undo")}>
              <UndoIcon />
            </ToolbarIcon>
            <ToolbarIcon label="Redo" onClick={() => runEditorCommand("redo")}>
              <RedoIcon />
            </ToolbarIcon>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <ToolbarIcon label="Bold" active={boldOn} onClick={() => runEditorCommand("bold")}>
              <BoldIcon />
            </ToolbarIcon>
            <ToolbarIcon label="Italic" active={italicOn} onClick={() => runEditorCommand("italic")}>
              <ItalicIcon />
            </ToolbarIcon>
            <ToolbarIcon label="Underline" active={underlineOn} onClick={() => runEditorCommand("underline")}>
              <UnderlineIcon />
            </ToolbarIcon>
          </div>
          <div className={`${urbanist.className} relative shrink-0`}>
            <select
              className="h-9 max-w-[120px] cursor-pointer appearance-none rounded-md border-0 bg-[#FFFFFF] pr-6 text-base font-medium leading-[160%] text-[#0F172A] outline-none sm:max-w-[140px] sm:text-lg"
              defaultValue="<h1>"
              aria-label={t.heading1}
              onChange={(e) => runEditorCommand("formatBlock", e.target.value)}
            >
              <option value="<h1>">{t.heading1}</option>
              <option value="<p>">{t.paragraph}</option>
            </select>
            <span className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2">
              <HeadingChevronIcon />
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <ToolbarIcon label="Align left" active={align === "left"} onClick={() => applyAlign("left")}>
              <AlignLeftIcon active={align === "left"} />
            </ToolbarIcon>
            <ToolbarIcon label="Align center" active={align === "center"} onClick={() => applyAlign("center")}>
              <AlignCenterIcon />
            </ToolbarIcon>
            <ToolbarIcon label="Align right" active={align === "right"} onClick={() => applyAlign("right")}>
              <AlignRightIcon />
            </ToolbarIcon>
            <ToolbarIcon label="Align justify" active={align === "justify"} onClick={() => applyAlign("justify")}>
              <AlignJustifyIcon />
            </ToolbarIcon>
            <ToolbarIcon label="Emoji" onClick={() => runEditorCommand("insertText", "😊")}>
              <EmojiIcon />
            </ToolbarIcon>
          </div>
          <div className="ml-auto flex shrink-0 items-center gap-2 pl-2">
            <GradientToolbarButton
              onClick={toggleListening}
              active={isListening}
              disabled={isGenerating || isTranscribing}
              ariaLabel={isListening ? t.listening : isTranscribing ? t.transcribing : t.talkToWrite}
            >
              <MicIcon />
              <span className="whitespace-nowrap">
                {isTranscribing ? t.transcribing : isListening ? t.stopRecording : t.talkToWrite}
              </span>
            </GradientToolbarButton>
            <GradientToolbarButton
              onClick={handleGenerateClick}
              disabled={isGenerating || isListening || isTranscribing}
              ariaLabel={t.generateText}
            >
              <MagicWandIcon />
              <span className="whitespace-nowrap">
                {isGenerating ? t.generating : t.generateText}
              </span>
            </GradientToolbarButton>
          </div>
        </div>
        {speechError ? (
          <div className="border-b border-[#FECACA] bg-[#FEF2F2] px-4 py-2">
            <p className="text-xs font-medium leading-[150%] text-[#DC2626]">{speechError}</p>
          </div>
        ) : null}
        <div className="relative h-[200px]">
          {isEmpty && !speechError ? (
            <span className="pointer-events-none absolute left-4 top-3 text-lg font-semibold leading-[160%] text-[#64748B]">
              {t.descriptionPlaceholder}
            </span>
          ) : null}
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            onKeyUp={syncInlineStates}
            onMouseUp={syncInlineStates}
            onInput={(e) => {
              const txt = e.currentTarget.innerText.replace(/\n/g, "").trim();
              setEmptyState({ valueKey, touched: txt.length === 0 });
              syncInlineStates();
              onChange?.(e.currentTarget.innerText);
            }}
            className={`${urbanist.className} h-full w-full overflow-y-auto border-0 bg-white px-4 py-3 text-lg font-normal leading-[160%] text-[#0F172A] focus:outline-none`}
          />
        </div>
      </div>
    </div>
  );
}

function PublishToggle({
  checked,
  onChange,
  label,
  overBlur,
  boxed,
  disabled,
  hint,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  overBlur?: boolean;
  boxed?: boolean;
  disabled?: boolean;
  hint?: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <div className={boxed ? "inline-flex h-[44px] w-fit items-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2" : "flex items-center gap-2"}>
        <span
          className={`${urbanist.className} text-base font-medium leading-[160%] ${
            overBlur ? "text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.45)]" : "text-[#0F172A]"
          } ${disabled ? "opacity-60" : ""}`}
        >
          {label}
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={checked}
          disabled={disabled}
          onClick={() => {
            if (disabled) return;
            onChange(!checked);
          }}
          className={`inline-flex h-[17.33px] w-[26.67px] shrink-0 items-center rounded-full px-[2px] py-[2px] transition ${
            disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"
          }`}
          style={{ background: checked ? "var(--Common-Primary-primary-600, #157AB4)" : "#CBD5E1" }}
        >
          <span className={`block size-[13.33px] shrink-0 rounded-full bg-white transition-[margin] ${checked ? "ml-auto" : ""}`} />
        </button>
      </div>
      {hint ? (
        <p className={`${urbanist.className} text-xs leading-4 text-[#64748B]`}>{hint}</p>
      ) : null}
    </div>
  );
}

function FieldLabel({ children, overBlur }: { children: React.ReactNode; overBlur?: boolean }) {
  return (
    <label
      className={`${urbanist.className} mb-1.5 block text-sm font-semibold leading-[160%] ${
        overBlur ? "text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.45)]" : "text-[#0F172A]"
      }`}
    >
      {children}
    </label>
  );
}

function TextField(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`${urbanist.className} box-border h-[42px] min-h-[42px] w-full rounded-xl border border-[#CBD5E1] bg-white px-2.5 text-sm font-normal leading-[160%] text-[#0F172A] placeholder:text-[#64748B] focus:border-[#157AB4] focus:outline-none focus:ring-1 focus:ring-[#157AB4]/30 ${props.className ?? ""}`}
    />
  );
}

function SelectField({ children, ...rest }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative w-full">
      <select
        {...rest}
        className={`${urbanist.className} box-border h-[42px] min-h-[42px] w-full cursor-pointer appearance-none rounded-xl border border-[#CBD5E1] bg-white px-2.5 pr-9 text-sm font-normal leading-[160%] text-[#0F172A] focus:border-[#157AB4] focus:outline-none focus:ring-1 focus:ring-[#157AB4]/30 ${rest.className ?? ""}`}
      >
        {children}
      </select>
      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">
        <ChevronDownIcon />
      </span>
    </div>
  );
}

function SkillsSelect({
  label,
  placeholder,
  options,
  tags,
  setTags,
}: {
  label: string;
  placeholder: string;
  options: string[];
  tags: string[];
  setTags: React.Dispatch<React.SetStateAction<string[]>>;
}) {
  const [draft, setDraft] = useState("");
  const colorClasses = [
    "bg-[#D9ECFB] text-[#2288C9]",
    "bg-[#DDF2EC] text-[#0A7C64]",
    "bg-[#EDE3FA] text-[#6E42E5]",
  ];

  const addTag = (raw: string) => {
    const next = raw.trim();
    if (!next) return;
    setTags((prev) => {
      if (prev.some((t) => t.toLowerCase() === next.toLowerCase())) return prev;
      return [...prev, next];
    });
    setDraft("");
  };

  return (
    <div className="space-y-3">
      <label className={`${urbanist.className} block text-sm font-semibold leading-[160%] text-[#0F172A]`}>{label}</label>
      <div className="relative w-full max-w-[300px]">
        <select
          aria-label={label}
          className={`${urbanist.className} box-border h-11 w-full cursor-pointer appearance-none rounded-xl border border-[#CBD5E1] bg-white py-2 pl-3 pr-9 text-sm font-normal leading-none text-[#1E293B] focus:border-[#157AB4] focus:outline-none`}
          defaultValue=""
          onChange={(e) => {
            if (!e.target.value) return;
            addTag(e.target.value);
            e.currentTarget.value = "";
          }}
        >
          <option value="">{label}</option>
          {options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">
          <ChevronDownIcon />
        </span>
      </div>
      <div className="min-h-[56px] rounded-xl border border-[#CBD5E1] bg-white p-2.5">
        <div className="flex flex-wrap items-center gap-2">
          {tags.map((tag, idx) => (
            <span
              key={`${tag}-${idx}`}
              className={`${urbanist.className} inline-flex h-10 items-center gap-1 rounded-full px-4 text-base font-medium leading-[140%] ${colorClasses[idx % colorClasses.length]}`}
            >
              {tag}
              <button
                type="button"
                onClick={() => setTags((prev) => prev.filter((_, i) => i !== idx))}
                className="ml-1 text-sm leading-none opacity-70 hover:opacity-100"
                aria-label={`Remove ${tag}`}
              >
                ×
              </button>
            </span>
          ))}
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === ",") {
                e.preventDefault();
                addTag(draft);
              } else if (e.key === "Backspace" && !draft && tags.length > 0) {
                setTags((prev) => prev.slice(0, -1));
              }
            }}
            onBlur={() => addTag(draft)}
            placeholder={placeholder}
            className={`${urbanist.className} h-10 min-w-0 w-full flex-1 border-0 bg-transparent px-2 text-sm font-normal leading-[160%] text-[#0F172A] placeholder:text-[#64748B] focus:outline-none sm:min-w-[220px]`}
          />
        </div>
      </div>
    </div>
  );
}

type Props = {
  locale: Locale;
  open: boolean;
  onClose: () => void;
  onSave?: (offer: EnterpriseOfferDraft) => void | Promise<void>;
  initialData?: Partial<EnterpriseOfferDraft> | null;
  /** Offers already saved; modal shows Offre n°(existingOffersCount + 1) for a new draft */
  existingOffersCount: number;
  /** When false (contract pending), offers stay drafts and publish toggle is locked */
  canPublish?: boolean;
};

export function EnterpriseOfferFormModal({
  locale,
  open,
  onClose,
  onSave,
  initialData,
  existingOffersCount,
  canPublish = true,
}: Props) {
  const t = copy[locale];
  const offerNumber = existingOffersCount + 1;
  const panelRef = useRef<HTMLDivElement>(null);

  const [publishOn, setPublishOn] = useState(canPublish);
  const [qaEnabled, setQaEnabled] = useState(true);
  const [posteValue, setPosteValue] = useState("");
  const [salaryValue, setSalaryValue] = useState("");
  const [startDateValue, setStartDateValue] = useState("");
  const [educationValue, setEducationValue] = useState("");
  const [experienceValue, setExperienceValue] = useState("");
  const [locationValue, setLocationValue] = useState("");
  const [presenceValue, setPresenceValue] = useState("");
  const [descriptionValue, setDescriptionValue] = useState("");
  const [roleDetailsValue, setRoleDetailsValue] = useState("");
  const [interviewProcessValue, setInterviewProcessValue] = useState("");
  const [sectorId, setSectorId] = useState("");
  const [hardSkills, setHardSkills] = useState<string[]>([]);
  const [softSkills, setSoftSkills] = useState<string[]>([]);
  const softSkillOptions = getAllSoftSkillLabels();
  const selectedSector = getSectorById(sectorId);
  const [qaQuestionValue, setQaQuestionValue] = useState("");
  const [qaAnswerValue, setQaAnswerValue] = useState("");
  const [maxDateValue, setMaxDateValue] = useState("");
  const [saving, setSaving] = useState(false);

  const handleEscape = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    },
    [onClose],
  );

  useEffect(() => {
    if (!open) return;
    document.addEventListener("keydown", handleEscape);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = prev;
    };
  }, [open, handleEscape]);

  useEffect(() => {
    if (open) panelRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    setPosteValue(initialData?.title ?? "");
    setSalaryValue(initialData?.salary ?? "");
    setStartDateValue(initialData?.startDate ?? "");
    setEducationValue(initialData?.educationLevel ?? "");
    setExperienceValue(initialData?.experienceYears ?? "");
    setLocationValue(initialData?.location ?? "");
    setPresenceValue(initialData?.workArrangement ?? "");
    setDescriptionValue(initialData?.description ?? "");
    setRoleDetailsValue(initialData?.roleDetails ?? "");
    setInterviewProcessValue(initialData?.interviewProcess ?? "");
    setPublishOn(canPublish ? (initialData?.published ?? false) : false);
    setQaEnabled(initialData?.qaEnabled ?? true);
    setSectorId(initialData?.sectorId ?? "");
    setHardSkills(initialData?.hardSkills ?? []);
    setSoftSkills(initialData?.softSkills ?? []);
    setQaQuestionValue(initialData?.qaItems?.[0]?.question ?? "");
    setQaAnswerValue(initialData?.qaItems?.[0]?.answer ?? "");
    setMaxDateValue(initialData?.maxDate ?? "");
    setSaving(false);
  }, [open, initialData]);

  const offerAiContext = useMemo<OfferAiContext>(
    () => ({
      title: posteValue,
      salary: salaryValue,
      location: locationValue,
      workArrangement: presenceValue,
      educationLevel: educationValue,
      experienceYears: experienceValue,
      sectorLabel: selectedSector ? getSectorLabel(selectedSector, locale) : undefined,
      hardSkills,
      softSkills,
    }),
    [
      posteValue,
      salaryValue,
      locationValue,
      presenceValue,
      educationValue,
      experienceValue,
      selectedSector,
      locale,
      hardSkills,
      softSkills,
    ],
  );

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50" role="presentation">
      <button
        type="button"
        aria-label={locale === "en" ? "Close overlay" : "Fermer la superposition"}
        className="absolute inset-0 bg-black/35 backdrop-blur-md"
        onClick={onClose}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="offer-modal-title"
        tabIndex={-1}
        className={`${urbanist.className} relative z-10 flex h-full min-h-0 w-full flex-col bg-transparent outline-none`}
      >
        <div className="flex shrink-0 justify-center px-4 backdrop-blur-xl sm:px-8">
          <div className="flex w-full max-w-[992px] flex-col gap-3 py-4">
            <div className="flex justify-start">
              <ModalCloseButton onClick={onClose} label={locale === "en" ? "Close" : "Fermer"} />
            </div>
            <h2
              id="offer-modal-title"
              className="min-w-0 text-2xl font-bold leading-[160%] tracking-normal text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)]"
            >
              {t.modalTitle(offerNumber)}
            </h2>
          </div>
        </div>

        <div className="flex min-h-0 flex-1 justify-center overflow-y-auto px-4 py-6 sm:px-8">
          <div className="flex w-full max-w-[992px] flex-col gap-6">
            <section className="rounded-xl border border-[#CBD5E1] bg-white p-4 shadow-sm sm:p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <PublishToggle
                  checked={publishOn}
                  onChange={setPublishOn}
                  label={t.publishOffer}
                  boxed
                  disabled={!canPublish}
                  hint={
                    !canPublish
                      ? locale === "en"
                        ? "Available after PopSkills contract validation. Offers are saved as drafts."
                        : "Disponible après validation du contrat PopSkills. Les offres sont enregistrées en brouillon."
                      : undefined
                  }
                />
              </div>
              <div className="mt-6 space-y-4">
                <div className="w-full md:w-1/2">
                  <FieldLabel>{t.poste}</FieldLabel>
                  <TextField placeholder={t.rolePlaceholder} value={posteValue} onChange={(e) => setPosteValue(e.target.value)} />
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
                  <div>
                    <FieldLabel>{t.salaire}</FieldLabel>
                    <TextField placeholder={t.salaryPlaceholder} value={salaryValue} onChange={(e) => setSalaryValue(e.target.value)} />
                  </div>
                  <div>
                    <FieldLabel>{t.dateDebut}</FieldLabel>
                    <TextField type="date" value={startDateValue} onChange={(e) => setStartDateValue(e.target.value)} />
                  </div>
                  <div>
                    <FieldLabel>{t.niveauxEtude}</FieldLabel>
                    <SelectField value={educationValue} onChange={(e) => setEducationValue(e.target.value)}>
                      <option value="">{t.selectPlaceholder}</option>
                      <option value="bac">Bac</option>
                      <option value="bac3">Bac+3</option>
                      <option value="bac5">Bac+5</option>
                    </SelectField>
                  </div>
                  <div>
                    <FieldLabel>{t.anneesExp}</FieldLabel>
                    <SelectField value={experienceValue} onChange={(e) => setExperienceValue(e.target.value)}>
                      <option value="">{t.selectPlaceholder}</option>
                      <option value="0-1">0–1</option>
                      <option value="2-5">2–5</option>
                      <option value="5+">5+</option>
                    </SelectField>
                  </div>
                  <div>
                    <FieldLabel>{t.lieux}</FieldLabel>
                    <TextField placeholder={t.locationPlaceholder} value={locationValue} onChange={(e) => setLocationValue(e.target.value)} />
                  </div>
                  <div>
                    <FieldLabel>{t.typePresence}</FieldLabel>
                    <TextField placeholder={t.presencePlaceholder} value={presenceValue} onChange={(e) => setPresenceValue(e.target.value)} />
                  </div>
                </div>
              </div>
            </section>

            <FakeRichEditor
              title={t.description}
              t={t}
              locale={locale}
              fieldKey="description"
              offerContext={offerAiContext}
              value={descriptionValue}
              onChange={setDescriptionValue}
            />
            <FakeRichEditor
              title={t.lePoste}
              t={t}
              locale={locale}
              fieldKey="roleDetails"
              offerContext={offerAiContext}
              value={roleDetailsValue}
              onChange={setRoleDetailsValue}
            />
            <FakeRichEditor
              title={t.deroulementEntretiens}
              t={t}
              locale={locale}
              fieldKey="interviewProcess"
              offerContext={offerAiContext}
              value={interviewProcessValue}
              onChange={setInterviewProcessValue}
            />

            <section className="rounded-2xl border border-[#CBD5E1] bg-white p-4 shadow-sm sm:p-5">
              <div className="flex flex-col gap-6">
                <div>
                  <FieldLabel>{t.sector}</FieldLabel>
                  <SelectField
                    value={sectorId}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      setSectorId(nextId);
                      const sector = getSectorById(nextId);
                      if (sector) setSoftSkills([...sector.softSkills]);
                    }}
                  >
                    <option value="">{t.sectorPlaceholder}</option>
                    {SECTOR_ASSESSMENTS.map((sector) => (
                      <option key={sector.id} value={sector.id}>
                        {sector.emoji} {getSectorLabel(sector, locale)}
                      </option>
                    ))}
                  </SelectField>
                  {selectedSector ? (
                    <p className={`${urbanist.className} mt-2 text-sm font-medium leading-[160%] text-[#157AB4]`}>
                      {getSectorExperienceLabel(selectedSector, locale)}
                    </p>
                  ) : null}
                  <p className={`${urbanist.className} mt-1 text-xs font-normal leading-[160%] text-[#64748B]`}>
                    {t.sectorHint}
                  </p>
                </div>
                <SkillsSelect
                  label={t.selectHardskills}
                  placeholder={t.addHardskills}
                  options={["Developer", "Manager", "Figma", "Photoshop", "React"]}
                  tags={hardSkills}
                  setTags={setHardSkills}
                />
                <SkillsSelect
                  label={t.selectSoftskills}
                  placeholder={t.addSoftskills}
                  options={softSkillOptions}
                  tags={softSkills}
                  setTags={setSoftSkills}
                />
              </div>
            </section>

            <section className="flex min-h-[422px] flex-col gap-6 rounded-2xl border border-[#CBD5E1] bg-[#E2E8F0] p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h3 className="text-lg font-bold leading-[160%] text-[#1E293B]">{t.qaTitle}</h3>
                <PublishToggle checked={qaEnabled} onChange={setQaEnabled} label={t.qaToggle} boxed />
              </div>
              {qaEnabled ? (
                <>
                  <div className="flex items-center gap-3 rounded-xl">
                    <div className="flex shrink-0 items-center justify-center text-[#94A3B8]">
                      <DragHandleIcon />
                    </div>
                    <div className="min-w-0 flex-1 rounded-xl border border-[#CBD5E1] bg-white p-5">
                      <div className="space-y-3">
                      <div>
                        <FieldLabel>{t.question}</FieldLabel>
                        <TextField placeholder={t.qaQuestionPlaceholder} value={qaQuestionValue} onChange={(e) => setQaQuestionValue(e.target.value)} />
                      </div>
                      <div>
                        <FieldLabel>{t.reponse}</FieldLabel>
                        <textarea
                          placeholder={t.qaAnswerPlaceholder}
                          rows={3}
                          value={qaAnswerValue}
                          onChange={(e) => setQaAnswerValue(e.target.value)}
                          className={`${urbanist.className} box-border min-h-[80px] w-full resize-y rounded-xl border border-[#CBD5E1] bg-white p-2.5 text-sm font-normal leading-[160%] text-[#0F172A] placeholder:text-[#64748B] focus:border-[#157AB4] focus:outline-none focus:ring-1 focus:ring-[#157AB4]/30`}
                        />
                      </div>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center justify-center text-[#64748B]">
                      <button type="button" className="text-[#64748B] hover:opacity-80" aria-label={locale === "en" ? "Delete" : "Supprimer"}>
                        <TrashIcon />
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="inline-flex h-11 w-fit min-w-[100px] items-center justify-center rounded-full bg-[#14415F] px-6 text-sm font-medium text-white transition hover:bg-[#0f3349]"
                  >
                    {t.ajouter}
                  </button>
                </>
              ) : null}
            </section>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={async () => {
                  const cleanTitle = posteValue.trim();
                  if (!cleanTitle) return;
                  if (!startDateValue) {
                    window.alert(
                      locale === "en"
                        ? "Start date is required."
                        : "La date de commencement est obligatoire.",
                    );
                    return;
                  }
                  setSaving(true);
                  try {
                    await onSave?.({
                      sectorId: sectorId || undefined,
                      title: cleanTitle,
                      salary: salaryValue.trim(),
                      startDate: startDateValue,
                      educationLevel: educationValue,
                      experienceYears: experienceValue,
                      location: locationValue.trim(),
                      workArrangement: presenceValue.trim(),
                      description: descriptionValue.trim(),
                      roleDetails: roleDetailsValue.trim(),
                      interviewProcess: interviewProcessValue.trim(),
                      hardSkills,
                      softSkills,
                      qaEnabled,
                      qaItems: qaEnabled
                        ? [{ question: qaQuestionValue.trim(), answer: qaAnswerValue.trim() }].filter(
                            (qa) => qa.question.length > 0 || qa.answer.length > 0,
                          )
                        : [],
                      published: publishOn,
                      maxDate: maxDateValue || undefined,
                      createdAt: new Date().toISOString(),
                      id: initialData?.id,
                    });
                    onClose();
                  } catch (err) {
                    const message =
                      err instanceof Error ? err.message : locale === "en" ? "Failed to save offer" : "Impossible d’enregistrer l’offre";
                    window.alert(message);
                  } finally {
                    setSaving(false);
                  }
                }}
                className="inline-flex h-11 items-center justify-center rounded-full bg-[#14415F] px-6 text-sm font-medium text-white transition hover:bg-[#0f3349] disabled:cursor-not-allowed disabled:opacity-50"
                disabled={posteValue.trim().length === 0 || !startDateValue || saving}
              >
                {saving ? (locale === "en" ? "Saving..." : "Enregistrement...") : locale === "en" ? "Save offer" : "Enregistrer l’offre"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
