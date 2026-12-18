import { Suspense } from "react";
import { GamePlayer } from "@/components/game/game-player";
import { getShareResultByCode } from "@/features/results/services/result-service";

async function PlayMixedContent({
  searchParams,
}: {
  searchParams: Promise<{ challenge?: string }>;
}) {
  const { challenge } = await searchParams;

  let challengerInfo: { alias: string; rating: number; rank: string } | null = null;
  if (challenge) {
    const share = await getShareResultByCode(challenge);
    if (share) {
      challengerInfo = {
        alias: share.playerAlias,
        rating: share.rating,
        rank: share.rank,
      };
    }
  }

  return (
    <GamePlayer
      mode="mixed"
      challengeCode={challenge}
      challengerInfo={challengerInfo}
    />
  );
}

export default function PlayPage({
  searchParams,
}: {
  searchParams: Promise<{ challenge?: string }>;
}) {
  return (
    <div className="min-h-screen bg-[#72F2A1]">
      <main>
        <Suspense
          fallback={
            <div className="py-24 text-center font-display-chunky text-2xl uppercase">
              Starting round...
            </div>
          }
        >
          <PlayMixedContent searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}
