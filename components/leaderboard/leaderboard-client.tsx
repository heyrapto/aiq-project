"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Eye, FileText, Flame, Trophy } from "lucide-react";
import type {
  LeaderboardEntryDTO,
  LeaderboardTab,
} from "@/features/leaderboard/services/leaderboard-service";
import { getScoreTierStyles } from "@/features/aiq/ranking";
import { AiqMascot } from "@/components/layout/aiq-mascot";

interface LeaderboardPayload {
  tab: LeaderboardTab;
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  entries: LeaderboardEntryDTO[];
}

const AVATAR_VARIANTS = ["forest", "pink", "blue", "coral"] as const;

function getAvatarVariant(alias: string) {
  let hash = 0;
  for (let index = 0; index < alias.length; index += 1) {
    hash = (hash * 31 + alias.charCodeAt(index)) >>> 0;
  }
  return AVATAR_VARIANTS[hash % AVATAR_VARIANTS.length];
}

function LeaderboardAvatar({ alias }: { alias: string }) {
  return (
    <span
      aria-hidden="true"
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-[#053D2E] bg-white"
    >
      <AiqMascot
        className="h-6 w-6"
        variant={getAvatarVariant(alias)}
      />
    </span>
  );
}

export function LeaderboardClient({
  initialData,
}: {
  initialData: LeaderboardPayload;
}) {
  const [data, setData] = useState<LeaderboardPayload>(initialData);
  const [tab, setTab] = useState<LeaderboardTab>(initialData.tab);
  const [page, setPage] = useState<number>(initialData.page);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventName: "leaderboard_viewed" }),
    }).catch(() => {});
  }, []);

  const fetchTab = useCallback(async (nextTab: LeaderboardTab, nextPage: number) => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/leaderboard?tab=${nextTab}&page=${nextPage}`,
        { cache: "no-store" }
      );
      if (res.ok) {
        const json = (await res.json()) as LeaderboardPayload;
        setData(json);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const selectTab = (nextTab: LeaderboardTab) => {
    setTab(nextTab);
    setPage(1);
    fetchTab(nextTab, 1);
  };

  const changePage = (nextPage: number) => {
    setPage(nextPage);
    fetchTab(tab, nextPage);
  };

  const getScoreValue = (entry: LeaderboardEntryDTO) => {
    if (tab === "visual") return entry.visualRating;
    if (tab === "text") return entry.textRating;
    return entry.rating;
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="text-center">
        <span className="font-script-note text-2xl sm:text-3xl text-[#053D2E]">
          anonymous global standings
        </span>
        <h1 className="font-display-chunky mt-2 flex flex-wrap items-center justify-center gap-2.5 text-3xl sm:text-5xl md:text-6xl uppercase">
          <span>AIQ</span>
          <span className="inline-block rounded-2xl border-[2.5px] border-[#053D2E] bg-[#053D2E] px-4 py-1 text-[#FAFF8B] shadow-[0_4px_0_#02261C]">
            LEADERBOARD
          </span>
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-xs sm:text-base font-bold text-[#053D2E]/85">
          Ranked strictly by server-verified AIQ ratings. Only players who have
          finished at least one full round appear here.
        </p>
      </div>

      {/* Category Tabs */}
      <div className="mt-6 sm:mt-8 flex flex-wrap items-center justify-center gap-2">
        {(
          [
            { id: "top", label: "Top AIQ", icon: Trophy },
            { id: "text", label: "Text", icon: FileText },
            { id: "visual", label: "Visual", icon: Eye },
            { id: "improved", label: "Improved", icon: Flame },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => selectTab(t.id)}
              className={`tactile-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 sm:px-5 sm:py-2.5 text-xs sm:text-sm font-extrabold uppercase ${
                active ? "bg-[#FAFF8B]" : "bg-[#FAF8F1]"
              }`}
            >
              <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Standings Card */}
      <div className="tactile-card mt-6 overflow-hidden rounded-3xl bg-[#FAF8F1]">
        {data.entries.length === 0 ? (
          <div className="p-8 sm:p-10 text-center">
            <h2 className="font-display-chunky text-2xl uppercase">
              Rankings Are Wide Open
            </h2>
            <p className="mt-2 text-sm font-semibold text-[#245C4B]">
              No completed rounds in this category yet. Finish a 15-question
              challenge to claim the #1 spot!
            </p>
            <div className="mt-6 flex justify-center">
              <Link
                href="/play"
                className="tactile-pill rounded-full bg-[#FAFF8B] px-7 py-3 text-sm font-extrabold uppercase"
              >
                Start Playing
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Mobile Compact Card List */}
            <div className={`divide-y-2 divide-[#053D2E]/10 sm:hidden ${loading ? "opacity-50" : ""}`}>
              {data.entries.map((entry) => {
                const scoreVal = getScoreValue(entry);
                const styles = getScoreTierStyles(scoreVal);
                const metric =
                  tab === "improved"
                    ? `${entry.improvementDelta >= 0 ? "+" : ""}${entry.improvementDelta}`
                    : scoreVal;

                const deltaColor =
                  tab === "improved"
                    ? entry.improvementDelta >= 0
                      ? "text-[#047857]"
                      : "text-[#BE123C]"
                    : styles.lightText;

                return (
                  <div
                    key={`${entry.position}-${entry.alias}`}
                    className="flex items-center justify-between gap-3 px-4 py-3.5"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-display-chunky flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-[#053D2E] bg-white text-sm tabular-nums-strict">
                        {entry.position}
                      </span>
                      <LeaderboardAvatar alias={entry.alias} />
                      <div className="min-w-0">
                        <div className="truncate font-extrabold text-sm text-[#053D2E]">
                          {entry.alias}
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          <span
                            className={`rounded-full border border-[#053D2E] px-2 py-0.5 text-[10px] font-extrabold uppercase ${styles.badgeBg} ${styles.badgeText}`}
                          >
                            {entry.rank}
                          </span>
                          <span className="text-[11px] font-bold text-[#245C4B] tabular-nums-strict">
                            {entry.accuracy}% · {entry.totalRounds}r
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <div
                        className={`font-display-chunky text-2xl leading-none tabular-nums-strict ${deltaColor}`}
                      >
                        {metric}
                      </div>
                      <div className="mt-0.5 text-[10px] font-extrabold uppercase text-[#245C4B]">
                        {tab === "improved" ? "DELTA" : "AIQ"}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Full Table */}
            <div className="hidden overflow-x-auto sm:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b-2 border-[#053D2E] bg-[#FFC9DB] text-xs font-extrabold uppercase tracking-wider text-[#053D2E]">
                  <tr>
                    <th className="px-4 py-3.5">#</th>
                    <th className="px-4 py-3.5">Player</th>
                    <th className="px-4 py-3.5">Rank</th>
                    <th className="px-4 py-3.5 text-right">
                      {tab === "visual"
                        ? "Visual AIQ"
                        : tab === "text"
                        ? "Text AIQ"
                        : tab === "improved"
                        ? "Delta"
                        : "AIQ"}
                    </th>
                    <th className="px-4 py-3.5 text-right">Accuracy</th>
                    <th className="px-4 py-3.5 text-right">Rounds</th>
                  </tr>
                </thead>
                <tbody className={loading ? "opacity-50" : ""}>
                  {data.entries.map((entry) => {
                    const scoreVal = getScoreValue(entry);
                    const styles = getScoreTierStyles(scoreVal);
                    const metric =
                      tab === "improved"
                        ? `${entry.improvementDelta >= 0 ? "+" : ""}${entry.improvementDelta}`
                        : scoreVal;

                    const scoreColor =
                      tab === "improved"
                        ? entry.improvementDelta >= 0
                          ? "text-[#047857]"
                          : "text-[#BE123C]"
                        : styles.lightText;

                    return (
                      <tr
                        key={`${entry.position}-${entry.alias}`}
                        className="border-b border-[#053D2E]/15 last:border-b-0 hover:bg-[#FAFF8B]/30"
                      >
                        <td className="px-4 py-3.5 font-display-chunky text-base tabular-nums-strict text-[#053D2E]">
                          {entry.position}
                        </td>
                        <td className="px-4 py-2.5">
                          <div className="flex items-center gap-2.5 font-extrabold text-[#053D2E]">
                            <LeaderboardAvatar alias={entry.alias} />
                            <span>{entry.alias}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`rounded-full border border-[#053D2E] px-2.5 py-0.5 text-xs font-extrabold ${styles.badgeBg} ${styles.badgeText}`}
                          >
                            {entry.rank}
                          </span>
                        </td>
                        <td
                          className={`px-4 py-3.5 text-right font-display-chunky text-xl tabular-nums-strict ${scoreColor}`}
                        >
                          {metric}
                        </td>
                        <td
                          className={`px-4 py-3.5 text-right font-extrabold tabular-nums-strict ${
                            entry.accuracy >= 70
                              ? "text-[#047857]"
                              : entry.accuracy >= 50
                              ? "text-[#1D4ED8]"
                              : "text-[#BE123C]"
                          }`}
                        >
                          {entry.accuracy}%
                        </td>
                        <td className="px-4 py-3.5 text-right font-bold text-[#245C4B] tabular-nums-strict">
                          {entry.totalRounds}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}

        {data.totalPages > 1 && (
          <div className="flex items-center justify-between border-t-2 border-[#053D2E] bg-white px-4 py-3 text-xs font-extrabold uppercase">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => changePage(page - 1)}
              className="tactile-pill inline-flex items-center gap-1 rounded-full bg-[#FAF8F1] px-4 py-1.5 disabled:opacity-40"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            <span className="tabular-nums-strict">
              Page {page} of {data.totalPages}
            </span>
            <button
              type="button"
              disabled={page >= data.totalPages || loading}
              onClick={() => changePage(page + 1)}
              className="tactile-pill inline-flex items-center gap-1 rounded-full bg-[#FAF8F1] px-4 py-1.5 disabled:opacity-40"
            >
              Next
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
