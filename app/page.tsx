import { Suspense } from "react";
import { connection } from "next/server";
import { TopNav } from "@/components/layout/top-nav";
import { Footer } from "@/components/layout/footer";
import { HomeClient } from "@/components/home/home-client";
import { getPlatformAggregateStats } from "@/features/game/services/game-service";

async function HomeStatsWrapper() {
  await connection();
  const stats = await getPlatformAggregateStats();
  return <HomeClient stats={stats} />;
}

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <TopNav activeRoute="home" />
      <Suspense
        fallback={
          <HomeClient
            stats={{
              totalCompletedRounds: 0,
              averageAccuracy: 0,
              highestAiq: 0,
              eligiblePlayers: 0,
            }}
          />
        }
      >
        <HomeStatsWrapper />
      </Suspense>
      <Footer />
    </div>
  );
}
