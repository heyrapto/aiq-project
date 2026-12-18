import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getShareResultByCode } from "@/features/results/services/result-service";
import { AIQOgCard, AIQResultCard } from "@/components/results/AIQResultCard";

async function ShareRenderContent({
  params,
  searchParams,
}: {
  params: Promise<{ shareCode: string }>;
  searchParams: Promise<{ variant?: string; host?: string }>;
}) {
  const { shareCode } = await params;
  const { variant, host } = await searchParams;
  const result = await getShareResultByCode(shareCode);

  if (!result) {
    notFound();
  }

  const hostLabel =
    host?.replace(/^https?:\/\//, "") ||
    (process.env.NEXT_PUBLIC_SITE_URL ?? "aiq.game").replace(/^https?:\/\//, "");

  if (variant === "og") {
    return (
      <div className="m-0 flex h-[675px] w-[1200px] items-center justify-center bg-[#080E1E] p-0">
        <AIQOgCard result={result} hostLabel={hostLabel} />
      </div>
    );
  }

  return (
    <div className="m-0 flex h-[768px] w-[512px] items-center justify-center bg-[#090F20] p-0">
      <AIQResultCard
        result={result}
        hostLabel={hostLabel}
        interactive={false}
        exportMode
      />
    </div>
  );
}

export default function ShareRenderPage({
  params,
  searchParams,
}: {
  params: Promise<{ shareCode: string }>;
  searchParams: Promise<{ variant?: string; host?: string }>;
}) {
  return (
    <div className="min-h-screen bg-[#090F20]">
      <Suspense fallback={null}>
        <ShareRenderContent params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
