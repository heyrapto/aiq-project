"use client";

import type { PublicShareResultDTO } from "@/features/results/services/result-service";
import { AIQHeader } from "./AIQHeader";
import { AIQHero } from "./AIQHero";
import { AIQStats } from "./AIQStats";
import { AIQTrophyBanner } from "./AIQTrophyBanner";
import { AIQFooter } from "./AIQFooter";
import { Starburst } from "@/components/illustrations/Starburst";
import { AIQOrbit } from "./AIQOrbit";
import { AIQScore } from "./AIQScore";
import { AIQPercentile } from "./AIQPercentile";
import { Trophy } from "@/components/illustrations/Trophy";

export function AIQResultCard({
  result,
  hostLabel = "aiq.game",
  interactive = true,
  onChallengeFriend,
  exportMode = false,
}: {
  result: PublicShareResultDTO;
  hostLabel?: string;
  interactive?: boolean;
  onChallengeFriend?: () => void;
  exportMode?: boolean;
}) {
  const topPercent = result.topPercent ?? 50;

  return (
    <div
      id={exportMode ? "aiq-export-card" : undefined}
      className={`relative overflow-hidden text-white ${
        exportMode
          ? "h-[768px] w-[512px] p-7 flex flex-col justify-between"
          : "w-full max-w-[430px] rounded-[26px] border border-white/15 p-5 sm:p-7 shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
      }`}
      style={{
        background:
          "linear-gradient(180deg, #090F20 0%, #0B1226 48%, #070C18 100%)",
      }}
    >
      {/* Layered background glows & decorative diagonal corner accents */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: [
            "radial-gradient(circle at 50% 44%, rgba(56, 98, 226, 0.25) 0%, transparent 56%)",
            "radial-gradient(circle at 12% 94%, rgba(114, 242, 161, 0.16) 0%, transparent 40%)",
            "radial-gradient(circle at 92% 92%, rgba(197, 243, 107, 0.22) 0%, transparent 38%)",
          ].join(", "),
        }}
      />

      {/* Top-left subtle diagonal slate accent */}
      <div
        className="pointer-events-none absolute -left-10 -top-10 h-28 w-44 -rotate-[38deg] bg-gradient-to-b from-[#334B7D]/25 to-transparent"
      />

      {/* Bottom-right crisp glowing lime corner accent */}
      <div
        className="pointer-events-none absolute -bottom-6 -right-6 h-20 w-28 -rotate-[38deg] bg-gradient-to-t from-[#C5F36B]/80 via-[#C5F36B]/30 to-transparent"
      />

      {/* 01 Header */}
      <AIQHeader shareCode={result.shareCode} interactive={interactive} />

      {/* 02 Headline + Curved Lime Underline */}
      <div className="relative z-10 mt-5 text-center px-2">
        <h2 className="font-sans text-[21px] sm:text-[24px] font-extrabold leading-[1.22] tracking-tight text-white">
          {result.statement}
        </h2>
        <svg
          viewBox="0 0 180 12"
          className="mx-auto mt-1.5 h-2.5 w-36 sm:w-44"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M4 9C56 2 124 2 176 9"
            stroke="#C5F36B"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* 03 Hero Panel */}
      <AIQHero
        rating={result.rating}
        rank={result.rank}
        topPercent={topPercent}
        achievementLabel={result.achievementLabel}
      />

      {/* 04 Statistics Grid */}
      <AIQStats
        accuracy={result.accuracy}
        visualAccuracy={result.visualAccuracy}
        textAccuracy={result.textAccuracy}
        correctCount={result.correctCount}
        totalQuestions={result.totalQuestions}
      />

      {/* 05 Trophy Banner */}
      <AIQTrophyBanner
        rating={result.rating}
        onChallengeFriend={onChallengeFriend}
        interactive={interactive}
      />

      {/* 06 Footer */}
      <AIQFooter
        shareCode={result.shareCode}
        hostLabel={hostLabel}
        interactive={interactive}
      />
    </div>
  );
}

/**
 * Dedicated 1200 x 675 X/OpenGraph adaptation using the exact same tokens & illustrations.
 */
export function AIQOgCard({
  result,
  hostLabel = "aiq.game",
}: {
  result: PublicShareResultDTO;
  hostLabel?: string;
}) {
  const topPercent = result.topPercent ?? 50;

  return (
    <div
      id="aiq-og-card"
      className="relative flex h-[675px] w-[1200px] flex-col justify-between overflow-hidden px-14 py-11 text-white"
      style={{
        background:
          "linear-gradient(135deg, #080E1E 0%, #0D152C 55%, #070B16 100%)",
      }}
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: [
            "radial-gradient(circle at 30% 52%, rgba(56, 98, 226, 0.28) 0%, transparent 52%)",
            "radial-gradient(circle at 88% 88%, rgba(197, 243, 107, 0.24) 0%, transparent 38%)",
          ].join(", "),
        }}
      />
      <div className="pointer-events-none absolute -bottom-8 -right-8 h-28 w-40 -rotate-[38deg] bg-gradient-to-t from-[#C5F36B]/80 via-[#C5F36B]/25 to-transparent" />

      {/* Top Row */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="inline-flex items-start">
          <span className="font-display-chunky text-[36px] leading-none text-white">
            AIQ
          </span>
          <Starburst className="ml-1 -mt-1 h-4 w-4" color="#C5F36B" />
        </div>
        <div className="rounded-xl border border-white/15 bg-[#0D1528]/80 px-4 py-2 font-mono text-sm font-bold text-slate-300">
          {`#${result.shareCode}`}
        </div>
      </div>

      {/* Middle Split: Left Hero Orbit + Right Headline & Stats */}
      <div className="relative z-10 grid grid-cols-12 items-center gap-10">
        <div className="col-span-5 relative px-2">
          <AIQOrbit />
          <div
            className="relative z-10 rounded-[26px] border border-[#6879D0]/35 px-6 pb-8 pt-9 text-center"
            style={{
              background:
                "linear-gradient(155deg, rgba(22,30,66,0.92) 0%, rgba(12,18,42,0.96) 55%, rgba(25,33,72,0.88) 100%)",
            }}
          >
            <div className="absolute -top-4 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#4A558F]/60 bg-[#0B1124] px-4 py-1 text-xs font-extrabold">
              <span className="text-white">Top {topPercent}%</span>
              <span className="mx-1.5 text-white/35">·</span>
              <span className="text-[#C5F36B]">{result.rank}</span>
            </div>
            <AIQPercentile topPercent={topPercent} />
            <AIQScore rating={result.rating} />
            <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-[#6C75D9]/50 bg-[#2E2D69] px-4 py-1 text-xs font-bold text-white">
              {`AIQ: ${result.achievementLabel}`}
            </div>
          </div>
        </div>

        <div className="col-span-7 flex flex-col justify-between gap-6">
          <div>
            <h2 className="text-[34px] font-extrabold leading-tight text-white">
              {result.statement}
            </h2>
            <svg viewBox="0 0 180 12" className="mt-2 h-3 w-48" fill="none">
              <path
                d="M4 9C56 2 124 2 176 9"
                stroke="#C5F36B"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <AIQStats
            accuracy={result.accuracy}
            visualAccuracy={result.visualAccuracy}
            textAccuracy={result.textAccuracy}
            correctCount={result.correctCount}
            totalQuestions={result.totalQuestions}
          />
        </div>
      </div>

      {/* Bottom Trophy Banner */}
      <div className="relative z-10 flex items-center justify-between rounded-2xl border border-white/10 bg-[#0C1327]/90 px-6 py-3.5">
        <div className="flex items-center gap-3.5">
          <Trophy className="h-12 w-12" />
          <div>
            <div className="text-base font-bold text-white">
              This brings you to an AIQ of{" "}
              <span className="text-[#C5F36B]">{result.rating}</span>
            </div>
            <div className="text-xs text-slate-400">Can you tell what&apos;s real?</div>
          </div>
        </div>

        <div className="text-sm font-bold text-[#C5F36B]">
          {`${hostLabel}/challenge/${result.shareCode}`}
        </div>
      </div>
    </div>
  );
}
