import { NextResponse } from "next/server";
import { getPlayerFromCookies } from "@/lib/auth/player";
import { getSessionForPlayer } from "@/features/game/services/game-service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ sessionId: string }> }
) {
  const { sessionId } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(sessionId)) {
    return NextResponse.json({ error: "Invalid session ID." }, { status: 400 });
  }

  const player = await getPlayerFromCookies();
  if (!player) {
    return NextResponse.json({ error: "Player session not found." }, { status: 401 });
  }

  const session = await getSessionForPlayer({
    sessionId,
    playerId: player.id,
  });

  if (!session) {
    return NextResponse.json({ error: "Challenge session not found." }, { status: 404 });
  }

  return NextResponse.json(session);
}
