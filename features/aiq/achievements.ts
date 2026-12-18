export interface AchievementCatalogItem {
  code: string;
  name: string;
  description: string;
  icon: string;
  funLabel: string;
  criteria: Record<string, unknown>;
}

export const ACHIEVEMENT_CATALOG: AchievementCatalogItem[] = [
  {
    code: "first_blood",
    name: "First Signal",
    description: "Completed your very first AIQ challenge round.",
    icon: "Zap",
    funLabel: "Fresh Challenger",
    criteria: { minRounds: 1 },
  },
  {
    code: "perfect_round",
    name: "Clean Sweep",
    description: "Scored 100% accuracy in a completed round with zero skips.",
    icon: "Crown",
    funLabel: "Unreasonably Observant",
    criteria: { roundAccuracy: 100, skips: 0 },
  },
  {
    code: "no_hesitation",
    name: "No Hesitation",
    description: "Answered every question in a round without skipping.",
    icon: "Flame",
    funLabel: "Locked In",
    criteria: { skips: 0 },
  },
  {
    code: "human_whisperer",
    name: "Human Whisperer",
    description: "Reached 85%+ lifetime accuracy spotting human-created content (min 10 human items).",
    icon: "Heart",
    funLabel: "Human Whisperer",
    criteria: { humanAccuracyMin: 85, humanTotalMin: 10 },
  },
  {
    code: "machine_hunter",
    name: "Machine Hunter",
    description: "Reached 85%+ lifetime accuracy spotting AI-generated content (min 10 AI items).",
    icon: "Radar",
    funLabel: "Machine Hunter",
    criteria: { aiAccuracyMin: 85, aiTotalMin: 10 },
  },
  {
    code: "comeback_kid",
    name: "Comeback Kid",
    description: "Gained at least +12 AIQ points in a single challenge round.",
    icon: "TrendingUp",
    funLabel: "Built Different",
    criteria: { roundDeltaMin: 12 },
  },
  {
    code: "pattern_hunter",
    name: "Certified Pattern Hunter",
    description: "Reached an AIQ rating of 135 or higher.",
    icon: "Eye",
    funLabel: "Certified Pattern Hunter",
    criteria: { minRating: 135 },
  },
  {
    code: "the_oracle",
    name: "The Oracle",
    description: "Reached the apex AIQ tier (180+).",
    icon: "Sparkles",
    funLabel: "The Oracle",
    criteria: { minRating: 180 },
  },
  {
    code: "the_chad",
    name: "Top Chad",
    description: "Reached 165+ AIQ while completing rounds in both Visual and Text modes.",
    icon: "Trophy",
    funLabel: "Top Chad",
    criteria: { minRating: 165, visualRoundsMin: 1, textRoundsMin: 1 },
  },
];

export interface AchievementEvaluationContext {
  rating: number;
  totalRounds: number;
  visualRounds: number;
  textRounds: number;
  humanTotal: number;
  humanCorrect: number;
  aiTotal: number;
  aiCorrect: number;
  roundAccuracy: number;
  roundSkips: number;
  roundAnswered: number;
  roundTotalQuestions: number;
  roundRatingDelta: number;
  alreadyEarnedCodes: string[];
}

export function evaluateUnlockedAchievements(
  ctx: AchievementEvaluationContext
): AchievementCatalogItem[] {
  const earnedSet = new Set(ctx.alreadyEarnedCodes);
  const newlyUnlocked: AchievementCatalogItem[] = [];

  const humanAcc = ctx.humanTotal > 0 ? (ctx.humanCorrect / ctx.humanTotal) * 100 : 0;
  const aiAcc = ctx.aiTotal > 0 ? (ctx.aiCorrect / ctx.aiTotal) * 100 : 0;

  for (const item of ACHIEVEMENT_CATALOG) {
    if (earnedSet.has(item.code)) continue;

    let unlocked = false;
    switch (item.code) {
      case "first_blood":
        unlocked = ctx.totalRounds >= 1;
        break;
      case "perfect_round":
        unlocked =
          ctx.roundSkips === 0 &&
          ctx.roundAnswered === ctx.roundTotalQuestions &&
          ctx.roundAccuracy === 100;
        break;
      case "no_hesitation":
        unlocked = ctx.roundSkips === 0 && ctx.roundAnswered === ctx.roundTotalQuestions;
        break;
      case "human_whisperer":
        unlocked = ctx.humanTotal >= 10 && humanAcc >= 85;
        break;
      case "machine_hunter":
        unlocked = ctx.aiTotal >= 10 && aiAcc >= 85;
        break;
      case "comeback_kid":
        unlocked = ctx.roundRatingDelta >= 12;
        break;
      case "pattern_hunter":
        unlocked = ctx.rating >= 135;
        break;
      case "the_oracle":
        unlocked = ctx.rating >= 180;
        break;
      case "the_chad":
        unlocked = ctx.rating >= 165 && ctx.visualRounds >= 1 && ctx.textRounds >= 1;
        break;
    }

    if (unlocked) {
      newlyUnlocked.push(item);
    }
  }

  return newlyUnlocked;
}

export function pickPrimaryFunLabel(params: {
  rating: number;
  roundAccuracy: number;
  humanRoundAcc: number;
  aiRoundAcc: number;
  unlockedCodes: string[];
}): string {
  const { rating, roundAccuracy, humanRoundAcc, aiRoundAcc, unlockedCodes } = params;
  if (rating >= 180 || unlockedCodes.includes("the_oracle")) return "The Oracle";
  if (unlockedCodes.includes("the_chad") || rating >= 165) return "Top Chad";
  if (roundAccuracy === 100) return "Unreasonably Observant";
  if (aiRoundAcc >= 85 && aiRoundAcc >= humanRoundAcc) return "Machine Hunter";
  if (humanRoundAcc >= 85 && humanRoundAcc > aiRoundAcc) return "Human Whisperer";
  if (rating >= 135) return "Certified Pattern Hunter";
  if (rating >= 115) return "Built Different";
  if (rating >= 90) return "Curious Skeptic";
  return "Certified NPC";
}
