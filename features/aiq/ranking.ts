export type ScoreTier = "apex" | "high" | "good" | "mid" | "low";

export interface RankDefinition {
  minRating: number;
  maxRating: number;
  title: string;
  tagline: string;
  tier: ScoreTier;
  cardTheme: "mint" | "obsidian" | "cobalt";
}

export const AIQ_RANKS: RankDefinition[] = [
  {
    minRating: 180,
    maxRating: 200,
    title: "Certified Chad",
    tagline: "AI has no chance. Your eye is sharp.",
    tier: "apex",
    cardTheme: "obsidian",
  },
  {
    minRating: 165,
    maxRating: 179,
    title: "Built Different",
    tagline: "You spot AI-made content fast.",
    tier: "high",
    cardTheme: "cobalt",
  },
  {
    minRating: 150,
    maxRating: 164,
    title: "Locked In",
    tagline: "Zero hesitation. AI isn't fooling you.",
    tier: "high",
    cardTheme: "cobalt",
  },
  {
    minRating: 135,
    maxRating: 149,
    title: "Main Character",
    tagline: "Great instincts. You catch the little details.",
    tier: "good",
    cardTheme: "mint",
  },
  {
    minRating: 120,
    maxRating: 134,
    title: "Valid",
    tagline: "You spot more than most players.",
    tier: "good",
    cardTheme: "mint",
  },
  {
    minRating: 105,
    maxRating: 119,
    title: "Lowkey Cooking",
    tagline: "Almost there—just a few AI fakes got past you.",
    tier: "mid",
    cardTheme: "mint",
  },
  {
    minRating: 90,
    maxRating: 104,
    title: "50/50 Vibes",
    tagline: "A true coin flip. Want another round?",
    tier: "mid",
    cardTheme: "mint",
  },
  {
    minRating: 50,
    maxRating: 89,
    title: "Fooled by AI",
    tagline: "AI got you this round. Ready for another?",
    tier: "low",
    cardTheme: "obsidian",
  },
];

export function getRankForRating(rating: number): RankDefinition {
  const clamped = Math.max(50, Math.min(200, Math.round(rating)));
  for (const rank of AIQ_RANKS) {
    if (clamped >= rank.minRating && clamped <= rank.maxRating) {
      return rank;
    }
  }
  return AIQ_RANKS[AIQ_RANKS.length - 1];
}

export function getScoreTierStyles(rating: number): {
  tier: ScoreTier;
  lightText: string;
  darkText: string;
  badgeBg: string;
  badgeText: string;
} {
  if (rating >= 180) {
    return {
      tier: "apex",
      lightText: "text-[#B45309]",
      darkText: "text-[#FACC15]",
      badgeBg: "bg-[#FDE047]",
      badgeText: "text-[#053D2E]",
    };
  }
  if (rating >= 150) {
    return {
      tier: "high",
      lightText: "text-[#047857]",
      darkText: "text-[#72F2A1]",
      badgeBg: "bg-[#72F2A1]",
      badgeText: "text-[#053D2E]",
    };
  }
  if (rating >= 120) {
    return {
      tier: "good",
      lightText: "text-[#1D4ED8]",
      darkText: "text-[#9EEBFF]",
      badgeBg: "bg-[#9EEBFF]",
      badgeText: "text-[#053D2E]",
    };
  }
  if (rating >= 95) {
    return {
      tier: "mid",
      lightText: "text-[#6D28D9]",
      darkText: "text-[#E5B8FF]",
      badgeBg: "bg-[#E5B8FF]",
      badgeText: "text-[#053D2E]",
    };
  }
  return {
    tier: "low",
    lightText: "text-[#BE123C]",
    darkText: "text-[#FF657A]",
    badgeBg: "bg-[#FFC9DB]",
    badgeText: "text-[#053D2E]",
  };
}

export function getResultStatement(params: {
  rating: number;
  accuracy: number;
  mode: "visual" | "text" | "mixed";
}): string {
  const { rating, accuracy, mode } = params;
  if (rating >= 175 || accuracy >= 93) {
    return "Apparently, I can tell what's real.";
  }
  if (rating >= 150) {
    return "AI isn't fooling me.";
  }
  if (rating >= 130) {
    return mode === "visual"
      ? "Still trusting my own eyes."
      : "AI leaves clues. I caught most of them.";
  }
  if (rating >= 105) {
    return "Human intuition still has a chance.";
  }
  if (rating >= 90) {
    return "I thought I was better at spotting AI.";
  }
  return `AI might be smarter than me. I scored ${rating}.`;
}
