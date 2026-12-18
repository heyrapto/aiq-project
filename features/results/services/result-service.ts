import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  achievements,
  gameSessions,
  playerAchievements,
  players,
  shareResults,
} from "@/drizzle/schema";
import { getRankForRating } from "@/features/aiq/ranking";
import {
  computePercentileFromCohort,
  PERCENTILE_MIN_COHORT_SIZE,
} from "@/features/aiq/percentile";

export interface PublicShareResultDTO {
  shareCode: string;
  sessionId: string;
  playerAlias: string;
  mode: "visual" | "text" | "mixed";
  rating: number;
  previousRating: number;
  accuracy: number;
  visualAccuracy: number;
  textAccuracy: number;
  correctCount: number;
  answeredCount: number;
  totalQuestions: number;
  rank: string;
  rankTagline: string;
  cardTheme: "mint" | "obsidian" | "cobalt";
  percentile: number | null;
  topPercent: number | null;
  cohortSize: number;
  percentileLabel: string;
  achievementLabel: string;
  statement: string;
  createdAt: string;
}

export async function getShareResultByCode(
  codeOrSessionId: string
): Promise<PublicShareResultDTO | null> {
  const normalized = codeOrSessionId.trim();
  const [row] = await db
    .select()
    .from(shareResults)
    .where(
      sql`${shareResults.shareCode} = ${normalized.toUpperCase()} OR ${shareResults.sessionId} = ${normalized}`
    )
    .limit(1);

  if (!row) return null;

  const rankDef = getRankForRating(row.rating);
  const isReliable =
    row.percentile !== null && row.cohortSize >= PERCENTILE_MIN_COHORT_SIZE;
  const fallbackStanding = computePercentileFromCohort(row.rating, []);
  const effectivePercentile = row.percentile ?? fallbackStanding.percentile;
  const topPercent =
    effectivePercentile !== null ? Math.max(1, 100 - effectivePercentile) : fallbackStanding.topPercent;

  const percentileLabel = isReliable
    ? `Top ${topPercent}% of ${row.cohortSize} players`
    : `Top ${topPercent}%`;

  return {
    shareCode: row.shareCode,
    sessionId: row.sessionId,
    playerAlias: row.playerAlias,
    mode: row.mode,
    rating: row.rating,
    previousRating: row.previousRating,
    accuracy: row.accuracy,
    visualAccuracy: row.visualAccuracy,
    textAccuracy: row.textAccuracy,
    correctCount: row.correctCount,
    answeredCount: row.answeredCount,
    totalQuestions: row.totalQuestions,
    rank: row.rank,
    rankTagline: rankDef.tagline,
    cardTheme: rankDef.cardTheme,
    percentile: effectivePercentile,
    topPercent,
    cohortSize: row.cohortSize,
    percentileLabel,
    achievementLabel: row.achievementLabel,
    statement: row.statement,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function getPlayerStatsSummary(playerId: string) {
  const [player] = await db
    .select()
    .from(players)
    .where(eq(players.id, playerId))
    .limit(1);

  if (!player) return null;

  const earned = await db
    .select({
      code: achievements.code,
      name: achievements.name,
      description: achievements.description,
      icon: achievements.icon,
      earnedAt: playerAchievements.earnedAt,
    })
    .from(playerAchievements)
    .innerJoin(achievements, eq(playerAchievements.achievementId, achievements.id))
    .where(eq(playerAchievements.playerId, player.id))
    .orderBy(desc(playerAchievements.earnedAt));

  const recentRounds = await db
    .select({
      id: gameSessions.id,
      mode: gameSessions.mode,
      finalRating: gameSessions.finalRating,
      initialRating: gameSessions.initialRating,
      roundAccuracy: gameSessions.roundAccuracy,
      xpEarned: gameSessions.xpEarned,
      shareCode: gameSessions.shareCode,
      completedAt: gameSessions.completedAt,
    })
    .from(gameSessions)
    .where(
      sql`${gameSessions.playerId} = ${player.id} AND ${gameSessions.status} = 'completed'`
    )
    .orderBy(desc(gameSessions.completedAt))
    .limit(8);

  const rank = getRankForRating(player.rating);

  return {
    alias: player.displayAlias,
    rating: player.rating,
    visualRating: player.visualRating,
    textRating: player.textRating,
    bestRating: player.bestRating,
    xp: player.xp,
    rank: rank.title,
    rankTagline: rank.tagline,
    totalRounds: player.totalRounds,
    visualRounds: player.visualRounds,
    textRounds: player.textRounds,
    overallAccuracy:
      player.totalQuestions > 0
        ? Math.round((player.totalCorrect / player.totalQuestions) * 100)
        : 0,
    visualAccuracy:
      player.visualQuestions > 0
        ? Math.round((player.visualCorrect / player.visualQuestions) * 100)
        : 0,
    textAccuracy:
      player.textQuestions > 0
        ? Math.round((player.textCorrect / player.textQuestions) * 100)
        : 0,
    currentStreak: player.currentStreak,
    bestStreak: player.bestStreak,
    achievements: earned.map((e) => ({
      ...e,
      earnedAt: e.earnedAt.toISOString(),
    })),
    recentRounds: recentRounds.map((r) => ({
      ...r,
      completedAt: r.completedAt?.toISOString() ?? null,
    })),
  };
}
