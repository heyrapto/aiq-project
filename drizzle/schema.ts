import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const players = pgTable(
  "players",
  {
    id: text("id").primaryKey(),
    displayAlias: text("display_alias").notNull(),
    rating: integer("rating").notNull().default(100),
    visualRating: integer("visual_rating").notNull().default(100),
    textRating: integer("text_rating").notNull().default(100),
    bestRating: integer("best_rating").notNull().default(100),
    xp: integer("xp").notNull().default(0),
    totalRounds: integer("total_rounds").notNull().default(0),
    visualRounds: integer("visual_rounds").notNull().default(0),
    textRounds: integer("text_rounds").notNull().default(0),
    totalQuestions: integer("total_questions").notNull().default(0),
    totalCorrect: integer("total_correct").notNull().default(0),
    visualQuestions: integer("visual_questions").notNull().default(0),
    visualCorrect: integer("visual_correct").notNull().default(0),
    textQuestions: integer("text_questions").notNull().default(0),
    textCorrect: integer("text_correct").notNull().default(0),
    humanTotal: integer("human_total").notNull().default(0),
    humanCorrect: integer("human_correct").notNull().default(0),
    aiTotal: integer("ai_total").notNull().default(0),
    aiCorrect: integer("ai_correct").notNull().default(0),
    currentStreak: integer("current_streak").notNull().default(0),
    bestStreak: integer("best_streak").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("players_rating_idx").on(table.rating),
    index("players_total_rounds_idx").on(table.totalRounds),
    index("players_best_rating_idx").on(table.bestRating),
  ]
);

export const questions = pgTable(
  "questions",
  {
    id: text("id").primaryKey(),
    mode: text("mode").$type<"visual" | "text">().notNull(),
    content: text("content").notNull(),
    mediaUrl: text("media_url"),
    correctAnswer: text("correct_answer").$type<"human" | "ai">().notNull(),
    category: text("category").notNull(),
    difficulty: integer("difficulty").notNull(),
    explanation: text("explanation").notNull(),
    source: text("source").notNull(),
    provenance: text("provenance").notNull(),
    license: text("license").notNull(),
    isPublished: boolean("is_published").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("questions_mode_published_idx").on(table.mode, table.isPublished),
    index("questions_difficulty_idx").on(table.difficulty),
  ]
);

export const gameSessions = pgTable(
  "game_sessions",
  {
    id: text("id").primaryKey(),
    playerId: text("player_id")
      .notNull()
      .references(() => players.id, { onDelete: "cascade" }),
    mode: text("mode").$type<"visual" | "text" | "mixed">().notNull(),
    status: text("status")
      .$type<"active" | "completed" | "expired">()
      .notNull()
      .default("active"),
    referredByShareCode: text("referred_by_share_code"),
    startedAt: timestamp("started_at", { withTimezone: true }).defaultNow().notNull(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    initialRating: integer("initial_rating").notNull(),
    finalRating: integer("final_rating"),
    roundAccuracy: integer("round_accuracy"),
    xpEarned: integer("xp_earned").notNull().default(0),
    shareCode: text("share_code").unique(),
  },
  (table) => [
    index("game_sessions_player_idx").on(table.playerId),
    index("game_sessions_status_idx").on(table.status),
  ]
);

export const gameSessionQuestions = pgTable(
  "game_session_questions",
  {
    id: text("id").primaryKey(),
    sessionId: text("session_id")
      .notNull()
      .references(() => gameSessions.id, { onDelete: "cascade" }),
    questionId: text("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    selectedAnswer: text("selected_answer").$type<"human" | "ai">(),
    isCorrect: boolean("is_correct"),
    ratingDelta: integer("rating_delta").notNull().default(0),
    xpAwarded: integer("xp_awarded").notNull().default(0),
    responseTimeMs: integer("response_time_ms"),
    skipped: boolean("skipped").notNull().default(false),
    answeredAt: timestamp("answered_at", { withTimezone: true }),
  },
  (table) => [
    uniqueIndex("session_question_pos_idx").on(table.sessionId, table.position),
    uniqueIndex("session_question_item_idx").on(table.sessionId, table.questionId),
    index("session_question_session_idx").on(table.sessionId),
  ]
);

export const achievements = pgTable("achievements", {
  id: text("id").primaryKey(),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  icon: text("icon").notNull(),
  criteria: jsonb("criteria").$type<Record<string, unknown>>().notNull(),
});

export const playerAchievements = pgTable(
  "player_achievements",
  {
    id: text("id").primaryKey(),
    playerId: text("player_id")
      .notNull()
      .references(() => players.id, { onDelete: "cascade" }),
    achievementId: text("achievement_id")
      .notNull()
      .references(() => achievements.id, { onDelete: "cascade" }),
    earnedAt: timestamp("earned_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("player_achievement_unique_idx").on(table.playerId, table.achievementId),
  ]
);

export const shareResults = pgTable(
  "share_results",
  {
    id: text("id").primaryKey(),
    shareCode: text("share_code").notNull().unique(),
    sessionId: text("session_id")
      .notNull()
      .unique()
      .references(() => gameSessions.id, { onDelete: "cascade" }),
    playerId: text("player_id")
      .notNull()
      .references(() => players.id, { onDelete: "cascade" }),
    playerAlias: text("player_alias").notNull(),
    mode: text("mode").$type<"visual" | "text" | "mixed">().notNull(),
    rating: integer("rating").notNull(),
    previousRating: integer("previous_rating").notNull(),
    accuracy: integer("accuracy").notNull(),
    visualAccuracy: integer("visual_accuracy").notNull(),
    textAccuracy: integer("text_accuracy").notNull(),
    correctCount: integer("correct_count").notNull(),
    answeredCount: integer("answered_count").notNull(),
    totalQuestions: integer("total_questions").notNull(),
    rank: text("rank").notNull(),
    percentile: integer("percentile"),
    cohortSize: integer("cohort_size").notNull().default(0),
    achievementLabel: text("achievement_label").notNull(),
    statement: text("statement").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("share_results_code_idx").on(table.shareCode)]
);

export const analyticsEvents = pgTable(
  "analytics_events",
  {
    id: text("id").primaryKey(),
    playerId: text("player_id"),
    sessionId: text("session_id"),
    eventName: text("event_name").notNull(),
    metadata: jsonb("metadata").$type<Record<string, unknown>>(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("analytics_event_name_idx").on(table.eventName),
    index("analytics_created_at_idx").on(table.createdAt),
  ]
);

export type PlayerRow = typeof players.$inferSelect;
export type QuestionRow = typeof questions.$inferSelect;
export type GameSessionRow = typeof gameSessions.$inferSelect;
export type GameSessionQuestionRow = typeof gameSessionQuestions.$inferSelect;
export type AchievementRow = typeof achievements.$inferSelect;
export type ShareResultRow = typeof shareResults.$inferSelect;
