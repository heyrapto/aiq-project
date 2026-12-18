"use client";

import { useEffect, useState } from "react";
import confetti from "canvas-confetti";
import { Check, Download, Loader2, Share2, X } from "lucide-react";
import type { PublicShareResultDTO } from "@/features/results/services/result-service";
import { AIQResultCard } from "@/components/results/AIQResultCard";

function buildShareText(result: PublicShareResultDTO, challengeUrl: string): string {
  const standing = result.topPercent !== null ? ` (Top ${result.topPercent}%)` : "";
  if (result.rating >= 150) {
    return `I scored ${result.rating} AIQ${standing} — ${result.rank}. Think you can beat me?\n${challengeUrl}`;
  }
  if (result.rating >= 100) {
    return `My AIQ is ${result.rating}${standing} — ${result.rank}. Can you spot AI better than me?\n${challengeUrl}`;
  }
  return `AI got me. I scored ${result.rating} AIQ${standing} (${result.rank}). Try beating it:\n${challengeUrl}`;
}

export function ResultCardModal({
  result,
  onClose,
  onPlayAgain,
}: {
  result: PublicShareResultDTO;
  onClose?: () => void;
  onPlayAgain?: () => void;
}) {
  const [sharedFeedback, setSharedFeedback] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const challengeUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/challenge/${result.shareCode}`
      : `/challenge/${result.shareCode}`;

  const hostLabel =
    typeof window !== "undefined" ? window.location.host : "aiq.game";

  const cardDownloadUrl = `/api/results/${result.shareCode}/card?download=1`;

  useEffect(() => {
    fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventName: "result_viewed",
        sessionId: result.sessionId,
        metadata: { shareCode: result.shareCode, rating: result.rating },
      }),
    }).catch(() => {});

    if (result.accuracy >= 70 || result.rating >= 120) {
      confetti({
        particleCount: 50,
        spread: 65,
        origin: { y: 0.6 },
        colors: ["#72F2A1", "#C5F36B", "#6285FF", "#FAFF8B"],
      });
    }
  }, [result.accuracy, result.rating, result.sessionId, result.shareCode]);

  const handleSaveImage = async () => {
    if (downloading) return;
    setDownloading(true);

    fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventName: "share_clicked",
        sessionId: result.sessionId,
        metadata: { channel: "save_image", shareCode: result.shareCode },
      }),
    }).catch(() => {});

    try {
      const res = await fetch(cardDownloadUrl);
      if (!res.ok) throw new Error("Failed to render PNG");
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = `aiq-result-${result.shareCode}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(blobUrl);
    } catch {
      const a = document.createElement("a");
      a.href = cardDownloadUrl;
      a.download = `aiq-result-${result.shareCode}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } finally {
      setDownloading(false);
    }
  };

  const handleShare = async () => {
    fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventName: "share_clicked",
        sessionId: result.sessionId,
        metadata: { channel: "share", shareCode: result.shareCode },
      }),
    }).catch(() => {});

    const text = buildShareText(result, challengeUrl);

    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: `AIQ ${result.rating} · ${result.rank}`,
          text,
          url: challengeUrl,
        });
        return;
      } catch {
        // Fall through to X / clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(challengeUrl);
      setSharedFeedback(true);
      setTimeout(() => setSharedFeedback(false), 2200);
    } catch {
      // Ignore clipboard failure
    }

    const xUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
    window.open(xUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-y-auto bg-[#051214]/80 p-3 sm:p-5 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Your AIQ Result Card"
    >
      <div className="my-auto flex w-full max-w-[430px] flex-col items-center">
        {/* Close button above card */}
        <div className="mb-2.5 flex w-full justify-end">
          <button
            type="button"
            onClick={onClose ?? onPlayAgain}
            aria-label="Close result card"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-[#0B1226]/90 text-slate-300 transition-colors hover:bg-white/15 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Exact shared React+CSS+SVG card */}
        <AIQResultCard
          result={result}
          hostLabel={hostLabel}
          onChallengeFriend={handleShare}
        />

        {/* Only 2 actions beneath the card: Save image & Share */}
        <div className="mt-4 grid w-full grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleSaveImage}
            disabled={downloading}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-[#0B1226]/90 px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-white/15 disabled:opacity-60"
          >
            {downloading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            {downloading ? "Rendering..." : "Save image"}
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#C5F36B] px-4 py-3 text-sm font-extrabold text-[#07111F] transition-transform hover:scale-[1.02] active:scale-[0.98]"
          >
            {sharedFeedback ? (
              <>
                <Check className="h-4 w-4" />
                Link copied
              </>
            ) : (
              <>
                <Share2 className="h-4 w-4" />
                Share
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
