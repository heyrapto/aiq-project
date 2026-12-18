import { NextResponse } from "next/server";
import { completeGameSchema } from "@/lib/validation/schemas";
import { getPlayerFromCookies } from "@/lib/auth/player";
import { completeGameSession } from "@/features/game/services/game-service";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit/memory";
import { recordAnalyticsEvent } from "@/lib/analytics/events";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit({
    key: `game_complete:${ip}`,
    limit: 30,
    windowMs: 60_000,
  });
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 });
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

  const parsed = completeGameSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const result = await completeGameSession({
    sessionId: parsed.data.sessionId,
    playerId: player.id,
  });

  if (result.status === "not_found") {
    return NextResponse.json({ error: "Session not found." }, { status: 404 });
  }
  if (result.status === "forbidden") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }
  if (result.status === "incomplete") {
    return NextResponse.json(
      {
        error: "Complete or skip all questions before finishing the round.",
        remaining: result.remaining,
      },
      { status: 400 }
    );
  }
  if (result.status === "session_closed") {
    return NextResponse.json(
      { error: "Session is no longer active." },
      { status: 409 }
    );
  }

  if (!result.alreadyCompleted) {
    await recordAnalyticsEvent({
      eventName: "game_completed",
      playerId: player.id,
      sessionId: parsed.data.sessionId,
      metadata: {
        rating: result.data.rating,
        accuracy: result.data.accuracy,
        shareCode: result.data.shareCode,
      },
    });
  }

  return NextResponse.json(result.data);
}
