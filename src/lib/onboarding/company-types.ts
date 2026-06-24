/** Persisted under `user_metadata.company_profile` */
export type CompanyProfilePayload = {
  companyName: string;
  siret: string;
  city: string;
  industry: string;
  size: string;
  website: string;
  cultureType: string;
  hiringRoles: string;
  hiringSoftSkills: string[];
  hiringUrgency: "low" | "normal" | "urgent" | "";
  hiringDescription: string;
  contactEmail: string;
  phone: string;
  /** Contact person full name (Paramètres) */
  contactFullName: string;
  /** Street / full address line (optional) */
  addressLine: string;
  /** Custom uploaded company logo URL */
  logoUrl: string;
};

export const EMPTY_COMPANY_PROFILE: CompanyProfilePayload = {
  companyName: "",
  siret: "",
  city: "",
  industry: "",
  size: "",
  website: "",
  cultureType: "",
  hiringRoles: "",
  hiringSoftSkills: [],
  hiringUrgency: "",
  hiringDescription: "",
  contactEmail: "",
  phone: "",
  contactFullName: "",
  addressLine: "",
  logoUrl: "",
};
