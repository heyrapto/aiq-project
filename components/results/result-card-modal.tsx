"use client";

import { useEffect, useState } from "react";
import confetti from "canvas-confetti";
import { Check, Download, Share2, X } from "lucide-react";
import type { PublicShareResultDTO } from "@/features/results/services/result-service";
import { getScoreTierStyles } from "@/features/aiq/ranking";
import { AiqMascot } from "@/components/layout/aiq-mascot";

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

  const challengeUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/challenge/${result.shareCode}`
      : `/challenge/${result.shareCode}`;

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
        colors: ["#72F2A1", "#FAFF8B", "#FFC9DB", "#9EEBFF", "#053D2E"],
      });
    }
  }, [result.accuracy, result.rating, result.sessionId, result.shareCode]);

  const handleSaveImage = () => {
    fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventName: "share_clicked",
        sessionId: result.sessionId,
        metadata: { channel: "save_image", shareCode: result.shareCode },
      }),
    }).catch(() => {});

    const a = document.createElement("a");
    a.href = cardDownloadUrl;
    a.download = `aiq-result-${result.shareCode}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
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

  const delta = result.rating - result.previousRating;
  const deltaText = delta >= 0 ? `+${delta}` : `${delta}`;
  const tierStyles = getScoreTierStyles(result.rating);
  const topStandText =
    result.topPercent !== null ? `Top ${result.topPercent}%` : "Ranked";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#053D2E]/70 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Your AIQ Result Card"
    >
      {/* Portrait Card (~3:4 aspect matching ref/) */}
      <div className="relative flex min-h-[500px] sm:min-h-[530px] w-full max-w-[380px] flex-col justify-between rounded-[2rem] border-2 border-white/10 bg-[#0A0B0F] p-6 sm:p-7 text-[#F7F8FA] shadow-[0_20px_50px_rgba(0,0,0,0.55)]">
        {/* Top Section */}
        <div>
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-2.5 py-1">
              <AiqMascot className="h-4 w-4" variant="pink" />
              <span className="font-display-chunky text-xs tracking-wide text-white/90">
                AIQ
              </span>
            </div>

            <button
              type="button"
              onClick={onClose ?? onPlayAgain}
              aria-label="Close result card"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#9CA3AF] transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Statement */}
          <p className="mt-5 text-sm sm:text-base font-medium leading-snug text-[#9CA3AF]">
            {result.statement}
          </p>

          {/* Standing & Gen Z Rank */}
          <div className="mt-5 flex flex-wrap items-center gap-2 text-xs sm:text-sm font-extrabold tracking-wide">
            <span className={tierStyles.darkText}>{topStandText}</span>
            <span className="text-white/30">·</span>
            <span className="text-[#F5C542]">{result.rank}</span>
          </div>

          {/* Giant AIQ Score */}
          <div className="mt-1 flex items-baseline gap-1.5">
            <span
              className={`font-display-chunky text-6xl sm:text-[4.4rem] leading-none tracking-tight tabular-nums-strict ${tierStyles.darkText}`}
            >
              {result.rating}
            </span>
            <span className="font-display-chunky text-3xl sm:text-4xl text-[#5E6675] tabular-nums-strict">
              /200
            </span>
            <span
              className={`ml-auto rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-extrabold tabular-nums-strict ${
                delta >= 0 ? "text-[#72F2A1]" : "text-[#FF657A]"
              }`}
            >
              {deltaText}
            </span>
          </div>

          {/* Clean 4-column breakdown */}
          <div className="mt-7 grid grid-cols-4 gap-2 text-center">
            <div>
              <div className="text-[11px] font-bold text-[#6E7687]">Round</div>
              <div className="mt-1 text-lg sm:text-xl font-extrabold text-white tabular-nums-strict">
                {result.accuracy}%
              </div>
            </div>
            <div>
              <div className="text-[11px] font-bold text-[#6E7687]">Visual</div>
              <div className="mt-1 text-lg sm:text-xl font-extrabold text-white tabular-nums-strict">
                {result.visualAccuracy}%
              </div>
            </div>
            <div>
              <div className="text-[11px] font-bold text-[#6E7687]">Text</div>
              <div className="mt-1 text-lg sm:text-xl font-extrabold text-white tabular-nums-strict">
                {result.textAccuracy}%
              </div>
            </div>
            <div>
              <div className="text-[11px] font-bold text-[#6E7687]">Score</div>
              <div className="mt-1 text-lg sm:text-xl font-extrabold text-white tabular-nums-strict">
                {result.correctCount}/{result.totalQuestions}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section with breathing room like ref/ */}
        <div className="mt-10">
          {/* Explicit "This brings you to an AIQ of ..." line right before underline */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-3 text-xs sm:text-sm">
            <span className="font-semibold text-[#CBD5E1]">
              This brings you to an AIQ of{" "}
              <strong className={`font-extrabold ${tierStyles.darkText}`}>
                {result.rating}
              </strong>
            </span>
            <span className="text-[11px] font-bold text-[#6E7687]">
              {result.playerAlias}
            </span>
          </div>

          {/* Watermark */}
          <div className="mt-2.5 flex items-center justify-between text-[10px] font-bold tracking-wider text-white/35 uppercase">
            <span>Can you tell what&apos;s real?</span>
            <span>aiq.game/{result.shareCode}</span>
          </div>

          {/* ONLY 2 Bottom Actions: Save Image + Share */}
          <div className="mt-5 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleSaveImage}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-transparent px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-white/10"
            >
              <Download className="h-4 w-4" />
              Save image
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-4 py-3 text-sm font-extrabold text-[#0B0D12] transition-transform hover:scale-[1.02] active:scale-[0.98]"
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
    </div>
  );
}
