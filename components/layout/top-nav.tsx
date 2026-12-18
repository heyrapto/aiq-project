"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Award,
  Flame,
  Menu,
  Play,
  Sparkles,
  TrendingUp,
  UserCheck,
  X,
} from "lucide-react";
import { AiqMascot } from "./aiq-mascot";
import { getScoreTierStyles } from "@/features/aiq/ranking";

interface PlayerStatsResponse {
  initialized: boolean;
  alias: string;
  rating: number;
  visualRating: number;
  textRating: number;
  bestRating: number;
  xp: number;
  rank: string;
  rankTagline: string;
  totalRounds: number;
  overallAccuracy: number;
  visualAccuracy: number;
  textAccuracy: number;
  currentStreak: number;
  bestStreak: number;
  achievements: Array<{
    code: string;
    name: string;
    description: string;
    icon: string;
    earnedAt: string;
  }>;
  recentRounds: Array<{
    id: string;
    mode: "visual" | "text" | "mixed";
    finalRating: number | null;
    roundAccuracy: number | null;
    shareCode: string | null;
  }>;
}

export function TopNav({
  activeRoute,
  showHowToPlay = true,
}: {
  activeRoute?: "home" | "play" | "leaderboard" | "about" | "results";
  showHowToPlay?: boolean;
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [howToOpen, setHowToOpen] = useState(false);
  const [stats, setStats] = useState<PlayerStatsResponse | null>(null);
  const [loadingStats, setLoadingStats] = useState(false);

  const loadStats = async () => {
    setLoadingStats(true);
    try {
      const res = await fetch("/api/player/stats", { cache: "no-store" });
      if (res.ok) {
        setStats(await res.json());
      }
    } catch {
      // Ignore transient network errors
    } finally {
      setLoadingStats(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetch("/api/player/stats", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data) setStats(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const openStatsModal = () => {
    setMobileMenuOpen(false);
    setStatsOpen(true);
    loadStats();
  };

  const tierStyle = getScoreTierStyles(stats?.rating ?? 100);

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-[#72F2A1]/95 backdrop-blur-sm border-b-2 border-[#053D2E]/15">
        <div className="mx-auto grid max-w-6xl grid-cols-3 items-center px-4 py-2.5 sm:px-6 sm:py-3">
          {/* Left slot: Mobile Burger + Desktop Left Pills */}
          <div className="flex items-center justify-start gap-2">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              className="tactile-pill inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#FAF8F1] text-[#053D2E] sm:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>

            <div className="hidden sm:flex items-center gap-2.5">
              {showHowToPlay ? (
                <button
                  type="button"
                  onClick={() => setHowToOpen(true)}
                  className="tactile-pill whitespace-nowrap rounded-full bg-[#E5B8FF] px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wide text-[#053D2E]"
                >
                  How to Play
                </button>
              ) : null}
              <Link
                href="/about"
                className={`tactile-pill whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wide text-[#053D2E] ${
                  activeRoute === "about" ? "bg-[#FAFF8B]" : "bg-[#FFC9DB]"
                }`}
              >
                About
              </Link>
            </div>
          </div>

          {/* Center slot: Centered AIQ Logo */}
          <div className="flex justify-center">
            <Link
              href="/"
              aria-label="AIQ Home"
              className="flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 transition-transform hover:scale-105"
            >
              <AiqMascot className="h-7 w-7 sm:h-9 sm:w-9" />
              <span className="font-display-chunky text-xl sm:text-2xl tracking-tight text-[#053D2E]">
                AIQ
              </span>
            </Link>
          </div>

          {/* Right slot: Compact My AIQ on mobile + Ranks/My AIQ on desktop */}
          <div className="flex items-center justify-end gap-2.5">
            <Link
              href="/leaderboard"
              className={`hidden sm:inline-flex tactile-pill whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wide text-[#053D2E] ${
                activeRoute === "leaderboard" ? "bg-[#FAFF8B]" : "bg-[#8BF5B2]"
              }`}
            >
              Ranks
            </Link>
            <button
              type="button"
              onClick={openStatsModal}
              className="tactile-pill whitespace-nowrap rounded-full bg-[#9EEBFF] px-3 py-1.5 text-[11px] sm:px-3.5 sm:text-xs font-extrabold uppercase tracking-wide text-[#053D2E] tabular-nums-strict"
            >
              {stats?.initialized ? `AIQ ${stats.rating}` : "My AIQ"}
            </button>
          </div>
        </div>

        {/* Mobile Burger Drawer */}
        {mobileMenuOpen && (
          <div className="border-t-2 border-[#053D2E]/15 bg-[#FAF8F1] px-4 py-4 sm:hidden">
            <nav className="flex flex-col gap-2.5">
              <Link
                href="/play"
                onClick={() => setMobileMenuOpen(false)}
                className="tactile-pill flex items-center justify-center gap-2 rounded-2xl bg-[#FAFF8B] px-4 py-3 text-sm font-extrabold uppercase text-[#053D2E]"
              >
                <Play className="h-4 w-4" />
                Start Playing
              </Link>
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  href="/leaderboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="tactile-pill rounded-2xl bg-[#8BF5B2] px-4 py-2.5 text-center text-xs font-extrabold uppercase text-[#053D2E]"
                >
                  Ranks
                </Link>
                <Link
                  href="/about"
                  onClick={() => setMobileMenuOpen(false)}
                  className="tactile-pill rounded-2xl bg-[#FFC9DB] px-4 py-2.5 text-center text-xs font-extrabold uppercase text-[#053D2E]"
                >
                  About
                </Link>
              </div>
              {showHowToPlay && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setHowToOpen(true);
                  }}
                  className="tactile-pill rounded-2xl bg-[#E5B8FF] px-4 py-2.5 text-center text-xs font-extrabold uppercase text-[#053D2E]"
                >
                  How to Play
                </button>
              )}
            </nav>
          </div>
        )}
      </header>

      {/* How to Play Modal */}
      {howToOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#053D2E]/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="how-to-title"
        >
          <div className="tactile-card relative w-full max-w-lg rounded-3xl bg-[#FAF8F1] p-5 sm:p-8 text-[#053D2E]">
            <button
              type="button"
              onClick={() => setHowToOpen(false)}
              aria-label="Close"
              className="tactile-pill absolute right-4 top-4 rounded-full bg-[#FFC9DB] p-2"
            >
              <X className="h-4 w-4" />
            </button>

            <span className="font-script-note text-2xl text-[#245C4B]">
              quick rules
            </span>
            <h2
              id="how-to-title"
              className="font-display-chunky mt-1 text-2xl sm:text-3xl uppercase leading-none"
            >
              How AIQ Works
            </h2>

            <ol className="mt-5 space-y-3 text-sm font-medium leading-relaxed">
              <li className="flex gap-3 rounded-2xl border-2 border-[#053D2E] bg-white p-3.5">
                <span className="font-display-chunky flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FAFF8B] border-2 border-[#053D2E] text-sm">
                  1
                </span>
                <span>
                  Hit <strong>Start Playing</strong>. Each round deals a random mix
                  of <strong>15 real &amp; AI images and text passages</strong>—no
                  sign-up needed.
                </span>
              </li>
              <li className="flex gap-3 rounded-2xl border-2 border-[#053D2E] bg-white p-3.5">
                <span className="font-display-chunky flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FFC9DB] border-2 border-[#053D2E] text-sm">
                  2
                </span>
                <span>
                  Call whether each item is <strong>Human</strong> or{" "}
                  <strong>AI</strong> (or Skip if unsure). After every guess, you
                  get the real source and why.
                </span>
              </li>
              <li className="flex gap-3 rounded-2xl border-2 border-[#053D2E] bg-white p-3.5">
                <span className="font-display-chunky flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#9EEBFF] border-2 border-[#053D2E] text-sm">
                  3
                </span>
                <span>
                  Everyone starts at <strong>100 AIQ</strong>. Tough calls move your
                  rating more; skips stay neutral. Save or share your scorecard at
                  the end.
                </span>
              </li>
            </ol>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setHowToOpen(false)}
                className="tactile-pill rounded-full bg-[#FAFF8B] px-6 py-2.5 text-sm font-extrabold uppercase"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Personal Anonymous Stats Modal */}
      {statsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#053D2E]/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="my-aiq-title"
        >
          <div className="tactile-card relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-[#FAF8F1] p-5 sm:p-8 text-[#053D2E]">
            <button
              type="button"
              onClick={() => setStatsOpen(false)}
              aria-label="Close"
              className="tactile-pill absolute right-4 top-4 rounded-full bg-[#FFC9DB] p-2"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-3 pr-8">
              <AiqMascot className="h-10 w-10 sm:h-11 sm:w-11 shrink-0" variant="pink" />
              <div className="min-w-0">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#245C4B]">
                  Player Card
                </p>
                <h2
                  id="my-aiq-title"
                  className="font-display-chunky truncate text-xl sm:text-2xl uppercase leading-tight"
                >
                  {stats?.alias ?? "Loading..."}
                </h2>
              </div>
            </div>

            {loadingStats && !stats ? (
              <p className="mt-6 text-sm font-semibold text-[#245C4B]">
                Loading your stats...
              </p>
            ) : stats ? (
              <div className="mt-5 space-y-4">
                <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                  <div className="rounded-2xl border-2 border-[#053D2E] bg-[#FAFF8B] p-2.5 sm:p-3 text-center">
                    <div className="text-[10px] sm:text-[11px] font-extrabold uppercase text-[#245C4B]">
                      AIQ
                    </div>
                    <div
                      className={`font-display-chunky text-2xl sm:text-3xl tabular-nums-strict ${tierStyle.lightText}`}
                    >
                      {stats.rating}
                    </div>
                  </div>
                  <div className="rounded-2xl border-2 border-[#053D2E] bg-white p-2.5 sm:p-3 text-center">
                    <div className="text-[10px] sm:text-[11px] font-extrabold uppercase text-[#245C4B]">
                      Best
                    </div>
                    <div className="font-display-chunky text-2xl sm:text-3xl tabular-nums-strict text-[#047857]">
                      {stats.bestRating}
                    </div>
                  </div>
                  <div className="rounded-2xl border-2 border-[#053D2E] bg-white p-2.5 sm:p-3 text-center">
                    <div className="text-[10px] sm:text-[11px] font-extrabold uppercase text-[#245C4B]">
                      Accuracy
                    </div>
                    <div className="font-display-chunky text-2xl sm:text-3xl tabular-nums-strict text-[#1D4ED8]">
                      {stats.overallAccuracy}%
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border-2 border-[#053D2E] bg-white p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border border-[#053D2E] px-2.5 py-0.5 text-xs font-extrabold uppercase ${tierStyle.badgeBg} ${tierStyle.badgeText}`}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      {stats.rank}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#245C4B] tabular-nums-strict">
                      <Flame className="h-3.5 w-3.5 text-[#FF5D78]" />
                      Streak {stats.currentStreak} · {stats.xp} XP
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-[#245C4B]">{stats.rankTagline}</p>

                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs font-bold">
                    <div className="rounded-xl bg-[#FAF8F1] border border-[#053D2E]/20 px-3 py-2">
                      Visual: {stats.visualRating} ({stats.visualAccuracy}%)
                    </div>
                    <div className="rounded-xl bg-[#FAF8F1] border border-[#053D2E]/20 px-3 py-2">
                      Text: {stats.textRating} ({stats.textAccuracy}%)
                    </div>
                  </div>
                </div>

                {stats.achievements.length > 0 && (
                  <div>
                    <h3 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#245C4B]">
                      <Award className="h-4 w-4" /> Badges ({stats.achievements.length})
                    </h3>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {stats.achievements.map((a) => (
                        <span
                          key={a.code}
                          title={a.description}
                          className="rounded-full border-2 border-[#053D2E] bg-[#E5B8FF] px-3 py-1 text-xs font-bold"
                        >
                          {a.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {stats.recentRounds.length > 0 && (
                  <div>
                    <h3 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#245C4B]">
                      <TrendingUp className="h-4 w-4" /> Recent Rounds
                    </h3>
                    <div className="mt-2 space-y-2">
                      {stats.recentRounds.slice(0, 4).map((r) => (
                        <Link
                          key={r.id}
                          href={r.shareCode ? `/results/${r.shareCode}` : "/"}
                          onClick={() => setStatsOpen(false)}
                          className="flex items-center justify-between rounded-xl border-2 border-[#053D2E] bg-white px-3.5 py-2 text-xs sm:text-sm font-bold hover:bg-[#FAFF8B]/40"
                        >
                          <span className="uppercase">{r.mode} Round</span>
                          <span className="tabular-nums-strict">
                            {r.finalRating ?? stats.rating} AIQ ·{" "}
                            {r.roundAccuracy ?? 0}%
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-2 rounded-2xl bg-[#9EEBFF]/40 border border-[#053D2E]/30 p-3 text-xs text-[#245C4B]">
                  <UserCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#053D2E]" />
                  <span>
                    Saved via a signed cookie in this browser. Clearing cookies
                    starts a fresh anonymous alias.
                  </span>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </>
  );
}
