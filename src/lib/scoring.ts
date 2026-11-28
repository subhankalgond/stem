export const MAX_NORMALIZED_PER_GAME = 20;
export const TOTAL_GAMES_COUNT = 16;
export const MAX_OVERALL_SCORE = 320;

/**
 * Official BLOCKTOPIA Scoring Formula:
 * Normalized Station Score = (Participant's Points / Maximum Possible Points) * 20
 */
export function calculateNormalizedScore(rawPoints: number, maxPossiblePoints: number): number {
  if (!Number.isFinite(rawPoints) || !Number.isFinite(maxPossiblePoints) || maxPossiblePoints <= 0) {
    throw new Error("Invalid scoring inputs: maxPossiblePoints must be greater than 0.");
  }
  if (rawPoints < 0) {
    throw new Error("Participant points cannot be negative.");
  }
  if (rawPoints > maxPossiblePoints) {
    throw new Error(`Participant points (${rawPoints}) cannot exceed maximum possible points (${maxPossiblePoints}).`);
  }
  const normalized = (rawPoints / maxPossiblePoints) * MAX_NORMALIZED_PER_GAME;
  return Math.round(normalized * 100) / 100;
}

export function resolveRankPoints(
  finishingRank: number,
  rankPointsMap: Record<string, number>
): number {
  const key = String(finishingRank);
  if (typeof rankPointsMap[key] === "number") {
    return rankPointsMap[key];
  }
  return typeof rankPointsMap.default === "number" ? rankPointsMap.default : 0;
}
