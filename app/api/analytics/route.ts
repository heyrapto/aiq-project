import { NextResponse } from "next/server";
import { analyticsEventSchema } from "@/lib/validation/schemas";
import { getPlayerFromCookies } from "@/lib/auth/player";
import { recordAnalyticsEvent } from "@/lib/analytics/events";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit/memory";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit({
    key: `analytics:${ip}`,
    limit: 200,
    windowMs: 60_000,
  });
  if (!rl.allowed) {
    return NextResponse.json({ ok: true });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = analyticsEventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid event" }, { status: 400 });
  }

  const player = await getPlayerFromCookies();
  await recordAnalyticsEvent({
    eventName: parsed.data.eventName,
    playerId: player?.id ?? null,
    sessionId: parsed.data.sessionId ?? null,
    metadata: parsed.data.metadata,
  });

  return NextResponse.json({ ok: true });
}
