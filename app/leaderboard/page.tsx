import { Suspense } from "react";
import type { Metadata } from "next";
import { TopNav } from "@/components/layout/top-nav";
import { Footer } from "@/components/layout/footer";
import { LeaderboardClient } from "@/components/leaderboard/leaderboard-client";
import { getLeaderboardEntries } from "@/features/leaderboard/services/leaderboard-service";

export const metadata: Metadata = {
  title: "Leaderboard",
  description: "Global anonymous AIQ standings across Text and Visual modes.",
};

async function LeaderboardContent() {
  const initialData = await getLeaderboardEntries({
    tab: "top",
    page: 1,
    pageSize: 20,
  });
  return <LeaderboardClient initialData={initialData} />;
}

export default function LeaderboardPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#72F2A1]">
      <TopNav activeRoute="leaderboard" />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="py-24 text-center font-display-chunky text-2xl uppercase">
              Loading Rankings...
            </div>
          }
        >
          <LeaderboardContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
