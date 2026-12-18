export const PERCENTILE_MIN_COHORT_SIZE = 20;

export interface PercentileResult {
  /** Top percentage (e.g., 8 means "Top 8%"). Null when cohort is too small. */
  topPercent: number | null;
  /** Percentile rank 1..99 (higher = better). Null when cohort is too small. */
  percentile: number | null;
  cohortSize: number;
  label: string;
  isReliable: boolean;
}

/**
 * Computes genuine percentile against eligible players (players who completed >= 1 full round).
 * Never fabricates a "Top 1%" label when sample size is below PERCENTILE_MIN_COHORT_SIZE.
 */
export function computePercentileFromCohort(
  playerRating: number,
  eligibleRatings: number[]
): PercentileResult {
  const cohortSize = eligibleRatings.length;

  if (cohortSize < PERCENTILE_MIN_COHORT_SIZE) {
    return {
      topPercent: null,
      percentile: null,
      cohortSize,
      label: "Early player — rankings are still developing.",
      isReliable: false,
    };
  }

  let strictlyBelow = 0;
  let equalCount = 0;

  for (const r of eligibleRatings) {
    if (r < playerRating) strictlyBelow += 1;
    else if (r === playerRating) equalCount += 1;
  }

  // Standard midpoint percentile rank
  const rawPercentile = ((strictlyBelow + 0.5 * Math.max(0, equalCount - 1)) / cohortSize) * 100;
  const percentile = Math.max(1, Math.min(99, Math.round(rawPercentile)));
  const topPercent = Math.max(1, 100 - percentile);

  let label = "Still Learning";
  if (topPercent <= 1) label = "Top 1%";
  else if (topPercent <= 5) label = "Top 5%";
  else if (topPercent <= 10) label = "Top 10%";
  else if (topPercent <= 25) label = "Top 25%";
  else if (percentile >= 50) label = "Above Average";

  return {
    topPercent,
    percentile,
    cohortSize,
    label,
    isReliable: true,
  };
}
