import { Suspense } from "react";
import { notFound } from "next/navigation";
import { GamePlayer } from "@/components/game/game-player";
import { gameModeSchema } from "@/lib/validation/schemas";
import { getShareResultByCode } from "@/features/results/services/result-service";

async function PlayContent({
  params,
  searchParams,
}: {
  params: Promise<{ mode: string }>;
  searchParams: Promise<{ challenge?: string }>;
}) {
  const { mode: rawMode } = await params;
  const { challenge } = await searchParams;

  const parsedMode = gameModeSchema.safeParse(rawMode);
  if (!parsedMode.success) {
    notFound();
  }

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
      mode={parsedMode.data}
      challengeCode={challenge}
      challengerInfo={challengerInfo}
    />
  );
}

export default function PlayModePage({
  params,
  searchParams,
}: {
  params: Promise<{ mode: string }>;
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
          <PlayContent params={params} searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}
