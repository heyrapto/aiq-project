export const PERCENTILE_MIN_COHORT_SIZE = 20;

export interface PercentileResult {
  /** Top percentage (e.g., 8 means "Top 8%"). */
  topPercent: number;
  /** Percentile rank 1..99 (higher = better). */
  percentile: number;
  cohortSize: number;
  label: string;
  isReliable: boolean;
}

/**
 * Standard normal CDF approximation for calibrating baseline standing
 * when the live player cohort has fewer than PERCENTILE_MIN_COHORT_SIZE players.
 */
function normalCdf(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp((-z * z) / 2);
  const p =
    d *
    t *
    (0.3193815 +
      t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z > 0 ? 1 - p : p;
}

/**
 * Computes player standing as "Top X%".
 * Uses live eligible player cohort once >= 20 players exist, and blends with the
 * calibrated rating baseline (mean=100, sd=22) during early launch so every user
 * sees where they stand without fabricating an impossible "Top 1%" on 100 AIQ.
 */
export function computePercentileFromCohort(
  playerRating: number,
  eligibleRatings: number[]
): PercentileResult {
  const cohortSize = eligibleRatings.length;

  if (cohortSize >= PERCENTILE_MIN_COHORT_SIZE) {
    let strictlyBelow = 0;
    let equalCount = 0;

    for (const r of eligibleRatings) {
      if (r < playerRating) strictlyBelow += 1;
      else if (r === playerRating) equalCount += 1;
    }

    const rawPercentile =
      ((strictlyBelow + 0.5 * Math.max(0, equalCount - 1)) / cohortSize) * 100;
    const percentile = Math.max(1, Math.min(99, Math.round(rawPercentile)));
    const topPercent = Math.max(1, 100 - percentile);

    return {
      topPercent,
      percentile,
      cohortSize,
      label: `Top ${topPercent}%`,
      isReliable: true,
    };
  }

  // Calibrated baseline curve (mean = 100, sd = 22) when cohort < 20
  const z = (playerRating - 100) / 22;
  const baselinePercentile = Math.max(
    1,
    Math.min(99, Math.round(normalCdf(z) * 100))
  );
  const topPercent = Math.max(1, 100 - baselinePercentile);

  return {
    topPercent,
    percentile: baselinePercentile,
    cohortSize,
    label: `Top ${topPercent}%`,
    isReliable: false,
  };
}
