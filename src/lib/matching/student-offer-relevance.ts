import type { OfferMatchResult } from "@/lib/matching/offer-student-score";

/** Minimum match % to surface an offer in student suggestions / marketplace. */
export const MIN_SUGGESTED_MATCH_SCORE = 55;

export type OfferRelevanceInput = {
  score: number;
  hardOverlap: number;
  offerHardSkillsCount: number;
  sectorAligned: boolean | null;
};

export function offerRelevanceFromMatch(
  match: OfferMatchResult,
  offerHardSkillsCount: number,
): OfferRelevanceInput {
  return {
    score: match.score,
    hardOverlap: match.hardOverlap,
    offerHardSkillsCount,
    sectorAligned: match.sectorAligned,
  };
}

/** Whether an offer should be suggested to a student (not merely scored). */
export function isStudentOfferRelevant(input: OfferRelevanceInput): boolean {
  if (input.score < MIN_SUGGESTED_MATCH_SCORE) return false;

  if (input.offerHardSkillsCount > 0 && input.hardOverlap === 0) return false;

  if (input.sectorAligned === false) return false;

  return true;
}
