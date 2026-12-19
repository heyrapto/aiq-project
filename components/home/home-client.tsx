"use client";

import Link from "next/link";
import { useEffect } from "react";
import { ArrowRight, Eye, FileText, Sparkles, Trophy, Zap } from "lucide-react";
import { AiqMascot } from "@/components/layout/aiq-mascot";

interface PlatformStats {
  totalCompletedRounds: number;
  averageAccuracy: number;
  highestAiq: number;
  eligiblePlayers: number;
}

export function HomeClient({ stats }: { stats: PlatformStats }) {
  useEffect(() => {
    fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventName: "homepage_viewed" }),
    }).catch(() => {});
  }, []);

  const hasLiveStats = stats.totalCompletedRounds >= 5;

  return (
    <main className="flex-1">
      {/* HERO BAND */}
      <section className="relative overflow-hidden bg-[#72F2A1] px-4 pb-14 pt-8 sm:px-6 sm:pb-24 sm:pt-14">
        <div className="mx-auto max-w-5xl text-center">
          <p className="font-script-note text-2xl sm:text-3xl text-[#053D2E]">
            think you&apos;ve got a good eye?
          </p>

          <h1 className="font-display-chunky mt-3 text-[2.25rem] leading-[0.98] tracking-tight text-[#053D2E] uppercase sm:text-[4.5rem] md:text-[5.5rem]">
            CAN YOU TELL
            <br />
            WHAT&apos;S REAL?
          </h1>

          <p className="mx-auto mt-5 max-w-lg text-sm sm:text-lg font-bold leading-relaxed text-[#053D2E]/90">
            Photos and writing made by people or AI. Can you tell the difference?
            15 questions, no sign-up, about two minutes.
          </p>

          {/* Single Unified Play CTA */}
          <div className="mt-8 flex justify-center">
            <div className="relative inline-block">
              <Link
                href="/play"
                className="tactile-pill inline-flex items-center justify-center gap-2.5 rounded-full bg-[#FAFF8B] px-8 py-4 text-base sm:text-lg font-extrabold uppercase tracking-wide text-[#053D2E]"
              >
                Start Playing
                <ArrowRight className="h-5 w-5" />
              </Link>
              <span className="pointer-events-none absolute -bottom-3 -right-3 rotate-[-6deg] rounded-md border-2 border-[#053D2E] bg-[#FAF8F1] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#053D2E]">
                15 QUESTIONS
              </span>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-[#053D2E]/85">
            <span className="rounded-full border border-[#053D2E]/30 bg-white/40 px-3 py-1">
              Photos + Writing
            </span>
            <span className="rounded-full border border-[#053D2E]/30 bg-white/40 px-3 py-1">
              Starts at 100 AIQ
            </span>
            <span className="rounded-full border border-[#053D2E]/30 bg-white/40 px-3 py-1">
              Instant Scorecard
            </span>
          </div>
        </div>
      </section>

      {/* MASCOT & ARCH CARD SHOWCASE BAND */}
      <section className="bg-[#FAF8F1] px-4 pt-10 sm:px-6 sm:pt-16">
        <div className="mx-auto max-w-5xl text-center">
          <div className="flex items-center justify-center gap-2 sm:gap-3">
            <span className="tactile-pill -rotate-6 inline-flex h-12 w-12 sm:h-16 sm:w-16 items-center justify-center rounded-2xl bg-[#FF9F43]">
              <Eye className="h-6 w-6 sm:h-8 sm:w-8 text-[#053D2E]" />
            </span>
            <span className="tactile-pill -rotate-2 inline-flex h-12 w-12 sm:h-16 sm:w-16 items-center justify-center rounded-2xl bg-[#4C8DFF]">
              <Sparkles className="h-6 w-6 sm:h-8 sm:w-8 text-white" />
            </span>
            <span className="tactile-pill rotate-3 inline-flex h-12 w-12 sm:h-16 sm:w-16 items-center justify-center rounded-2xl bg-[#FF5D78]">
              <FileText className="h-6 w-6 sm:h-8 sm:w-8 text-white" />
            </span>
            <span className="tactile-pill rotate-6 inline-flex h-12 w-12 sm:h-16 sm:w-16 items-center justify-center rounded-2xl bg-[#E5B8FF]">
              <Trophy className="h-6 w-6 sm:h-8 sm:w-8 text-[#053D2E]" />
            </span>
          </div>

          <div className="mx-auto -mt-3 inline-flex h-28 w-28 sm:h-36 sm:w-36 items-center justify-center rounded-3xl border-[3px] border-[#053D2E] bg-[#FFC9DB] shadow-[0_6px_0_#053D2E]">
            <AiqMascot className="h-20 w-20 sm:h-24 sm:w-24" />
          </div>
        </div>

        {/* Pink Rounded Container */}
        <div className="mx-auto mt-8 max-w-4xl rounded-t-[2rem] sm:rounded-t-[2.5rem] border-x-[2.5px] border-t-[2.5px] border-[#053D2E] bg-[#FFC9DB] px-4 py-10 sm:px-10 sm:py-14">
          <h2 className="font-display-chunky text-center text-2xl sm:text-4xl md:text-5xl uppercase leading-[1.02] text-[#053D2E]">
            ONE ROUND.
            <br />
            PHOTOS AND WRITING MIXED.
          </h2>

          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="tactile-card rounded-2xl bg-[#FAF8F1] p-5">
              <div className="font-display-chunky text-lg uppercase">
                Random Mix
              </div>
              <p className="mt-1.5 text-sm font-medium text-[#245C4B]">
                Every game shuffles a fresh batch of images and written passages so
                no two rounds feel the same.
              </p>
            </div>
            <div className="tactile-card rounded-2xl bg-[#FAF8F1] p-5">
              <div className="font-display-chunky text-lg uppercase">
                Real Sources
              </div>
              <p className="mt-1.5 text-sm font-medium text-[#245C4B]">
                Lock in your guess, then see who made it and check the original
                source.
              </p>
            </div>
            <div className="tactile-card rounded-2xl bg-[#FAF8F1] p-5">
              <div className="font-display-chunky text-lg uppercase">
                Bragging Rights
              </div>
              <p className="mt-1.5 text-sm font-medium text-[#245C4B]">
                Save your scorecard or send it to a friend. Can they beat your AIQ?
              </p>
            </div>
          </div>

          <div className="mt-8 text-center">
            <Link
              href="/play"
              className="tactile-pill inline-flex items-center justify-center gap-2 rounded-full bg-[#FAFF8B] px-7 py-3.5 text-sm sm:text-base font-extrabold uppercase"
            >
              Play 15 Questions
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* BUTTER YELLOW STATEMENT BAND */}
      <section className="border-t-[2.5px] border-[#053D2E] bg-[#FAFF8B] px-4 py-12 sm:px-6 sm:py-18">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="font-display-chunky text-xl leading-[1.08] uppercase text-[#053D2E] sm:text-4xl md:text-5xl">
            <span className="block">IT&apos;S GETTING HARDER TO TELL</span>
            <span className="mt-2 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
              <span className="inline-flex items-center gap-1 rounded-xl border-2 border-[#053D2E] bg-[#FFC9DB] px-2.5 py-1 text-sm align-middle shadow-[0_3px_0_#053D2E] sm:text-base">
                <Zap className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> HUMAN-MADE
              </span>
              <span className="text-sm sm:text-xl">OR</span>
              <span className="inline-flex items-center rounded-xl border-2 border-[#053D2E] bg-[#9EEBFF] px-2.5 py-1 text-sm align-middle shadow-[0_3px_0_#053D2E] sm:text-base">
                AI-MADE?
              </span>
            </span>
          </h2>

          <p className="font-script-note mt-4 text-xl sm:text-3xl text-[#053D2E]">
            Get your score. Challenge a friend. Run it back.
          </p>

          {hasLiveStats ? (
            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="tactile-card rounded-2xl bg-[#FAF8F1] p-4">
                <div className="text-[11px] font-extrabold uppercase text-[#245C4B]">
                  Rounds Played
                </div>
                <div className="font-display-chunky mt-1 text-2xl sm:text-3xl tabular-nums-strict">
                  {stats.totalCompletedRounds}
                </div>
              </div>
              <div className="tactile-card rounded-2xl bg-[#FAF8F1] p-4">
                <div className="text-[11px] font-extrabold uppercase text-[#245C4B]">
                  Avg Accuracy
                </div>
                <div className="font-display-chunky mt-1 text-2xl sm:text-3xl tabular-nums-strict">
                  {stats.averageAccuracy}%
                </div>
              </div>
              <div className="tactile-card rounded-2xl bg-[#FAF8F1] p-4">
                <div className="text-[11px] font-extrabold uppercase text-[#245C4B]">
                  Players
                </div>
                <div className="font-display-chunky mt-1 text-2xl sm:text-3xl tabular-nums-strict">
                  {stats.eligiblePlayers}
                </div>
              </div>
              <div className="tactile-card rounded-2xl bg-[#FAF8F1] p-4">
                <div className="text-[11px] font-extrabold uppercase text-[#245C4B]">
                  Top AIQ
                </div>
                <div className="font-display-chunky mt-1 text-2xl sm:text-3xl tabular-nums-strict">
                  {stats.highestAiq}
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-7 inline-flex items-center gap-2 rounded-full border-2 border-[#053D2E] bg-[#FAF8F1] px-4 py-2 text-xs font-extrabold uppercase tracking-wide">
              <Sparkles className="h-4 w-4 text-[#053D2E]" />
              Play a round to get on the board
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
