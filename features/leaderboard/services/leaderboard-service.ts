import { and, desc, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { players } from "@/drizzle/schema";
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
  const e2eAliasPattern = `${E2E_TEST_ALIAS_PREFIX}%`;

  // Require at least 1 completed round so unplayed visitors never clutter rankings
  const completedRoundWhere =
    tab === "visual"
      ? sql`${players.visualRounds} >= 1`
      : tab === "text"
      ? sql`${players.textRounds} >= 1`
      : sql`${players.totalRounds} >= 1`;
  const eligibleWhere = and(
    sql`${players.displayAlias} NOT LIKE ${e2eAliasPattern}`,
    completedRoundWhere
  );

  const [{ totalCount }] = await db
    .select({ totalCount: sql<number>`count(*)::int` })
    .from(players)
    .where(eligibleWhere);

  const orderExpr =
    tab === "visual"
      ? [desc(players.visualRating), desc(players.visualCorrect)]
      : tab === "text"
      ? [desc(players.textRating), desc(players.textCorrect)]
      : tab === "improved"
      ? [desc(sql`(${players.rating} - 100)`), desc(players.totalRounds)]
      : [desc(players.rating), desc(players.totalCorrect)];

  const rows = await db
    .select({
      displayAlias: players.displayAlias,
      rating: players.rating,
      visualRating: players.visualRating,
      textRating: players.textRating,
      bestRating: players.bestRating,
      totalRounds: players.totalRounds,
      totalQuestions: players.totalQuestions,
      totalCorrect: players.totalCorrect,
    })
    .from(players)
    .where(eligibleWhere)
    .orderBy(...orderExpr)
    .limit(LEADERBOARD_PAGE_SIZE)
    .offset(offset);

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
    totalCount: totalCount ?? 0,
    totalPages: Math.max(1, Math.ceil((totalCount ?? 0) / LEADERBOARD_PAGE_SIZE)),
    entries,
  };
}
