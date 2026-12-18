export interface RankDefinition {
  minRating: number;
  maxRating: number;
  title: string;
  tagline: string;
  tier: "apex" | "sharp" | "steady" | "rookie";
  cardTheme: "mint" | "obsidian" | "cobalt";
}

export const AIQ_RANKS: RankDefinition[] = [
  {
    minRating: 180,
    maxRating: 200,
    title: "The Oracle",
    tagline: "Synthetic illusions practically glow in the dark for you.",
    tier: "apex",
    cardTheme: "obsidian",
  },
  {
    minRating: 165,
    maxRating: 179,
    title: "AI Whisperer",
    tagline: "You catch micro-tells before anyone else finishes blinking.",
    tier: "apex",
    cardTheme: "cobalt",
  },
  {
    minRating: 150,
    maxRating: 164,
    title: "Synthetic Slayer",
    tagline: "Models try to blend in. You clock them every single time.",
    tier: "sharp",
    cardTheme: "cobalt",
  },
  {
    minRating: 135,
    maxRating: 149,
    title: "Pattern Hunter",
    tagline: "Strong instincts. You spot uncanny symmetry and sterile prose.",
    tier: "sharp",
    cardTheme: "mint",
  },
  {
    minRating: 120,
    maxRating: 134,
    title: "Sharp Eye",
    tagline: "Above the noise. Only the sneakiest generations slip past.",
    tier: "sharp",
    cardTheme: "mint",
  },
  {
    minRating: 105,
    maxRating: 119,
    title: "Getting Warmer",
    tagline: "Solid gut check—keep sharpening your tell radar.",
    tier: "steady",
    cardTheme: "mint",
  },
  {
    minRating: 90,
    maxRating: 104,
    title: "The Optimist",
    tagline: "You give bots the benefit of the doubt. Charming, risky.",
    tier: "steady",
    cardTheme: "mint",
  },
  {
    minRating: 50,
    maxRating: 89,
    title: "Certified NPC",
    tagline: "The machines send their regards. Ready for a rematch?",
    tier: "rookie",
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

export function getResultStatement(params: {
  rating: number;
  accuracy: number;
  mode: "visual" | "text";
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
      ? "The machines haven't conquered my eyes yet."
      : "Certified synthetic-prose spotter.";
  }
  if (rating >= 105) {
    return "Human intuition still has a fighting chance.";
  }
  if (rating >= 90) {
    return "I thought I was better at spotting AI.";
  }
  return `I might be the problem. I scored ${rating}.`;
}
