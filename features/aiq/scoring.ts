export const AIQ_CONFIG = {
  startingRating: 100,
  minimumRating: 50,
  maximumRating: 200,
  questionsPerRound: 15,
  kFactor: 10,
  eloScale: 200,
  baseXpCorrect: 20,
  baseXpAttempt: 5,
  roundCompletionBonusXp: 35,
} as const;

export function clampRating(rating: number): number {
  return Math.max(
    AIQ_CONFIG.minimumRating,
    Math.min(AIQ_CONFIG.maximumRating, Math.round(rating))
  );
}

/**
 * Expected probability of answering correctly given player rating and question difficulty
 * on the shared 50-200 AIQ scale.
 */
export function calculateExpectedScore(
  playerRating: number,
  questionDifficulty: number
): number {
  const exponent = (questionDifficulty - playerRating) / AIQ_CONFIG.eloScale;
  return 1 / (1 + Math.pow(10, exponent));
}

/**
 * Computes the new AIQ rating and exact integer delta for a single answered question.
 * Skipped questions never change rating.
 */
export function calculateQuestionRatingUpdate(params: {
  playerRating: number;
  questionDifficulty: number;
  isCorrect: boolean;
  skipped?: boolean;
}): { newRating: number; delta: number; expected: number } {
  const { playerRating, questionDifficulty, isCorrect, skipped = false } = params;

  if (skipped) {
    return {
      newRating: clampRating(playerRating),
      delta: 0,
      expected: calculateExpectedScore(playerRating, questionDifficulty),
    };
  }

  const expected = calculateExpectedScore(playerRating, questionDifficulty);
  const actual = isCorrect ? 1 : 0;
  const rawDelta = AIQ_CONFIG.kFactor * (actual - expected);

  // Guarantee a minimum +-1 movement on non-skipped answers unless clamped at bounds,
  // while keeping harder correct guesses strictly >= easier correct guesses.
  let roundedDelta = Math.round(rawDelta);
  if (isCorrect && roundedDelta < 1) roundedDelta = 1;
  if (!isCorrect && roundedDelta > -1) roundedDelta = -1;

  const newRating = clampRating(playerRating + roundedDelta);
  const actualDelta = newRating - clampRating(playerRating);

  return {
    newRating,
    delta: actualDelta,
    expected,
  };
}

export function calculateAnswerXp(params: {
  isCorrect: boolean;
  questionDifficulty: number;
  skipped?: boolean;
}): number {
  if (params.skipped) return 0;
  if (!params.isCorrect) return AIQ_CONFIG.baseXpAttempt;
  const difficultyBonus = Math.max(0, Math.round((params.questionDifficulty - 80) / 10));
  return AIQ_CONFIG.baseXpCorrect + difficultyBonus;
}

export interface RoundQuestionInput {
  difficulty: number;
  isCorrect: boolean | null;
  skipped: boolean;
}

export function simulateRoundRating(
  initialRating: number,
  answers: RoundQuestionInput[]
): {
  finalRating: number;
  totalDelta: number;
  perQuestionDeltas: number[];
  correctCount: number;
  answeredCount: number;
  accuracy: number;
} {
  let current = clampRating(initialRating);
  const perQuestionDeltas: number[] = [];
  let correctCount = 0;
  let answeredCount = 0;

  for (const item of answers) {
    if (item.skipped || item.isCorrect === null) {
      perQuestionDeltas.push(0);
      continue;
    }

    answeredCount += 1;
    if (item.isCorrect) correctCount += 1;

    const update = calculateQuestionRatingUpdate({
      playerRating: current,
      questionDifficulty: item.difficulty,
      isCorrect: item.isCorrect,
      skipped: false,
    });
    current = update.newRating;
    perQuestionDeltas.push(update.delta);
  }

  const accuracy =
    answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;

  return {
    finalRating: current,
    totalDelta: current - clampRating(initialRating),
    perQuestionDeltas,
    correctCount,
    answeredCount,
    accuracy,
  };
}
