export type AdminEnterpriseStatus = "en_cours" | "valide" | "refuse" | "actif";

export type AdminEnterpriseRow = {
  id: string;
  name: string;
  email: string;
  city: string;
  phone: string;
  status: AdminEnterpriseStatus;
  domain: string;
  seed: string;
  logoUrl: string;
};

export type AdminEnterpriseDetail = AdminEnterpriseRow & {
  contactRole: string;
  sector: string;
  headquartersAddress: string;
  vatNumber: string;
  headcountRange: string;
  siret: string;
  contactEmail: string;
  nafCode: string;
  kbis: string;
  companyPhone: string;
  mainActivity: string;
  inscribedAtLabel: string;
  /** Contract dropdown: signed | review | none */
  contractStatusValue: "signed" | "review" | "none" | null;
  /** Account dropdown: approved | pending | rejected */
  accountStatusValue: "approved" | "pending" | "rejected" | null;
};

export function adminEnterpriseTabCounts(rows: AdminEnterpriseRow[]) {
  return {
    pending: rows.filter((r) => r.status === "en_cours").length,
    approved: rows.filter((r) => r.status === "valide").length,
    rejected: rows.filter((r) => r.status === "refuse").length,
  };
}
