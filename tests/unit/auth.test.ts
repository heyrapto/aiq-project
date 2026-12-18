import { describe, expect, it } from "vitest";
import {
  generatePlayerAlias,
  signPlayerToken,
  verifyPlayerToken,
} from "@/lib/auth/player";
import {
  startGameSchema,
  submitAnswerSchema,
  leaderboardQuerySchema,
} from "@/lib/validation/schemas";

describe("Anonymous Identity Signing", () => {
  const secret = "unit-test-hmac-secret-at-least-32-chars";

  it("marks automated end-to-end player aliases", () => {
    expect(generatePlayerAlias(true)).toMatch(
      /^E2E-[A-Za-z]+-[A-Za-z]+-\d{2}$/
    );
    expect(generatePlayerAlias(false)).not.toMatch(/^E2E-/);
  });

  it("signs and verifies valid UUID player tokens", () => {
    const pid = "550e8400-e29b-41d4-a716-446655440000";
    const token = signPlayerToken(pid, secret);
    expect(verifyPlayerToken(token, secret)).toBe(pid);
  });

  it("rejects tampered, malformed, or missing tokens", () => {
    const pid = "550e8400-e29b-41d4-a716-446655440000";
    const token = signPlayerToken(pid, secret);
    expect(verifyPlayerToken(token + "x", secret)).toBeNull();
    expect(verifyPlayerToken(token, "wrong-secret")).toBeNull();
    expect(verifyPlayerToken("not-a-valid-token", secret)).toBeNull();
    expect(verifyPlayerToken(undefined, secret)).toBeNull();
  });
});

describe("API Zod Validation Schemas", () => {
  it("validates game start mode and optional challengeCode", () => {
    expect(startGameSchema.safeParse({ mode: "mixed" }).success).toBe(true);
    expect(startGameSchema.safeParse({ mode: "text" }).success).toBe(true);
    expect(
      startGameSchema.safeParse({ mode: "visual", challengeCode: "8F3KD2" }).success
    ).toBe(true);
    expect(startGameSchema.safeParse({ mode: "audio" }).success).toBe(false);
  });

  it("requires either answer or skip=true on answer submission", () => {
    const sid = "550e8400-e29b-41d4-a716-446655440000";
    expect(
      submitAnswerSchema.safeParse({ sessionId: sid, questionId: "txt-human-001" })
        .success
    ).toBe(false);
    expect(
      submitAnswerSchema.safeParse({
        sessionId: sid,
        questionId: "txt-human-001",
        answer: "human",
      }).success
    ).toBe(true);
    expect(
      submitAnswerSchema.safeParse({
        sessionId: sid,
        questionId: "txt-human-001",
        skip: true,
      }).success
    ).toBe(true);
  });

  it("ignores client page-size overrides for leaderboard pagination", () => {
    const res = leaderboardQuerySchema.safeParse({
      tab: "visual",
      page: "2",
      pageSize: "50",
    });
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data.tab).toBe("visual");
      expect(res.data.page).toBe(2);
      expect(res.data).not.toHaveProperty("pageSize");
    }
  });
});
