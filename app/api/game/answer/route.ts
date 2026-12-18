import { NextResponse } from "next/server";
import { submitAnswerSchema } from "@/lib/validation/schemas";
import { getPlayerFromCookies } from "@/lib/auth/player";
import { submitQuestionAnswer } from "@/features/game/services/game-service";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit/memory";
import { recordAnalyticsEvent } from "@/lib/analytics/events";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit({
    key: `game_answer:${ip}`,
    limit: 120,
    windowMs: 60_000,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Slow down a bit." },
      { status: 429 }
    );
  }

  const player = await getPlayerFromCookies();
  if (!player) {
    return NextResponse.json(
      { error: "Missing anonymous player identity." },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = submitAnswerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid answer payload.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const result = await submitQuestionAnswer({
    sessionId: parsed.data.sessionId,
    playerId: player.id,
    questionId: parsed.data.questionId,
    answer: parsed.data.answer,
    skip: parsed.data.skip,
    responseTimeMs: parsed.data.responseTimeMs,
  });

  if (result.status === "not_found") {
    return NextResponse.json({ error: "Session not found." }, { status: 404 });
  }
  if (result.status === "forbidden") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }
  if (result.status === "session_closed") {
    return NextResponse.json(
      { error: "This challenge has already ended." },
      { status: 409 }
    );
  }
  if (result.status === "question_not_in_session") {
    return NextResponse.json(
      { error: "Question does not belong to this session." },
      { status: 400 }
    );
  }
  if (result.status === "already_answered") {
    return NextResponse.json(
      { error: "Question already answered." },
      { status: 409 }
    );
  }

  await recordAnalyticsEvent({
    eventName: parsed.data.skip ? "answer_skipped" : "answer_submitted",
    playerId: player.id,
    sessionId: parsed.data.sessionId,
    metadata: {
      questionId: parsed.data.questionId,
      correct: result.data.correct,
      skipped: result.data.skipped,
    },
  });

  return NextResponse.json(result.data);
}
