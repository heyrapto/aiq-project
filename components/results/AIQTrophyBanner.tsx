"use client";

import { ArrowRight } from "lucide-react";
import { Trophy } from "@/components/illustrations/Trophy";

export function AIQTrophyBanner({
  rating,
  onChallengeFriend,
  interactive = true,
}: {
  rating: number;
  onChallengeFriend?: () => void;
  interactive?: boolean;
}) {
  return (
    <div className="relative z-10 mt-4 flex items-center justify-between gap-2.5 rounded-2xl border border-white/10 bg-[#0C1327]/90 px-3 py-2.5 sm:px-4 sm:py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
      <div className="flex items-center gap-2.5 min-w-0">
        <Trophy className="h-11 w-11 sm:h-12 sm:w-12 shrink-0" />
        <div className="min-w-0">
          <p className="text-xs sm:text-[13px] font-bold text-white leading-snug">
            This brings you to an AIQ of{" "}
            <span className="font-extrabold text-[#C5F36B] tabular-nums-strict">
              {rating}
            </span>
          </p>
          <p className="mt-0.5 text-[10px] sm:text-[11px] font-medium text-slate-400">
            Can you tell what&apos;s real?
          </p>
        </div>
      </div>

      {interactive ? (
        <button
          type="button"
          onClick={onChallengeFriend}
          className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-bold text-slate-200 transition-colors hover:text-white"
        >
          <span className="hidden xs:inline sm:inline">Challenge a friend</span>
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-white/15 bg-[#1E2647]">
            <ArrowRight className="h-3 w-3 text-white" />
          </span>
        </button>
      ) : (
        <div className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-bold text-slate-200">
          <span>Challenge a friend</span>
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-white/15 bg-[#1E2647]">
            <ArrowRight className="h-3 w-3 text-white" />
          </span>
        </div>
      )}
    </div>
  );
}
