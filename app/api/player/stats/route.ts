import { NextResponse } from "next/server";
import { getPlayerFromCookies } from "@/lib/auth/player";
import { getPlayerStatsSummary } from "@/features/results/services/result-service";
import { AIQ_CONFIG } from "@/features/aiq/scoring";

export async function GET() {
  const player = await getPlayerFromCookies();
  if (!player) {
    return NextResponse.json({
      initialized: false,
      alias: "New Challenger",
      rating: AIQ_CONFIG.startingRating,
      visualRating: AIQ_CONFIG.startingRating,
      textRating: AIQ_CONFIG.startingRating,
      bestRating: AIQ_CONFIG.startingRating,
      xp: 0,
      rank: "The Optimist",
      rankTagline: "Play your first round to establish your AIQ.",
      totalRounds: 0,
      visualRounds: 0,
      textRounds: 0,
      overallAccuracy: 0,
      visualAccuracy: 0,
      textAccuracy: 0,
      currentStreak: 0,
      bestStreak: 0,
      achievements: [],
      recentRounds: [],
    });
  }

  const summary = await getPlayerStatsSummary(player.id);
  if (!summary) {
    return NextResponse.json({ initialized: false }, { status: 404 });
  }

  return NextResponse.json({
    initialized: true,
    ...summary,
  });
}
