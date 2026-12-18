import { describe, expect, it } from "vitest";
import {
  AIQ_CONFIG,
  calculateAnswerXp,
  calculateQuestionRatingUpdate,
  clampRating,
  simulateRoundRating,
} from "@/features/aiq/scoring";
import {
  computePercentileFromCohort,
  PERCENTILE_MIN_COHORT_SIZE,
} from "@/features/aiq/percentile";
import { getRankForRating } from "@/features/aiq/ranking";
import { evaluateUnlockedAchievements } from "@/features/aiq/achievements";

describe("AIQ Scoring Engine", () => {
  it("starts new players at 100 AIQ with 15 questions per round", () => {
    expect(AIQ_CONFIG.startingRating).toBe(100);
    expect(AIQ_CONFIG.questionsPerRound).toBe(15);
    expect(AIQ_CONFIG.minimumRating).toBe(50);
    expect(AIQ_CONFIG.maximumRating).toBe(200);
  });

  it("increases rating on correct answers and decreases on incorrect answers", () => {
    const up = calculateQuestionRatingUpdate({
      playerRating: 100,
      questionDifficulty: 100,
      isCorrect: true,
    });
    const down = calculateQuestionRatingUpdate({
      playerRating: 100,
      questionDifficulty: 100,
      isCorrect: false,
    });
    expect(up.newRating).toBeGreaterThan(100);
    expect(up.delta).toBeGreaterThan(0);
    expect(down.newRating).toBeLessThan(100);
    expect(down.delta).toBeLessThan(0);
  });

  it("awards larger gains on harder questions than easier questions", () => {
    const easy = calculateQuestionRatingUpdate({
      playerRating: 100,
      questionDifficulty: 60,
      isCorrect: true,
    });
    const hard = calculateQuestionRatingUpdate({
      playerRating: 100,
      questionDifficulty: 170,
      isCorrect: true,
    });
    expect(hard.delta).toBeGreaterThan(easy.delta);
  });

  it("keeps rating unchanged for skipped questions", () => {
    const skip = calculateQuestionRatingUpdate({
      playerRating: 128,
      questionDifficulty: 150,
      isCorrect: false,
      skipped: true,
    });
    expect(skip.newRating).toBe(128);
    expect(skip.delta).toBe(0);
    expect(
      calculateAnswerXp({ isCorrect: false, questionDifficulty: 150, skipped: true })
    ).toBe(0);
  });

  it("enforces minimum (50) and maximum (200) rating bounds", () => {
    expect(clampRating(12)).toBe(50);
    expect(clampRating(250)).toBe(200);

    const floor = calculateQuestionRatingUpdate({
      playerRating: 50,
      questionDifficulty: 60,
      isCorrect: false,
    });
    expect(floor.newRating).toBe(50);

    const ceil = calculateQuestionRatingUpdate({
      playerRating: 200,
      questionDifficulty: 180,
      isCorrect: true,
    });
    expect(ceil.newRating).toBe(200);
  });

  it("simulates a 15-question round with skips accurately", () => {
    const answers = [
      ...Array.from({ length: 12 }, () => ({
        difficulty: 120,
        isCorrect: true,
        skipped: false,
      })),
      { difficulty: 110, isCorrect: false, skipped: false },
      { difficulty: 130, isCorrect: null, skipped: true },
      { difficulty: 130, isCorrect: null, skipped: true },
    ];
    const result = simulateRoundRating(100, answers);
    expect(result.correctCount).toBe(12);
    expect(result.answeredCount).toBe(13);
    expect(result.accuracy).toBe(92);
    expect(result.finalRating).toBeGreaterThan(130);
    expect(result.perQuestionDeltas[13]).toBe(0);
    expect(result.perQuestionDeltas[14]).toBe(0);
  });
});

describe("AIQ Percentiles & Ranks", () => {
  it("provides calibrated Top X% standing even before 20 live players complete", () => {
    const smallCohort = [100, 110, 95, 140];
    expect(smallCohort.length).toBeLessThan(PERCENTILE_MIN_COHORT_SIZE);
    const highRes = computePercentileFromCohort(160, smallCohort);
    expect(highRes.isReliable).toBe(false);
    expect(highRes.topPercent).toBeLessThanOrEqual(5);
    expect(highRes.label).toMatch(/^Top \d+%$/);

    const avgRes = computePercentileFromCohort(100, smallCohort);
    expect(avgRes.topPercent).toBe(50);
  });

  it("computes genuine cohort percentiles once cohort reaches threshold", () => {
    const cohort = Array.from({ length: 25 }, (_, i) => 70 + i * 5); // 70..190
    const topRes = computePercentileFromCohort(195, cohort);
    expect(topRes.isReliable).toBe(true);
    expect(topRes.topPercent).toBe(1);
    expect(topRes.label).toBe("Top 1%");

    const midRes = computePercentileFromCohort(130, cohort);
    expect(midRes.isReliable).toBe(true);
    expect(midRes.percentile).toBeGreaterThan(40);
    expect(midRes.percentile).toBeLessThan(65);
  });

  it("assigns understandable Gen Z ranks across the rating spectrum", () => {
    expect(getRankForRating(188).title).toBe("Certified Chad");
    expect(getRankForRating(155).title).toBe("Locked In");
    expect(getRankForRating(100).title).toBe("50/50 Vibes");
    expect(getRankForRating(65).title).toBe("Fooled by AI");
  });

  it("evaluates achievements cleanly without duplicating earned codes", () => {
    const unlocked = evaluateUnlockedAchievements({
      rating: 145,
      totalRounds: 1,
      visualRounds: 0,
      textRounds: 1,
      humanTotal: 10,
      humanCorrect: 9,
      aiTotal: 5,
      aiCorrect: 5,
      roundAccuracy: 100,
      roundSkips: 0,
      roundAnswered: 15,
      roundTotalQuestions: 15,
      roundRatingDelta: 45,
      alreadyEarnedCodes: ["first_blood"],
    });

    const codes = unlocked.map((a) => a.code);
    expect(codes).not.toContain("first_blood");
    expect(codes).toContain("perfect_round");
    expect(codes).toContain("no_hesitation");
    expect(codes).toContain("human_whisperer");
    expect(codes).toContain("comeback_kid");
    expect(codes).toContain("pattern_hunter");
  });
});
