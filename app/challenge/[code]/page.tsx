import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Swords } from "lucide-react";
import { TopNav } from "@/components/layout/top-nav";
import { Footer } from "@/components/layout/footer";
import { AiqMascot } from "@/components/layout/aiq-mascot";
import { getShareResultByCode } from "@/features/results/services/result-service";
import { ChallengeTracker } from "@/components/results/challenge-tracker";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  const result = await getShareResultByCode(code);
  if (!result) {
    return { title: "Challenge Not Found" };
  }

  const ogImageUrl = `/api/results/${result.shareCode}/card?variant=og`;
  const title = `${result.playerAlias}'s AIQ is ${result.rating}. Think you can beat it?`;
  const description = `Ranked "${result.rank}" with ${result.accuracy}% accuracy. Play 15 questions on AIQ with zero sign-up.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [{ url: ogImageUrl, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

async function ChallengeContent({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const result = await getShareResultByCode(code);
  if (!result) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-10 sm:py-16">
      <ChallengeTracker shareCode={result.shareCode} />

      <div className="tactile-card rounded-3xl bg-[#FAF8F1] p-6 sm:p-10 text-center">
        <div className="mx-auto inline-flex items-center gap-2 rounded-full border-2 border-[#053D2E] bg-[#FFC9DB] px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider">
          <Swords className="h-4 w-4" />
          Direct Challenge
        </div>

        <div className="mt-5 flex justify-center">
          <AiqMascot className="h-14 w-14 sm:h-16 sm:w-16" variant="pink" />
        </div>

        <h1 className="font-display-chunky mt-4 text-3xl sm:text-5xl uppercase leading-[1.0]">
          {result.playerAlias}&apos;s AIQ IS{" "}
          <span className="inline-block rounded-2xl border-2 border-[#053D2E] bg-[#FAFF8B] px-3 py-0.5 tabular-nums-strict">
            {result.rating}
          </span>
        </h1>

        <p className="font-script-note mt-3 text-2xl sm:text-3xl text-[#245C4B]">
          Think you can beat &ldquo;{result.rank}&rdquo;?
        </p>

        <div className="mt-6 grid grid-cols-3 gap-2.5 rounded-2xl border-2 border-[#053D2E] bg-white p-3.5 sm:p-4">
          <div>
            <div className="text-[11px] font-extrabold uppercase text-[#245C4B]">
              Accuracy
            </div>
            <div className="font-display-chunky text-lg tabular-nums-strict">
              {result.accuracy}%
            </div>
          </div>
          <div>
            <div className="text-[11px] font-extrabold uppercase text-[#245C4B]">
              Correct
            </div>
            <div className="font-display-chunky text-lg tabular-nums-strict">
              {result.correctCount}/{result.totalQuestions}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-extrabold uppercase text-[#245C4B]">
              Title
            </div>
            <div className="font-display-chunky text-sm sm:text-base truncate">
              {result.achievementLabel}
            </div>
          </div>
        </div>

        <div className="mt-7 flex justify-center">
          <Link
            href={`/play?challenge=${result.shareCode}`}
            className="tactile-pill inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-[#FAFF8B] px-8 py-4 text-sm sm:text-base font-extrabold uppercase"
          >
            Accept Challenge
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <p className="mt-5 text-xs font-semibold text-[#245C4B]">
          15 fresh mixed questions · No sign-up · Instant comparison
        </p>
      </div>
    </div>
  );
}

export default function ChallengePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-[#72F2A1]">
      <TopNav />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="py-24 text-center font-display-chunky text-2xl uppercase">
              Loading Challenge...
            </div>
          }
        >
          <ChallengeContent params={params} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
