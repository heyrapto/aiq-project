import { z } from "zod";

export const gameModeSchema = z.enum(["mixed", "visual", "text"]);
export const answerChoiceSchema = z.enum(["human", "ai"]);

export const startGameSchema = z.object({
  mode: gameModeSchema,
  challengeCode: z.string().trim().min(4).max(16).optional(),
});

export const submitAnswerSchema = z.object({
  sessionId: z.string().uuid(),
  questionId: z.string().min(2).max(100),
  answer: answerChoiceSchema.optional(),
  skip: z.boolean().optional().default(false),
  responseTimeMs: z.number().int().min(0).max(3600000).optional(),
}).refine((data) => data.skip || data.answer !== undefined, {
  message: "Either answer or skip=true must be provided.",
});

export const completeGameSchema = z.object({
  sessionId: z.string().uuid(),
});

export const leaderboardQuerySchema = z.object({
  tab: z.enum(["top", "visual", "text", "improved"]).default("top"),
  page: z.coerce.number().int().min(1).max(100).default(1),
  pageSize: z.coerce.number().int().min(5).max(50).default(20),
});

export const analyticsEventSchema = z.object({
  eventName: z.enum([
    "homepage_viewed",
    "game_started",
    "question_viewed",
    "answer_submitted",
    "answer_skipped",
    "question_completed",
    "game_completed",
    "result_viewed",
    "share_card_generated",
    "share_clicked",
    "challenge_link_opened",
    "challenge_completed",
    "leaderboard_viewed",
  ]),
  sessionId: z.string().max(100).optional(),
  metadata: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
});

export type GameMode = z.infer<typeof gameModeSchema>;
export type AnswerChoice = z.infer<typeof answerChoiceSchema>;
export type AnalyticsEventName = z.infer<typeof analyticsEventSchema>["eventName"];
