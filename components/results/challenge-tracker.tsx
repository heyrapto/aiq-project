"use client";

import { useEffect } from "react";

export function ChallengeTracker({ shareCode }: { shareCode: string }) {
  useEffect(() => {
    fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventName: "challenge_link_opened",
        metadata: { shareCode },
      }),
    }).catch(() => {});
  }, [shareCode]);

  return null;
}
