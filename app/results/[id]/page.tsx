import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, RotateCcw } from "lucide-react";
import { TopNav } from "@/components/layout/top-nav";
import { Footer } from "@/components/layout/footer";
import { ResultCardModal } from "@/components/results/result-card-modal";
import { getShareResultByCode } from "@/features/results/services/result-service";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const result = await getShareResultByCode(id);
  if (!result) {
    return { title: "Result Not Found" };
  }

  const ogImageUrl = `/api/results/${result.shareCode}/card?variant=og`;
  const title = `${result.playerAlias} scored ${result.rating} AIQ — ${result.rank}`;
  const description = `${result.statement} (${result.accuracy}% accuracy). Think you can tell what's real?`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [{ url: ogImageUrl, width: 1200, height: 675, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

async function ResultContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const result = await getShareResultByCode(id);
  if (!result) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-12 text-center">
      <h1 className="font-display-chunky text-3xl sm:text-4xl uppercase">
        Round Complete
      </h1>
      <p className="mt-2 text-sm sm:text-base font-bold text-[#245C4B]">
        {result.playerAlias} finished with {result.rating} AIQ ({result.accuracy}% accuracy).
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/play"
          className="tactile-pill inline-flex items-center gap-2 rounded-full bg-[#FAFF8B] px-6 py-3 text-sm font-extrabold uppercase"
        >
          <RotateCcw className="h-4 w-4" />
          Play Another Round
        </Link>
        <Link
          href={`/challenge/${result.shareCode}`}
          className="tactile-pill inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-extrabold uppercase"
        >
          Challenge Link
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Single clean popup card matching reference */}
      <ResultCardModal result={result} />
    </div>
  );
}

export default function ResultPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-[#72F2A1]">
      <TopNav activeRoute="results" />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="py-24 text-center font-display-chunky text-2xl uppercase">
              Loading Scorecard...
            </div>
          }
        >
          <ResultContent params={params} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
