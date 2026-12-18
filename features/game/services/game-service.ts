import crypto from "node:crypto";
import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  achievements,
  gameSessionQuestions,
  gameSessions,
  playerAchievements,
  players,
  questions,
  shareResults,
  type QuestionRow,
} from "@/drizzle/schema";
import {
  AIQ_CONFIG,
  calculateAnswerXp,
  clampRating,
  simulateRoundRating,
} from "@/features/aiq/scoring";
import { getRankForRating, getResultStatement } from "@/features/aiq/ranking";
import { computePercentileFromCohort } from "@/features/aiq/percentile";
import {
  ACHIEVEMENT_CATALOG,
  evaluateUnlockedAchievements,
  pickPrimaryFunLabel,
} from "@/features/aiq/achievements";
import type { AnswerChoice, GameMode } from "@/lib/validation/schemas";

const SHARE_CODE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

function generateShareCode(length = 6): string {
  let code = "";
  for (let i = 0; i < length; i++) {
    code += SHARE_CODE_ALPHABET[crypto.randomInt(0, SHARE_CODE_ALPHABET.length)];
  }
  return code;
}

function secureShuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Resolves a clean clickable source URL and short display label for a question.
 * Never exposes raw URLs as visible link text.
 */
export function formatQuestionSource(q: {
  mode: "visual" | "text";
  source: string;
  provenance: string;
}): { sourceLabel: string; sourceUrl: string } {
  if (q.provenance.startsWith("http://") || q.provenance.startsWith("https://")) {
    return {
      sourceLabel: q.source,
      sourceUrl: q.provenance,
    };
  }

  // Map curated text benchmark sources to their verified public origin URLs
  if (q.provenance.includes("multi_domain") || q.source.includes("acmc/multi_domain")) {
    return {
      sourceLabel: q.source,
      sourceUrl: "https://huggingface.co/datasets/acmc/multi_domain_ai_human_text",
    };
  }

  return {
    sourceLabel: q.source,
    sourceUrl: "https://huggingface.co/datasets/dmitva/human_ai_generated_text",
  };
}

function pickFromPool(params: {
  pool: QuestionRow[];
  recentQuestionIds: Set<string>;
  playerRating: number;
  count: number;
  targetHumanCount?: number;
}): QuestionRow[] {
  const { pool, recentQuestionIds, playerRating, count, targetHumanCount } = params;

  const unseen = pool.filter((q) => !recentQuestionIds.has(q.id));
  const seen = pool.filter((q) => recentQuestionIds.has(q.id));

  const rankByFit = (items: QuestionRow[]) =>
    secureShuffle(items).sort((a, b) => {
      const diffA = Math.abs(a.difficulty - playerRating);
      const diffB = Math.abs(b.difficulty - playerRating);
      return diffA * 0.35 - diffB * 0.35;
    });

  const prioritized = [...rankByFit(unseen), ...rankByFit(seen)];

  const targetHuman = targetHumanCount ?? Math.ceil(count / 2);
  const targetAi = count - targetHuman;

  const humans = prioritized.filter((q) => q.correctAnswer === "human");
  const ais = prioritized.filter((q) => q.correctAnswer === "ai");

  const chosen: QuestionRow[] = [];
  const usedIds = new Set<string>();
  const categoryCounts = new Map<string, number>();

  const pick = (candidates: QuestionRow[], needed: number) => {
    for (const q of candidates) {
      if (chosen.length >= count || needed <= 0) break;
      if (usedIds.has(q.id)) continue;
      const catCount = categoryCounts.get(q.category) ?? 0;
      if (catCount >= 3) continue;
      chosen.push(q);
      usedIds.add(q.id);
      categoryCounts.set(q.category, catCount + 1);
      needed -= 1;
    }
    for (const q of candidates) {
      if (chosen.length >= count || needed <= 0) break;
      if (usedIds.has(q.id)) continue;
      chosen.push(q);
      usedIds.add(q.id);
      needed -= 1;
    }
  };

  pick(humans, targetHuman);
  pick(ais, targetAi);

  if (chosen.length < count) {
    pick(prioritized, count - chosen.length);
  }

  return secureShuffle(chosen);
}

export interface PublicQuestionDTO {
  id: string;
  position: number;
  mode: "visual" | "text";
  content: string;
  mediaUrl: string | null;
  category: string;
}

export interface AnsweredQuestionStateDTO extends PublicQuestionDTO {
  answered: boolean;
  skipped: boolean;
  selectedAnswer: AnswerChoice | null;
  correctAnswer?: AnswerChoice;
  isCorrect?: boolean | null;
  explanation?: string;
  source?: string;
  sourceUrl?: string;
  provenance?: string;
  xpAwarded?: number;
}

export async function startGameSession(params: {
  playerId: string;
  mode: GameMode;
  challengeCode?: string;
}) {
  const { playerId, mode, challengeCode } = params;

  return db.transaction(async (tx) => {
    const [player] = await tx
      .select()
      .from(players)
      .where(eq(players.id, playerId))
      .limit(1);

    if (!player) {
      throw new Error("Player not found");
    }

    const recentSessions = await tx
      .select({ id: gameSessions.id })
      .from(gameSessions)
      .where(eq(gameSessions.playerId, playerId))
      .orderBy(desc(gameSessions.startedAt))
      .limit(5);

    const recentQuestionIds = new Set<string>();
    if (recentSessions.length > 0) {
      const recentIds = recentSessions.map((s) => s.id);
      const recentRows = await tx
        .select({ questionId: gameSessionQuestions.questionId })
        .from(gameSessionQuestions)
        .where(inArray(gameSessionQuestions.sessionId, recentIds));
      for (const r of recentRows) {
        recentQuestionIds.add(r.questionId);
      }
    }

    let selected: QuestionRow[] = [];

    if (mode === "mixed") {
      const allPublished = await tx
        .select()
        .from(questions)
        .where(eq(questions.isPublished, true));

      const visualPool = allPublished.filter((q) => q.mode === "visual");
      const textPool = allPublished.filter((q) => q.mode === "text");

      // Randomly pick between 5 and 9 visual items, remainder text (total 15)
      const desiredVisuals = Math.min(
        visualPool.length,
        crypto.randomInt(5, 10)
      );
      const desiredTexts = AIQ_CONFIG.questionsPerRound - desiredVisuals;

      if (textPool.length < desiredTexts) {
        throw new Error("Insufficient published questions for mixed round.");
      }

      const visualHumanTarget = Math.floor(desiredVisuals / 2) + crypto.randomInt(0, 2);
      const textHumanTarget = Math.ceil(AIQ_CONFIG.questionsPerRound / 2) - visualHumanTarget;

      const pickedVisuals = pickFromPool({
        pool: visualPool,
        recentQuestionIds,
        playerRating: player.visualRating,
        count: desiredVisuals,
        targetHumanCount: Math.max(1, Math.min(desiredVisuals - 1, visualHumanTarget)),
      });

      const pickedTexts = pickFromPool({
        pool: textPool,
        recentQuestionIds,
        playerRating: player.textRating,
        count: desiredTexts,
        targetHumanCount: Math.max(1, Math.min(desiredTexts - 1, textHumanTarget)),
      });

      selected = secureShuffle([...pickedVisuals, ...pickedTexts]);
    } else {
      const pool = await tx
        .select()
        .from(questions)
        .where(and(eq(questions.mode, mode), eq(questions.isPublished, true)));

      if (pool.length < AIQ_CONFIG.questionsPerRound) {
        throw new Error(
          `Insufficient published questions for ${mode} mode (${pool.length}/${AIQ_CONFIG.questionsPerRound})`
        );
      }

      const modeRating = mode === "visual" ? player.visualRating : player.textRating;
      selected = pickFromPool({
        pool,
        recentQuestionIds,
        playerRating: modeRating,
        count: AIQ_CONFIG.questionsPerRound,
      });
    }

    const sessionId = crypto.randomUUID();
    await tx.insert(gameSessions).values({
      id: sessionId,
      playerId,
      mode,
      status: "active",
      referredByShareCode: challengeCode ?? null,
      initialRating: player.rating,
    });

    const sessionQuestionRows = selected.map((q, idx) => ({
      id: crypto.randomUUID(),
      sessionId,
      questionId: q.id,
      position: idx + 1,
      skipped: false,
    }));

    await tx.insert(gameSessionQuestions).values(sessionQuestionRows);

    const publicQuestions: PublicQuestionDTO[] = selected.map((q, idx) => ({
      id: q.id,
      position: idx + 1,
      mode: q.mode,
      content: q.content,
      mediaUrl: q.mediaUrl,
      category: q.category,
    }));

    return {
      sessionId,
      mode,
      totalQuestions: publicQuestions.length,
      questions: publicQuestions,
    };
  });
}

export async function getSessionForPlayer(params: {
  sessionId: string;
  playerId: string;
}) {
  const [session] = await db
    .select()
    .from(gameSessions)
    .where(eq(gameSessions.id, params.sessionId))
    .limit(1);

  if (!session || session.playerId !== params.playerId) {
    return null;
  }

  const rows = await db
    .select({
      sq: gameSessionQuestions,
      q: questions,
    })
    .from(gameSessionQuestions)
    .innerJoin(questions, eq(gameSessionQuestions.questionId, questions.id))
    .where(eq(gameSessionQuestions.sessionId, session.id))
    .orderBy(asc(gameSessionQuestions.position));

  const items: AnsweredQuestionStateDTO[] = rows.map(({ sq, q }) => {
    const isResolved = sq.answeredAt !== null;
    const base: AnsweredQuestionStateDTO = {
      id: q.id,
      position: sq.position,
      mode: q.mode,
      content: q.content,
      mediaUrl: q.mediaUrl,
      category: q.category,
      answered: isResolved,
      skipped: sq.skipped,
      selectedAnswer: sq.selectedAnswer,
    };

    if (isResolved) {
      const { sourceLabel, sourceUrl } = formatQuestionSource(q);
      base.correctAnswer = q.correctAnswer;
      base.isCorrect = sq.isCorrect;
      base.explanation = q.explanation;
      base.source = sourceLabel;
      base.sourceUrl = sourceUrl;
      base.provenance = q.provenance;
      base.xpAwarded = sq.xpAwarded;
    }

    return base;
  });

  return {
    sessionId: session.id,
    mode: session.mode,
    status: session.status,
    shareCode: session.shareCode,
    totalQuestions: items.length,
    questions: items,
  };
}

export async function submitQuestionAnswer(params: {
  sessionId: string;
  playerId: string;
  questionId: string;
  answer?: AnswerChoice;
  skip?: boolean;
  responseTimeMs?: number;
}) {
  const { sessionId, playerId, questionId, answer, skip = false, responseTimeMs } =
    params;

  return db.transaction(async (tx) => {
    const [session] = await tx
      .select()
      .from(gameSessions)
      .where(eq(gameSessions.id, sessionId))
      .limit(1);

    if (!session) {
      return { status: "not_found" as const };
    }
    if (session.playerId !== playerId) {
      return { status: "forbidden" as const };
    }
    if (session.status !== "active") {
      return { status: "session_closed" as const };
    }

    const [row] = await tx
      .select({
        sq: gameSessionQuestions,
        q: questions,
      })
      .from(gameSessionQuestions)
      .innerJoin(questions, eq(gameSessionQuestions.questionId, questions.id))
      .where(
        and(
          eq(gameSessionQuestions.sessionId, sessionId),
          eq(gameSessionQuestions.questionId, questionId)
        )
      )
      .limit(1);

    if (!row) {
      return { status: "question_not_in_session" as const };
    }

    if (row.sq.answeredAt !== null) {
      return { status: "already_answered" as const };
    }

    const isSkipped = Boolean(skip);
    const isCorrect = isSkipped ? null : answer === row.q.correctAnswer;
    const pointsEarned = calculateAnswerXp({
      isCorrect: Boolean(isCorrect),
      questionDifficulty: row.q.difficulty,
      skipped: isSkipped,
    });

    const [updated] = await tx
      .update(gameSessionQuestions)
      .set({
        selectedAnswer: isSkipped ? null : answer ?? null,
        isCorrect,
        skipped: isSkipped,
        xpAwarded: pointsEarned,
        responseTimeMs: responseTimeMs ?? null,
        answeredAt: new Date(),
      })
      .where(
        and(
          eq(gameSessionQuestions.id, row.sq.id),
          sql`${gameSessionQuestions.answeredAt} IS NULL`
        )
      )
      .returning();

    if (!updated) {
      return { status: "already_answered" as const };
    }

    const { sourceLabel, sourceUrl } = formatQuestionSource(row.q);

    return {
      status: "ok" as const,
      data: {
        correct: Boolean(isCorrect),
        skipped: isSkipped,
        correctAnswer: row.q.correctAnswer,
        explanation: row.q.explanation,
        source: sourceLabel,
        sourceUrl,
        provenance: row.q.provenance,
        pointsEarned,
      },
    };
  });
}

async function ensureAchievementCatalogSeeded(
  tx: Parameters<Parameters<typeof db.transaction>[0]>[0]
) {
  for (const item of ACHIEVEMENT_CATALOG) {
    await tx
      .insert(achievements)
      .values({
        id: item.code,
        code: item.code,
        name: item.name,
        description: item.description,
        icon: item.icon,
        criteria: item.criteria,
      })
      .onConflictDoNothing({ target: achievements.code });
  }
}

export async function completeGameSession(params: {
  sessionId: string;
  playerId: string;
}) {
  const { sessionId, playerId } = params;

  return db.transaction(async (tx) => {
    const [session] = await tx
      .select()
      .from(gameSessions)
      .where(eq(gameSessions.id, sessionId))
      .limit(1);

    if (!session) {
      return { status: "not_found" as const };
    }
    if (session.playerId !== playerId) {
      return { status: "forbidden" as const };
    }

    if (session.status === "completed" && session.shareCode) {
      const [existingShare] = await tx
        .select()
        .from(shareResults)
        .where(eq(shareResults.sessionId, session.id))
        .limit(1);

      if (existingShare) {
        return {
          status: "ok" as const,
          alreadyCompleted: true,
          data: {
            shareCode: existingShare.shareCode,
            sessionId: existingShare.sessionId,
            playerAlias: existingShare.playerAlias,
            mode: existingShare.mode,
            rating: existingShare.rating,
            previousRating: existingShare.previousRating,
            accuracy: existingShare.accuracy,
            visualAccuracy: existingShare.visualAccuracy,
            textAccuracy: existingShare.textAccuracy,
            correctCount: existingShare.correctCount,
            answeredCount: existingShare.answeredCount,
            totalQuestions: existingShare.totalQuestions,
            rank: existingShare.rank,
            rankTagline: getRankForRating(existingShare.rating).tagline,
            cardTheme: getRankForRating(existingShare.rating).cardTheme,
            percentile: existingShare.percentile,
            topPercent:
              existingShare.percentile !== null
                ? Math.max(1, 100 - existingShare.percentile)
                : computePercentileFromCohort(existingShare.rating, []).topPercent,
            cohortSize: existingShare.cohortSize,
            percentileLabel:
              existingShare.percentile !== null
                ? existingShare.cohortSize >= 20
                  ? `Top ${Math.max(1, 100 - existingShare.percentile)}% of ${existingShare.cohortSize} players`
                  : `Top ${Math.max(1, 100 - existingShare.percentile)}%`
                : `Top ${computePercentileFromCohort(existingShare.rating, []).topPercent}%`,
            achievementLabel: existingShare.achievementLabel,
            achievement: existingShare.achievementLabel,
            statement: existingShare.statement,
            xpEarned: session.xpEarned,
            createdAt: existingShare.createdAt.toISOString(),
            newlyUnlockedAchievements: [],
          },
        };
      }
    }

    const sessionRows = await tx
      .select({
        sq: gameSessionQuestions,
        q: questions,
      })
      .from(gameSessionQuestions)
      .innerJoin(questions, eq(gameSessionQuestions.questionId, questions.id))
      .where(eq(gameSessionQuestions.sessionId, session.id))
      .orderBy(asc(gameSessionQuestions.position));

    const unanswered = sessionRows.filter((r) => r.sq.answeredAt === null);
    if (unanswered.length > 0) {
      return {
        status: "incomplete" as const,
        remaining: unanswered.length,
      };
    }

    const shareCode = generateShareCode(6);
    const [lockedSession] = await tx
      .update(gameSessions)
      .set({
        status: "completed",
        completedAt: new Date(),
        shareCode,
      })
      .where(
        and(eq(gameSessions.id, session.id), eq(gameSessions.status, "active"))
      )
      .returning();

    if (!lockedSession) {
      return { status: "session_closed" as const };
    }

    const [player] = await tx
      .select()
      .from(players)
      .where(eq(players.id, playerId))
      .limit(1);

    if (!player) {
      throw new Error("Player missing during completion");
    }

    const sim = simulateRoundRating(
      player.rating,
      sessionRows.map(({ sq, q }) => ({
        difficulty: q.difficulty,
        isCorrect: sq.isCorrect,
        skipped: sq.skipped,
      }))
    );

    const visualRows = sessionRows.filter(({ q }) => q.mode === "visual");
    const textRows = sessionRows.filter(({ q }) => q.mode === "text");

    const visualSim = simulateRoundRating(
      player.visualRating,
      visualRows.map(({ sq, q }) => ({
        difficulty: q.difficulty,
        isCorrect: sq.isCorrect,
        skipped: sq.skipped,
      }))
    );

    const textSim = simulateRoundRating(
      player.textRating,
      textRows.map(({ sq, q }) => ({
        difficulty: q.difficulty,
        isCorrect: sq.isCorrect,
        skipped: sq.skipped,
      }))
    );

    let answerXpTotal = 0;
    let skipsCount = 0;
    let humanRoundTotal = 0;
    let humanRoundCorrect = 0;
    let aiRoundTotal = 0;
    let aiRoundCorrect = 0;

    for (let i = 0; i < sessionRows.length; i++) {
      const { sq, q } = sessionRows[i];
      const delta = sim.perQuestionDeltas[i] ?? 0;
      answerXpTotal += sq.xpAwarded;

      if (sq.skipped) {
        skipsCount += 1;
      } else {
        if (q.correctAnswer === "human") {
          humanRoundTotal += 1;
          if (sq.isCorrect) humanRoundCorrect += 1;
        } else {
          aiRoundTotal += 1;
          if (sq.isCorrect) aiRoundCorrect += 1;
        }
      }

      if (delta !== 0) {
        await tx
          .update(gameSessionQuestions)
          .set({ ratingDelta: delta })
          .where(eq(gameSessionQuestions.id, sq.id));
      }
    }

    const roundXpEarned = answerXpTotal + AIQ_CONFIG.roundCompletionBonusXp;
    const newRating = clampRating(sim.finalRating);
    const newVisualRating =
      visualRows.length > 0 ? clampRating(visualSim.finalRating) : player.visualRating;
    const newTextRating =
      textRows.length > 0 ? clampRating(textSim.finalRating) : player.textRating;

    const newTotalRounds = player.totalRounds + 1;
    const newVisualRounds =
      player.visualRounds + (visualRows.length > 0 ? 1 : 0);
    const newTextRounds = player.textRounds + (textRows.length > 0 ? 1 : 0);
    const newTotalQuestions = player.totalQuestions + sim.answeredCount;
    const newTotalCorrect = player.totalCorrect + sim.correctCount;
    const newVisualQuestions = player.visualQuestions + visualSim.answeredCount;
    const newVisualCorrect = player.visualCorrect + visualSim.correctCount;
    const newTextQuestions = player.textQuestions + textSim.answeredCount;
    const newTextCorrect = player.textCorrect + textSim.correctCount;

    const newHumanTotal = player.humanTotal + humanRoundTotal;
    const newHumanCorrect = player.humanCorrect + humanRoundCorrect;
    const newAiTotal = player.aiTotal + aiRoundTotal;
    const newAiCorrect = player.aiCorrect + aiRoundCorrect;

    const newCurrentStreak = sim.accuracy >= 60 ? player.currentStreak + 1 : 0;
    const newBestStreak = Math.max(player.bestStreak, newCurrentStreak);
    const newBestRating = Math.max(player.bestRating, newRating);

    await tx
      .update(players)
      .set({
        rating: newRating,
        visualRating: newVisualRating,
        textRating: newTextRating,
        bestRating: newBestRating,
        xp: player.xp + roundXpEarned,
        totalRounds: newTotalRounds,
        visualRounds: newVisualRounds,
        textRounds: newTextRounds,
        totalQuestions: newTotalQuestions,
        totalCorrect: newTotalCorrect,
        visualQuestions: newVisualQuestions,
        visualCorrect: newVisualCorrect,
        textQuestions: newTextQuestions,
        textCorrect: newTextCorrect,
        humanTotal: newHumanTotal,
        humanCorrect: newHumanCorrect,
        aiTotal: newAiTotal,
        aiCorrect: newAiCorrect,
        currentStreak: newCurrentStreak,
        bestStreak: newBestStreak,
        updatedAt: new Date(),
      })
      .where(eq(players.id, player.id));

    await tx
      .update(gameSessions)
      .set({
        finalRating: newRating,
        roundAccuracy: sim.accuracy,
        xpEarned: roundXpEarned,
      })
      .where(eq(gameSessions.id, session.id));

    const eligibleRows = await tx
      .select({ rating: players.rating })
      .from(players)
      .where(sql`${players.totalRounds} >= 1`);

    const percentileResult = computePercentileFromCohort(
      newRating,
      eligibleRows.map((r) => r.rating)
    );

    await ensureAchievementCatalogSeeded(tx);
    const existingEarned = await tx
      .select({ achievementId: playerAchievements.achievementId })
      .from(playerAchievements)
      .where(eq(playerAchievements.playerId, player.id));

    const alreadyCodes = existingEarned.map((e) => e.achievementId);
    const newlyUnlocked = evaluateUnlockedAchievements({
      rating: newRating,
      totalRounds: newTotalRounds,
      visualRounds: newVisualRounds,
      textRounds: newTextRounds,
      humanTotal: newHumanTotal,
      humanCorrect: newHumanCorrect,
      aiTotal: newAiTotal,
      aiCorrect: newAiCorrect,
      roundAccuracy: sim.accuracy,
      roundSkips: skipsCount,
      roundAnswered: sim.answeredCount,
      roundTotalQuestions: sessionRows.length,
      roundRatingDelta: newRating - player.rating,
      alreadyEarnedCodes: alreadyCodes,
    });

    for (const ach of newlyUnlocked) {
      await tx
        .insert(playerAchievements)
        .values({
          id: crypto.randomUUID(),
          playerId: player.id,
          achievementId: ach.code,
        })
        .onConflictDoNothing();
    }

    const allEarnedCodes = [...alreadyCodes, ...newlyUnlocked.map((a) => a.code)];
    const humanRoundAcc =
      humanRoundTotal > 0 ? Math.round((humanRoundCorrect / humanRoundTotal) * 100) : 0;
    const aiRoundAcc =
      aiRoundTotal > 0 ? Math.round((aiRoundCorrect / aiRoundTotal) * 100) : 0;

    const rankDef = getRankForRating(newRating);
    const funLabel = pickPrimaryFunLabel({
      rating: newRating,
      roundAccuracy: sim.accuracy,
      humanRoundAcc,
      aiRoundAcc,
      unlockedCodes: allEarnedCodes,
    });
    const statement = getResultStatement({
      rating: newRating,
      accuracy: sim.accuracy,
      mode: session.mode,
    });

    const roundVisualAccuracy =
      visualSim.answeredCount > 0
        ? visualSim.accuracy
        : newVisualQuestions > 0
        ? Math.round((newVisualCorrect / newVisualQuestions) * 100)
        : 0;
    const roundTextAccuracy =
      textSim.answeredCount > 0
        ? textSim.accuracy
        : newTextQuestions > 0
        ? Math.round((newTextCorrect / newTextQuestions) * 100)
        : 0;

    const now = new Date();
    await tx.insert(shareResults).values({
      id: crypto.randomUUID(),
      shareCode,
      sessionId: session.id,
      playerId: player.id,
      playerAlias: player.displayAlias,
      mode: session.mode,
      rating: newRating,
      previousRating: player.rating,
      accuracy: sim.accuracy,
      visualAccuracy: roundVisualAccuracy,
      textAccuracy: roundTextAccuracy,
      correctCount: sim.correctCount,
      answeredCount: sim.answeredCount,
      totalQuestions: sessionRows.length,
      rank: rankDef.title,
      percentile: percentileResult.percentile,
      cohortSize: percentileResult.cohortSize,
      achievementLabel: funLabel,
      statement,
      createdAt: now,
    });

    return {
      status: "ok" as const,
      alreadyCompleted: false,
      data: {
        shareCode,
        sessionId: session.id,
        playerAlias: player.displayAlias,
        mode: session.mode,
        rating: newRating,
        previousRating: player.rating,
        accuracy: sim.accuracy,
        visualAccuracy: roundVisualAccuracy,
        textAccuracy: roundTextAccuracy,
        correctCount: sim.correctCount,
        answeredCount: sim.answeredCount,
        totalQuestions: sessionRows.length,
        rank: rankDef.title,
        rankTagline: rankDef.tagline,
        cardTheme: rankDef.cardTheme,
        percentile: percentileResult.percentile,
        topPercent: percentileResult.topPercent,
        cohortSize: percentileResult.cohortSize,
        percentileLabel: percentileResult.label,
        achievementLabel: funLabel,
        achievement: funLabel,
        statement,
        xpEarned: roundXpEarned,
        createdAt: now.toISOString(),
        newlyUnlockedAchievements: newlyUnlocked.map((a) => ({
          code: a.code,
          name: a.name,
          description: a.description,
          icon: a.icon,
        })),
      },
    };
  });
}

export async function getPlatformAggregateStats() {
  const [agg] = await db
    .select({
      totalCompletedRounds: sql<number>`count(*)::int`,
      avgAccuracy: sql<number>`coalesce(round(avg(${gameSessions.roundAccuracy})), 0)::int`,
      highestAiq: sql<number>`coalesce(max(${gameSessions.finalRating}), 0)::int`,
    })
    .from(gameSessions)
    .where(eq(gameSessions.status, "completed"));

  const [playerAgg] = await db
    .select({
      totalPlayers: sql<number>`count(*)::int`,
    })
    .from(players)
    .where(sql`${players.totalRounds} >= 1`);

  return {
    totalCompletedRounds: agg?.totalCompletedRounds ?? 0,
    averageAccuracy: agg?.avgAccuracy ?? 0,
    highestAiq: agg?.highestAiq ?? 0,
    eligiblePlayers: playerAgg?.totalPlayers ?? 0,
  };
}
