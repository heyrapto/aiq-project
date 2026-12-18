import crypto from "node:crypto";
import type { ClientSession } from "mongoose";
import { connectToDatabase, withMongoTransaction } from "@/lib/db";
import {
  AchievementModel,
  GameSessionModel,
  GameSessionQuestionModel,
  PlayerAchievementModel,
  PlayerModel,
  QuestionModel,
  ShareResultModel,
  type QuestionRow,
} from "@/lib/db/models";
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
import { E2E_TEST_ALIAS_PREFIX } from "@/lib/auth/player";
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

  if (
    q.provenance.includes("multi_domain") ||
    q.source.includes("acmc/multi_domain")
  ) {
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
  if (chosen.length < count) pick(prioritized, count - chosen.length);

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

  return withMongoTransaction(async (mongoSession) => {
    const player = await PlayerModel.findOne({ id: playerId })
      .session(mongoSession)
      .lean()
      .exec();
    if (!player) throw new Error("Player not found");

    const recentSessions = await GameSessionModel.find({ playerId })
      .select({ _id: 0, id: 1 })
      .sort({ startedAt: -1 })
      .limit(5)
      .session(mongoSession)
      .lean()
      .exec();

    const recentQuestionIds = new Set<string>();
    if (recentSessions.length > 0) {
      const recentIds = recentSessions.map((session) => session.id);
      const recentRows = await GameSessionQuestionModel.find({
        sessionId: { $in: recentIds },
      })
        .select({ _id: 0, questionId: 1 })
        .session(mongoSession)
        .lean()
        .exec();
      for (const row of recentRows) recentQuestionIds.add(row.questionId);
    }

    let selected: QuestionRow[] = [];

    if (mode === "mixed") {
      const allPublished = await QuestionModel.find({ isPublished: true })
        .session(mongoSession)
        .lean()
        .exec();
      const visualPool = allPublished.filter((question) => question.mode === "visual");
      const textPool = allPublished.filter((question) => question.mode === "text");

      const desiredVisuals = Math.min(
        visualPool.length,
        crypto.randomInt(5, 10)
      );
      const desiredTexts = AIQ_CONFIG.questionsPerRound - desiredVisuals;
      if (textPool.length < desiredTexts) {
        throw new Error("Insufficient published questions for mixed round.");
      }

      const visualHumanTarget =
        Math.floor(desiredVisuals / 2) + crypto.randomInt(0, 2);
      const textHumanTarget =
        Math.ceil(AIQ_CONFIG.questionsPerRound / 2) - visualHumanTarget;

      const pickedVisuals = pickFromPool({
        pool: visualPool,
        recentQuestionIds,
        playerRating: player.visualRating,
        count: desiredVisuals,
        targetHumanCount: Math.max(
          1,
          Math.min(desiredVisuals - 1, visualHumanTarget)
        ),
      });
      const pickedTexts = pickFromPool({
        pool: textPool,
        recentQuestionIds,
        playerRating: player.textRating,
        count: desiredTexts,
        targetHumanCount: Math.max(
          1,
          Math.min(desiredTexts - 1, textHumanTarget)
        ),
      });
      selected = secureShuffle([...pickedVisuals, ...pickedTexts]);
    } else {
      const pool = await QuestionModel.find({
        mode,
        isPublished: true,
      })
        .session(mongoSession)
        .lean()
        .exec();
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
    await GameSessionModel.create(
      [
        {
          id: sessionId,
          playerId,
          mode,
          status: "active",
          referredByShareCode: challengeCode ?? null,
          initialRating: player.rating,
        },
      ],
      { session: mongoSession }
    );
    await GameSessionQuestionModel.insertMany(
      selected.map((question, index) => ({
        id: crypto.randomUUID(),
        sessionId,
        questionId: question.id,
        position: index + 1,
        skipped: false,
      })),
      { session: mongoSession }
    );

    const publicQuestions: PublicQuestionDTO[] = selected.map(
      (question, index) => ({
        id: question.id,
        position: index + 1,
        mode: question.mode,
        content: question.content,
        mediaUrl: question.mediaUrl,
        category: question.category,
      })
    );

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
  await connectToDatabase();
  const session = await GameSessionModel.findOne({ id: params.sessionId })
    .lean()
    .exec();
  if (!session || session.playerId !== params.playerId) return null;

  const sessionQuestions = await GameSessionQuestionModel.find({
    sessionId: session.id,
  })
    .sort({ position: 1 })
    .lean()
    .exec();
  const questionIds = sessionQuestions.map((row) => row.questionId);
  const questions = await QuestionModel.find({ id: { $in: questionIds } })
    .lean()
    .exec();
  const questionsById = new Map(questions.map((question) => [question.id, question]));

  const items: AnsweredQuestionStateDTO[] = sessionQuestions.map((sq) => {
    const question = questionsById.get(sq.questionId);
    if (!question) {
      throw new Error(`Question ${sq.questionId} is missing from the catalog`);
    }

    const isResolved = sq.answeredAt !== null;
    const base: AnsweredQuestionStateDTO = {
      id: question.id,
      position: sq.position,
      mode: question.mode,
      content: question.content,
      mediaUrl: question.mediaUrl,
      category: question.category,
      answered: isResolved,
      skipped: sq.skipped,
      selectedAnswer: sq.selectedAnswer,
    };

    if (isResolved) {
      const { sourceLabel, sourceUrl } = formatQuestionSource(question);
      base.correctAnswer = question.correctAnswer;
      base.isCorrect = sq.isCorrect;
      base.explanation = question.explanation;
      base.source = sourceLabel;
      base.sourceUrl = sourceUrl;
      base.provenance = question.provenance;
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
  const {
    sessionId,
    playerId,
    questionId,
    answer,
    skip = false,
    responseTimeMs,
  } = params;

  return withMongoTransaction(async (mongoSession) => {
    const gameSession = await GameSessionModel.findOne({ id: sessionId })
      .session(mongoSession)
      .lean()
      .exec();
    if (!gameSession) return { status: "not_found" as const };
    if (gameSession.playerId !== playerId) {
      return { status: "forbidden" as const };
    }
    if (gameSession.status !== "active") {
      return { status: "session_closed" as const };
    }

    const sessionQuestion = await GameSessionQuestionModel.findOne({
      sessionId,
      questionId,
    })
      .session(mongoSession)
      .lean()
      .exec();
    if (!sessionQuestion) {
      return { status: "question_not_in_session" as const };
    }
    if (sessionQuestion.answeredAt !== null) {
      return { status: "already_answered" as const };
    }

    const question = await QuestionModel.findOne({ id: questionId })
      .session(mongoSession)
      .lean()
      .exec();
    if (!question) {
      throw new Error(`Question ${questionId} is missing from the catalog`);
    }

    const isSkipped = Boolean(skip);
    const isCorrect = isSkipped ? null : answer === question.correctAnswer;
    const pointsEarned = calculateAnswerXp({
      isCorrect: Boolean(isCorrect),
      questionDifficulty: question.difficulty,
      skipped: isSkipped,
    });

    const updated = await GameSessionQuestionModel.findOneAndUpdate(
      { id: sessionQuestion.id, answeredAt: null },
      {
        $set: {
          selectedAnswer: isSkipped ? null : answer ?? null,
          isCorrect,
          skipped: isSkipped,
          xpAwarded: pointsEarned,
          responseTimeMs: responseTimeMs ?? null,
          answeredAt: new Date(),
        },
      },
      { new: true, session: mongoSession }
    )
      .lean()
      .exec();
    if (!updated) return { status: "already_answered" as const };

    const { sourceLabel, sourceUrl } = formatQuestionSource(question);
    return {
      status: "ok" as const,
      data: {
        correct: Boolean(isCorrect),
        skipped: isSkipped,
        correctAnswer: question.correctAnswer,
        explanation: question.explanation,
        source: sourceLabel,
        sourceUrl,
        provenance: question.provenance,
        pointsEarned,
      },
    };
  });
}

async function ensureAchievementCatalogSeeded(
  mongoSession: ClientSession
) {
  for (const item of ACHIEVEMENT_CATALOG) {
    await AchievementModel.updateOne(
      { code: item.code },
      {
        $setOnInsert: {
          id: item.code,
          code: item.code,
          name: item.name,
          description: item.description,
          icon: item.icon,
          criteria: item.criteria,
        },
      },
      { upsert: true, session: mongoSession }
    ).exec();
  }
}

export async function completeGameSession(params: {
  sessionId: string;
  playerId: string;
}) {
  const { sessionId, playerId } = params;

  return withMongoTransaction(async (mongoSession) => {
    const gameSession = await GameSessionModel.findOne({ id: sessionId })
      .session(mongoSession)
      .lean()
      .exec();
    if (!gameSession) return { status: "not_found" as const };
    if (gameSession.playerId !== playerId) {
      return { status: "forbidden" as const };
    }

    if (gameSession.status === "completed" && gameSession.shareCode) {
      const existingShare = await ShareResultModel.findOne({
        sessionId: gameSession.id,
      })
        .session(mongoSession)
        .lean()
        .exec();
      if (existingShare) {
        const existingRank = getRankForRating(existingShare.rating);
        const fallback = computePercentileFromCohort(existingShare.rating, []);
        const topPercent =
          existingShare.percentile !== null
            ? Math.max(1, 100 - existingShare.percentile)
            : fallback.topPercent;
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
            rankTagline: existingRank.tagline,
            cardTheme: existingRank.cardTheme,
            percentile: existingShare.percentile,
            topPercent,
            cohortSize: existingShare.cohortSize,
            percentileLabel:
              existingShare.percentile !== null
                ? existingShare.cohortSize >= 20
                  ? `Top ${topPercent}% of ${existingShare.cohortSize} players`
                  : `Top ${topPercent}%`
                : `Top ${fallback.topPercent}%`,
            achievementLabel: existingShare.achievementLabel,
            achievement: existingShare.achievementLabel,
            statement: existingShare.statement,
            xpEarned: gameSession.xpEarned,
            createdAt: existingShare.createdAt.toISOString(),
            newlyUnlockedAchievements: [],
          },
        };
      }
    }

    const sessionQuestionRows = await GameSessionQuestionModel.find({
      sessionId: gameSession.id,
    })
      .sort({ position: 1 })
      .session(mongoSession)
      .lean()
      .exec();
    const questionIds = sessionQuestionRows.map((row) => row.questionId);
    const questionRows = await QuestionModel.find({ id: { $in: questionIds } })
      .session(mongoSession)
      .lean()
      .exec();
    const questionsById = new Map(
      questionRows.map((question) => [question.id, question])
    );
    const sessionRows = sessionQuestionRows.map((sq) => {
      const question = questionsById.get(sq.questionId);
      if (!question) {
        throw new Error(`Question ${sq.questionId} is missing from the catalog`);
      }
      return { sq, q: question };
    });

    const unanswered = sessionRows.filter((row) => row.sq.answeredAt === null);
    if (unanswered.length > 0) {
      return { status: "incomplete" as const, remaining: unanswered.length };
    }

    const shareCode = generateShareCode(6);
    const lockedSession = await GameSessionModel.findOneAndUpdate(
      { id: gameSession.id, status: "active" },
      {
        $set: {
          status: "completed",
          completedAt: new Date(),
          shareCode,
        },
      },
      { new: true, session: mongoSession }
    )
      .lean()
      .exec();
    if (!lockedSession) return { status: "session_closed" as const };

    const player = await PlayerModel.findOne({ id: playerId })
      .session(mongoSession)
      .lean()
      .exec();
    if (!player) throw new Error("Player missing during completion");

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
    const ratingDeltaUpdates = [];

    for (let i = 0; i < sessionRows.length; i++) {
      const { sq, q } = sessionRows[i];
      const delta = sim.perQuestionDeltas[i] ?? 0;
      answerXpTotal += sq.xpAwarded;

      if (sq.skipped) {
        skipsCount += 1;
      } else if (q.correctAnswer === "human") {
        humanRoundTotal += 1;
        if (sq.isCorrect) humanRoundCorrect += 1;
      } else {
        aiRoundTotal += 1;
        if (sq.isCorrect) aiRoundCorrect += 1;
      }

      if (delta !== 0) {
        ratingDeltaUpdates.push({
          updateOne: {
            filter: { id: sq.id },
            update: { $set: { ratingDelta: delta } },
          },
        });
      }
    }
    if (ratingDeltaUpdates.length > 0) {
      await GameSessionQuestionModel.bulkWrite(ratingDeltaUpdates, {
        session: mongoSession,
      });
    }

    const roundXpEarned = answerXpTotal + AIQ_CONFIG.roundCompletionBonusXp;
    const newRating = clampRating(sim.finalRating);
    const newVisualRating =
      visualRows.length > 0
        ? clampRating(visualSim.finalRating)
        : player.visualRating;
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
    const newCurrentStreak =
      sim.accuracy >= 60 ? player.currentStreak + 1 : 0;
    const newBestStreak = Math.max(player.bestStreak, newCurrentStreak);
    const newBestRating = Math.max(player.bestRating, newRating);

    const updatedPlayer = await PlayerModel.findOneAndUpdate(
      { id: player.id },
      {
        $set: {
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
        },
      },
      { new: true, session: mongoSession }
    )
      .lean()
      .exec();
    if (!updatedPlayer) throw new Error("Player disappeared during completion");

    await GameSessionModel.updateOne(
      { id: gameSession.id },
      {
        $set: {
          finalRating: newRating,
          roundAccuracy: sim.accuracy,
          xpEarned: roundXpEarned,
        },
      },
      { session: mongoSession }
    ).exec();

    const eligibleRows = await PlayerModel.find({
      displayAlias: { $not: new RegExp(`^${E2E_TEST_ALIAS_PREFIX}`) },
      totalRounds: { $gte: 1 },
    })
      .select({ _id: 0, rating: 1 })
      .session(mongoSession)
      .lean()
      .exec();
    const percentileResult = computePercentileFromCohort(
      newRating,
      eligibleRows.map((row) => row.rating)
    );

    await ensureAchievementCatalogSeeded(mongoSession);
    const existingEarned = await PlayerAchievementModel.find({
      playerId: player.id,
    })
      .select({ _id: 0, achievementId: 1 })
      .session(mongoSession)
      .lean()
      .exec();
    const alreadyCodes = existingEarned.map((earned) => earned.achievementId);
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

    for (const achievement of newlyUnlocked) {
      await PlayerAchievementModel.updateOne(
        { playerId: player.id, achievementId: achievement.code },
        {
          $setOnInsert: {
            id: crypto.randomUUID(),
            playerId: player.id,
            achievementId: achievement.code,
            earnedAt: new Date(),
          },
        },
        { upsert: true, session: mongoSession }
      ).exec();
    }

    const allEarnedCodes = [
      ...alreadyCodes,
      ...newlyUnlocked.map((achievement) => achievement.code),
    ];
    const humanRoundAcc =
      humanRoundTotal > 0
        ? Math.round((humanRoundCorrect / humanRoundTotal) * 100)
        : 0;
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
      mode: gameSession.mode,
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

    await ShareResultModel.create(
      [
        {
          id: crypto.randomUUID(),
          shareCode,
          sessionId: gameSession.id,
          playerId: player.id,
          playerAlias: player.displayAlias,
          mode: gameSession.mode,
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
        },
      ],
      { session: mongoSession }
    );

    return {
      status: "ok" as const,
      alreadyCompleted: false,
      data: {
        shareCode,
        sessionId: gameSession.id,
        playerAlias: player.displayAlias,
        mode: gameSession.mode,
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
        newlyUnlockedAchievements: newlyUnlocked.map((achievement) => ({
          code: achievement.code,
          name: achievement.name,
          description: achievement.description,
          icon: achievement.icon,
        })),
      },
    };
  });
}

export async function getPlatformAggregateStats() {
  await connectToDatabase();
  const e2ePlayerIds = await PlayerModel.distinct("id", {
    displayAlias: { $regex: `^${E2E_TEST_ALIAS_PREFIX}` },
  }).exec();
  const [aggregate] = await GameSessionModel.aggregate<{
    totalCompletedRounds: number;
    averageAccuracy: number | null;
    highestAiq: number | null;
  }>([
    {
      $match: {
        status: "completed",
        playerId: { $nin: e2ePlayerIds },
      },
    },
    {
      $group: {
        _id: null,
        totalCompletedRounds: { $sum: 1 },
        averageAccuracy: { $avg: "$roundAccuracy" },
        highestAiq: { $max: "$finalRating" },
      },
    },
  ]).exec();
  const eligiblePlayers = await PlayerModel.countDocuments({
    displayAlias: { $not: new RegExp(`^${E2E_TEST_ALIAS_PREFIX}`) },
    totalRounds: { $gte: 1 },
  }).exec();

  return {
    totalCompletedRounds: aggregate?.totalCompletedRounds ?? 0,
    averageAccuracy: Math.round(aggregate?.averageAccuracy ?? 0),
    highestAiq: aggregate?.highestAiq ?? 0,
    eligiblePlayers,
  };
}
