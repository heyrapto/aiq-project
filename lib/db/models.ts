import mongoose, { Schema, type Model } from "mongoose";

export interface PlayerRow {
  id: string;
  displayAlias: string;
  rating: number;
  visualRating: number;
  textRating: number;
  bestRating: number;
  xp: number;
  totalRounds: number;
  visualRounds: number;
  textRounds: number;
  totalQuestions: number;
  totalCorrect: number;
  visualQuestions: number;
  visualCorrect: number;
  textQuestions: number;
  textCorrect: number;
  humanTotal: number;
  humanCorrect: number;
  aiTotal: number;
  aiCorrect: number;
  currentStreak: number;
  bestStreak: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface QuestionRow {
  id: string;
  mode: "visual" | "text";
  content: string;
  mediaUrl: string | null;
  correctAnswer: "human" | "ai";
  category: string;
  difficulty: number;
  explanation: string;
  source: string;
  provenance: string;
  license: string;
  isPublished: boolean;
  createdAt: Date;
}

export interface GameSessionRow {
  id: string;
  playerId: string;
  mode: "visual" | "text" | "mixed";
  status: "active" | "completed" | "expired";
  referredByShareCode: string | null;
  startedAt: Date;
  completedAt: Date | null;
  initialRating: number;
  finalRating: number | null;
  roundAccuracy: number | null;
  xpEarned: number;
  shareCode: string | null;
}

export interface GameSessionQuestionRow {
  id: string;
  sessionId: string;
  questionId: string;
  position: number;
  selectedAnswer: "human" | "ai" | null;
  isCorrect: boolean | null;
  ratingDelta: number;
  xpAwarded: number;
  responseTimeMs: number | null;
  skipped: boolean;
  answeredAt: Date | null;
}

export interface AchievementRow {
  id: string;
  code: string;
  name: string;
  description: string;
  icon: string;
  criteria: Record<string, unknown>;
}

export interface PlayerAchievementRow {
  id: string;
  playerId: string;
  achievementId: string;
  earnedAt: Date;
}

export interface ShareResultRow {
  id: string;
  shareCode: string;
  sessionId: string;
  playerId: string;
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
  percentile: number | null;
  cohortSize: number;
  achievementLabel: string;
  statement: string;
  createdAt: Date;
}

export interface AnalyticsEventRow {
  id: string;
  playerId: string | null;
  sessionId: string | null;
  eventName: string;
  metadata: Record<string, unknown> | null;
  createdAt: Date;
}

const playerSchema = new Schema<PlayerRow>(
  {
    id: { type: String, required: true, unique: true },
    displayAlias: { type: String, required: true },
    rating: { type: Number, required: true, default: 100 },
    visualRating: { type: Number, required: true, default: 100 },
    textRating: { type: Number, required: true, default: 100 },
    bestRating: { type: Number, required: true, default: 100 },
    xp: { type: Number, required: true, default: 0 },
    totalRounds: { type: Number, required: true, default: 0 },
    visualRounds: { type: Number, required: true, default: 0 },
    textRounds: { type: Number, required: true, default: 0 },
    totalQuestions: { type: Number, required: true, default: 0 },
    totalCorrect: { type: Number, required: true, default: 0 },
    visualQuestions: { type: Number, required: true, default: 0 },
    visualCorrect: { type: Number, required: true, default: 0 },
    textQuestions: { type: Number, required: true, default: 0 },
    textCorrect: { type: Number, required: true, default: 0 },
    humanTotal: { type: Number, required: true, default: 0 },
    humanCorrect: { type: Number, required: true, default: 0 },
    aiTotal: { type: Number, required: true, default: 0 },
    aiCorrect: { type: Number, required: true, default: 0 },
    currentStreak: { type: Number, required: true, default: 0 },
    bestStreak: { type: Number, required: true, default: 0 },
  },
  { collection: "players", timestamps: true, versionKey: false }
);
playerSchema.index({ rating: -1 });
playerSchema.index({ totalRounds: -1 });
playerSchema.index({ bestRating: -1 });

const questionSchema = new Schema<QuestionRow>(
  {
    id: { type: String, required: true, unique: true },
    mode: { type: String, enum: ["visual", "text"], required: true },
    content: { type: String, required: true },
    mediaUrl: { type: String, default: null },
    correctAnswer: { type: String, enum: ["human", "ai"], required: true },
    category: { type: String, required: true },
    difficulty: { type: Number, required: true },
    explanation: { type: String, required: true },
    source: { type: String, required: true },
    provenance: { type: String, required: true },
    license: { type: String, required: true },
    isPublished: { type: Boolean, required: true, default: true },
    createdAt: { type: Date, required: true, default: Date.now },
  },
  { collection: "questions", versionKey: false }
);
questionSchema.index({ mode: 1, isPublished: 1 });
questionSchema.index({ difficulty: 1 });

const gameSessionSchema = new Schema<GameSessionRow>(
  {
    id: { type: String, required: true, unique: true },
    playerId: { type: String, required: true, index: true },
    mode: { type: String, enum: ["visual", "text", "mixed"], required: true },
    status: {
      type: String,
      enum: ["active", "completed", "expired"],
      required: true,
      default: "active",
      index: true,
    },
    referredByShareCode: { type: String, default: null },
    startedAt: { type: Date, required: true, default: Date.now },
    completedAt: { type: Date, default: null },
    initialRating: { type: Number, required: true },
    finalRating: { type: Number, default: null },
    roundAccuracy: { type: Number, default: null },
    xpEarned: { type: Number, required: true, default: 0 },
    shareCode: { type: String, default: null },
  },
  { collection: "gameSessions", versionKey: false }
);
gameSessionSchema.index({ playerId: 1, startedAt: -1 });
gameSessionSchema.index(
  { shareCode: 1 },
  { unique: true, partialFilterExpression: { shareCode: { $type: "string" } } }
);

const gameSessionQuestionSchema = new Schema<GameSessionQuestionRow>(
  {
    id: { type: String, required: true, unique: true },
    sessionId: { type: String, required: true },
    questionId: { type: String, required: true },
    position: { type: Number, required: true },
    selectedAnswer: { type: String, enum: ["human", "ai"], default: null },
    isCorrect: { type: Boolean, default: null },
    ratingDelta: { type: Number, required: true, default: 0 },
    xpAwarded: { type: Number, required: true, default: 0 },
    responseTimeMs: { type: Number, default: null },
    skipped: { type: Boolean, required: true, default: false },
    answeredAt: { type: Date, default: null },
  },
  { collection: "gameSessionQuestions", versionKey: false }
);
gameSessionQuestionSchema.index({ sessionId: 1, position: 1 }, { unique: true });
gameSessionQuestionSchema.index({ sessionId: 1, questionId: 1 }, { unique: true });
gameSessionQuestionSchema.index({ sessionId: 1 });

const achievementSchema = new Schema<AchievementRow>(
  {
    id: { type: String, required: true, unique: true },
    code: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    description: { type: String, required: true },
    icon: { type: String, required: true },
    criteria: { type: Schema.Types.Mixed, required: true },
  },
  { collection: "achievements", versionKey: false }
);

const playerAchievementSchema = new Schema<PlayerAchievementRow>(
  {
    id: { type: String, required: true, unique: true },
    playerId: { type: String, required: true },
    achievementId: { type: String, required: true },
    earnedAt: { type: Date, required: true, default: Date.now },
  },
  { collection: "playerAchievements", versionKey: false }
);
playerAchievementSchema.index({ playerId: 1, achievementId: 1 }, { unique: true });

const shareResultSchema = new Schema<ShareResultRow>(
  {
    id: { type: String, required: true, unique: true },
    shareCode: { type: String, required: true, unique: true },
    sessionId: { type: String, required: true, unique: true },
    playerId: { type: String, required: true },
    playerAlias: { type: String, required: true },
    mode: { type: String, enum: ["visual", "text", "mixed"], required: true },
    rating: { type: Number, required: true },
    previousRating: { type: Number, required: true },
    accuracy: { type: Number, required: true },
    visualAccuracy: { type: Number, required: true },
    textAccuracy: { type: Number, required: true },
    correctCount: { type: Number, required: true },
    answeredCount: { type: Number, required: true },
    totalQuestions: { type: Number, required: true },
    rank: { type: String, required: true },
    percentile: { type: Number, default: null },
    cohortSize: { type: Number, required: true, default: 0 },
    achievementLabel: { type: String, required: true },
    statement: { type: String, required: true },
    createdAt: { type: Date, required: true, default: Date.now },
  },
  { collection: "shareResults", versionKey: false }
);

const analyticsEventSchema = new Schema<AnalyticsEventRow>(
  {
    id: { type: String, required: true, unique: true },
    playerId: { type: String, default: null },
    sessionId: { type: String, default: null },
    eventName: { type: String, required: true },
    metadata: { type: Schema.Types.Mixed, default: null },
    createdAt: { type: Date, required: true, default: Date.now },
  },
  { collection: "analyticsEvents", versionKey: false }
);
analyticsEventSchema.index({ eventName: 1 });
analyticsEventSchema.index({ createdAt: 1 });

function getModel<T>(name: string, schema: Schema<T>): Model<T> {
  const existing = mongoose.models[name];
  return (existing as Model<T> | undefined) ?? mongoose.model<T>(name, schema);
}

export const PlayerModel = getModel("Player", playerSchema);
export const QuestionModel = getModel("Question", questionSchema);
export const GameSessionModel = getModel("GameSession", gameSessionSchema);
export const GameSessionQuestionModel = getModel(
  "GameSessionQuestion",
  gameSessionQuestionSchema
);
export const AchievementModel = getModel("Achievement", achievementSchema);
export const PlayerAchievementModel = getModel(
  "PlayerAchievement",
  playerAchievementSchema
);
export const ShareResultModel = getModel("ShareResult", shareResultSchema);
export const AnalyticsEventModel = getModel("AnalyticsEvent", analyticsEventSchema);
