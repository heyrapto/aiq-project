import { describe, expect, it } from "vitest";
import { PlayerModel, QuestionModel } from "@/lib/db/models";

describe("MongoDB models", () => {
  it("applies default player statistics to new profiles", () => {
    const player = new PlayerModel({
      id: "550e8400-e29b-41d4-a716-446655440000",
      displayAlias: "Sharp-Owl-42",
    });

    expect(player.validateSync()).toBeUndefined();
    expect(player.rating).toBe(100);
    expect(player.totalRounds).toBe(0);
    expect(player.currentStreak).toBe(0);
  });

  it("applies catalog defaults to questions", () => {
    const question = new QuestionModel({
      id: "test-question-001",
      mode: "visual",
      content: "Question content",
      correctAnswer: "human",
      category: "test",
      difficulty: 100,
      explanation: "This explains why the answer is human.",
      source: "test source",
      provenance: "test provenance",
      license: "test license",
    });

    expect(question.validateSync()).toBeUndefined();
    expect(question.isPublished).toBe(true);
    expect(question.mediaUrl).toBeNull();
  });
});
