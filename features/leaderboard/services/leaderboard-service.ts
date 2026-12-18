import { connectToDatabase } from "@/lib/db";
import { PlayerModel } from "@/lib/db/models";
import { getRankForRating } from "@/features/aiq/ranking";
import { E2E_TEST_ALIAS_PREFIX } from "@/lib/auth/player";

export type LeaderboardTab = "top" | "visual" | "text" | "improved";
export const LEADERBOARD_PAGE_SIZE = 15;

export interface LeaderboardEntryDTO {
  position: number;
  alias: string;
  rating: number;
  visualRating: number;
  textRating: number;
  bestRating: number;
  rank: string;
  totalRounds: number;
  accuracy: number;
  improvementDelta: number;
}

export async function getLeaderboardEntries(params: {
  tab: LeaderboardTab;
  page: number;
}) {
  const { tab, page } = params;
  const offset = (page - 1) * LEADERBOARD_PAGE_SIZE;
  await connectToDatabase();

  // Require at least 1 completed round so unplayed visitors never clutter rankings
  const completedRoundFilter =
    tab === "visual"
      ? { visualRounds: { $gte: 1 } }
      : tab === "text"
      ? { textRounds: { $gte: 1 } }
      : { totalRounds: { $gte: 1 } };
  const eligibleFilter = {
    displayAlias: { $not: new RegExp(`^${E2E_TEST_ALIAS_PREFIX}`) },
    ...completedRoundFilter,
  };

  const totalCount = await PlayerModel.countDocuments(eligibleFilter).exec();

  const orderExpr: Record<string, 1 | -1> =
    tab === "visual"
      ? { visualRating: -1 as const, visualCorrect: -1 as const }
      : tab === "text"
      ? { textRating: -1 as const, textCorrect: -1 as const }
      : tab === "improved"
      ? { rating: -1 as const, totalRounds: -1 as const }
      : { rating: -1 as const, totalCorrect: -1 as const };

  const rows = await PlayerModel.find(eligibleFilter)
    .select({
      displayAlias: 1,
      rating: 1,
      visualRating: 1,
      textRating: 1,
      bestRating: 1,
      totalRounds: 1,
      totalQuestions: 1,
      totalCorrect: 1,
    })
    .sort(orderExpr)
    .limit(LEADERBOARD_PAGE_SIZE)
    .skip(offset)
    .lean()
    .exec();

  const entries: LeaderboardEntryDTO[] = rows.map((r, idx) => ({
    position: offset + idx + 1,
    alias: r.displayAlias,
    rating: r.rating,
    visualRating: r.visualRating,
    textRating: r.textRating,
    bestRating: r.bestRating,
    rank: getRankForRating(
      tab === "visual"
        ? r.visualRating
        : tab === "text"
        ? r.textRating
        : r.rating
    ).title,
    totalRounds: r.totalRounds,
    accuracy:
      r.totalQuestions > 0
        ? Math.round((r.totalCorrect / r.totalQuestions) * 100)
        : 0,
    improvementDelta: r.rating - 100,
  }));

  return {
    tab,
    page,
    pageSize: LEADERBOARD_PAGE_SIZE,
    totalCount,
    totalPages: Math.max(1, Math.ceil(totalCount / LEADERBOARD_PAGE_SIZE)),
    entries,
  };
}
