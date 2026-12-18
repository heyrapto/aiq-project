import crypto from "node:crypto";
import { db } from "@/lib/db";
import { analyticsEvents } from "@/drizzle/schema";
import type { AnalyticsEventName } from "@/lib/validation/schemas";

export async function recordAnalyticsEvent(params: {
  eventName: AnalyticsEventName;
  playerId?: string | null;
  sessionId?: string | null;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  try {
    await db.insert(analyticsEvents).values({
      id: crypto.randomUUID(),
      eventName: params.eventName,
      playerId: params.playerId ?? null,
      sessionId: params.sessionId ?? null,
      metadata: params.metadata ?? null,
    });
  } catch (err) {
    // Analytics must never break gameplay
    console.warn("[analytics] failed to record event:", params.eventName, err);
  }
}
