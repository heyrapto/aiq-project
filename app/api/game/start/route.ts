import { NextResponse } from "next/server";
import { startGameSchema } from "@/lib/validation/schemas";
import {
  ensureAnonymousPlayer,
  getCookieOptions,
  PLAYER_COOKIE_NAME,
} from "@/lib/auth/player";
import { startGameSession } from "@/features/game/services/game-service";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit/memory";
import { recordAnalyticsEvent } from "@/lib/analytics/events";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit({
    key: `game_start:${ip}`,
    limit: 30,
    windowMs: 60_000,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many games started. Please wait a moment." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = startGameSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request parameters.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  try {
    const { player, cookieToken } = await ensureAnonymousPlayer();
    const session = await startGameSession({
      playerId: player.id,
      mode: parsed.data.mode,
      challengeCode: parsed.data.challengeCode,
    });

    await recordAnalyticsEvent({
      eventName: "game_started",
      playerId: player.id,
      sessionId: session.sessionId,
      metadata: {
        mode: parsed.data.mode,
        referredBy: parsed.data.challengeCode ?? null,
      },
    });

    const response = NextResponse.json(session, { status: 201 });
    response.cookies.set(PLAYER_COOKIE_NAME, cookieToken, getCookieOptions());
    return response;
  } catch (err) {
    console.error("[POST /api/game/start]", err);
    return NextResponse.json(
      { error: "Unable to start challenge right now." },
      { status: 500 }
    );
  }
}
