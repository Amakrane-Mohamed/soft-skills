/** Matches `cultureType` saved in onboarding culture step */
export function getCultureChoiceLabel(locale: string, key: string): string {
  const fr: Record<string, string> = {
    adhocracy: "ADHOCRACY",
    clan: "CULTURE DES CLANS",
    customer: "AXÉE SUR LE CLIENT",
    hierarchical: "HIÉRARCHIQUE",
    market: "AXÉE SUR LE MARCHÉ",
    objectives: "AXÉE SUR LES OBJECTIFS",
    innovation: "INNOVATION",
    creative: "CREATIVE",
  };
  const en: Record<string, string> = {
    adhocracy: "ADHOCRACY",
    clan: "CLAN CULTURE",
    customer: "CUSTOMER-FOCUSED",
    hierarchical: "HIERARCHICAL",
    market: "MARKET-ORIENTED",
    objectives: "OBJECTIVES-DRIVEN",
    innovation: "INNOVATION",
    creative: "CREATIVE",
  };
  const map = locale === "en" ? en : fr;
  return map[key] ?? key;
}
