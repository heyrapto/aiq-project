import { Crown, Star } from "lucide-react";
import { Starburst } from "@/components/illustrations/Starburst";
import { AIQOrbit } from "./AIQOrbit";
import { AIQScore } from "./AIQScore";
import { AIQPercentile } from "./AIQPercentile";

export function AIQHero({
  rating,
  rank,
  topPercent,
  achievementLabel,
}: {
  rating: number;
  rank: string;
  topPercent: number;
  achievementLabel: string;
}) {
  return (
    <div className="relative z-10 mt-6 mb-5 px-2">
      {/* Subtle tiny purple starburst outside top-right */}
      <Starburst
        className="pointer-events-none absolute -right-1 -top-3 z-20 h-4 w-4"
        color="#4C56A8"
        opacity={0.75}
      />

      {/* Sweeping neon orbit behind hero panel */}
      <AIQOrbit />

      {/* Main decorative hero container */}
      <div
        className="relative z-10 mx-auto rounded-[24px] border border-[#6879D0]/35 px-4 pb-7 pt-7 text-center shadow-[0_14px_40px_rgba(6,10,25,0.65)]"
        style={{
          background:
            "linear-gradient(155deg, rgba(22,30,66,0.92) 0%, rgba(12,18,42,0.96) 55%, rgba(25,33,72,0.88) 100%)",
          transform: "perspective(800px) rotateX(1deg) rotateY(-1deg)",
        }}
      >
        {/* Inner faint 4-point starburst watermark */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[24px]">
          <Starburst
            className="absolute -bottom-8 right-2 h-40 w-40"
            color="#3B4B8C"
            opacity={0.18}
          />
        </div>

        {/* Top overlapping rank pill */}
        <div className="absolute -top-4 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#4A558F]/60 bg-[#0B1124]/95 px-3.5 py-1 text-[11px] sm:text-xs font-extrabold shadow-[0_4px_14px_rgba(0,0,0,0.45)]">
            <Crown className="h-3.5 w-3.5 fill-[#FACC15] text-[#FACC15]" />
            <span className="text-white">Top {topPercent}%</span>
            <span className="text-white/35">·</span>
            <span className="text-[#C5F36B]">{rank}</span>
          </div>
        </div>

        {/* Floating TOP XX% sticker */}
        <AIQPercentile topPercent={topPercent} />

        {/* Glowing Score */}
        <AIQScore rating={rating} />

        {/* Bottom overlapping achievement badge */}
        <div className="absolute -bottom-3.5 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap">
          <div
            className="inline-flex items-center gap-1.5 rounded-full border border-[#6C75D9]/50 px-4 py-1 text-[11px] sm:text-xs font-bold text-white shadow-[0_4px_16px_rgba(79,70,229,0.4)]"
            style={{
              background:
                "linear-gradient(90deg, rgba(46,45,105,0.96) 0%, rgba(58,58,132,0.96) 100%)",
            }}
          >
            <Star className="h-3 w-3 fill-white text-white" />
            <span>AIQ: {achievementLabel}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
