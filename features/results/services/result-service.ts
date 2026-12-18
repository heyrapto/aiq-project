import { connectToDatabase } from "@/lib/db";
import {
  AchievementModel,
  GameSessionModel,
  PlayerAchievementModel,
  PlayerModel,
  ShareResultModel,
} from "@/lib/db/models";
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
  await connectToDatabase();
  const normalized = codeOrSessionId.trim();
  const row = await ShareResultModel.findOne({
    $or: [
      { shareCode: normalized.toUpperCase() },
      { sessionId: normalized },
    ],
  })
    .lean()
    .exec();

  if (!row) return null;

  const rankDef = getRankForRating(row.rating);
  const isReliable =
    row.percentile !== null && row.cohortSize >= PERCENTILE_MIN_COHORT_SIZE;
  const fallbackStanding = computePercentileFromCohort(row.rating, []);
  const effectivePercentile = row.percentile ?? fallbackStanding.percentile;
  const topPercent =
    effectivePercentile !== null
      ? Math.max(1, 100 - effectivePercentile)
      : fallbackStanding.topPercent;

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
  await connectToDatabase();
  const player = await PlayerModel.findOne({ id: playerId }).lean().exec();

  if (!player) return null;

  const [earnedRows, recentRounds] = await Promise.all([
    PlayerAchievementModel.find({ playerId: player.id })
      .sort({ earnedAt: -1 })
      .lean()
      .exec(),
    GameSessionModel.find({ playerId: player.id, status: "completed" })
      .select({
        _id: 0,
        id: 1,
        mode: 1,
        finalRating: 1,
        initialRating: 1,
        roundAccuracy: 1,
        xpEarned: 1,
        shareCode: 1,
        completedAt: 1,
      })
      .sort({ completedAt: -1 })
      .limit(8)
      .lean()
      .exec(),
  ]);
  const achievementIds = earnedRows.map((earned) => earned.achievementId);
  const achievementRows = await AchievementModel.find({
    id: { $in: achievementIds },
  })
    .lean()
    .exec();
  const achievementsById = new Map(
    achievementRows.map((achievement) => [achievement.id, achievement])
  );
  const earned = earnedRows.map((row) => {
    const achievement = achievementsById.get(row.achievementId);
    if (!achievement) {
      throw new Error(
        `Achievement ${row.achievementId} is missing for player ${player.id}`
      );
    }

    return {
      code: achievement.code,
      name: achievement.name,
      description: achievement.description,
      icon: achievement.icon,
      earnedAt: row.earnedAt,
    };
  });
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
    achievements: earned.map((achievement) => ({
      ...achievement,
      earnedAt: achievement.earnedAt.toISOString(),
    })),
    recentRounds: recentRounds.map((round) => ({
      ...round,
      completedAt: round.completedAt?.toISOString() ?? null,
    })),
  };
}
