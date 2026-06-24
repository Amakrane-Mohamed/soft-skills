import retail from "@/data/assessments/step2-scenarios/retail.json";
import industry from "@/data/assessments/step2-scenarios/industry.json";
import general from "@/data/assessments/step2-scenarios/general.json";
import agrofood from "@/data/assessments/step2-scenarios/agrofood.json";
import construction from "@/data/assessments/step2-scenarios/construction.json";
import culinary from "@/data/assessments/step2-scenarios/culinary.json";
import finance from "@/data/assessments/step2-scenarios/finance.json";
import health from "@/data/assessments/step2-scenarios/health.json";
import hospitality from "@/data/assessments/step2-scenarios/hospitality.json";
import law from "@/data/assessments/step2-scenarios/law.json";
import logistics from "@/data/assessments/step2-scenarios/logistics.json";
import luxe from "@/data/assessments/step2-scenarios/luxe.json";
import realEstate from "@/data/assessments/step2-scenarios/real-estate.json";
import security from "@/data/assessments/step2-scenarios/security.json";
import sport from "@/data/assessments/step2-scenarios/sport.json";
import tech from "@/data/assessments/step2-scenarios/tech.json";
import type { SectorScenarioPack } from "@/lib/assessments/scoring";

export const SECTOR_SCENARIO_PACKS: Record<string, SectorScenarioPack> = {
  finance: finance as SectorScenarioPack,
  luxe: luxe as SectorScenarioPack,
  hospitality: hospitality as SectorScenarioPack,
  law: law as SectorScenarioPack,
  "real-estate": realEstate as SectorScenarioPack,
  sport: sport as SectorScenarioPack,
  logistics: logistics as SectorScenarioPack,
  agrofood: agrofood as SectorScenarioPack,
  culinary: culinary as SectorScenarioPack,
  security: security as SectorScenarioPack,
  construction: construction as SectorScenarioPack,
  health: health as SectorScenarioPack,
  tech: tech as SectorScenarioPack,
  retail: retail as SectorScenarioPack,
  industry: industry as SectorScenarioPack,
  general: general as SectorScenarioPack,
};
