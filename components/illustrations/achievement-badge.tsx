import {
  Crown,
  Eye,
  Flame,
  Heart,
  Radar,
  Sparkles,
  TrendingUp,
  Trophy,
  Zap,
  type LucideIcon,
} from "lucide-react";

const badgeIcons: Record<string, LucideIcon> = {
  Zap,
  Crown,
  Flame,
  Heart,
  Radar,
  TrendingUp,
  Eye,
  Sparkles,
  Trophy,
};

const badgePalettes: Record<string, { tile: string; ink: string; ring: string }> = {
  first_blood: { tile: "bg-[#FAFF8B]", ink: "text-[#C2410C]", ring: "border-[#F97316]/60" },
  perfect_round: { tile: "bg-[#FFE08A]", ink: "text-[#9A6700]", ring: "border-[#F59E0B]/60" },
  no_hesitation: { tile: "bg-[#FFC9DB]", ink: "text-[#BE123C]", ring: "border-[#F43F5E]/60" },
  human_whisperer: { tile: "bg-[#FFB7C7]", ink: "text-[#BE123C]", ring: "border-[#FB7185]/60" },
  machine_hunter: { tile: "bg-[#9EEBFF]", ink: "text-[#0369A1]", ring: "border-[#38BDF8]/60" },
  comeback_kid: { tile: "bg-[#8BF5B2]", ink: "text-[#047857]", ring: "border-[#22C55E]/60" },
  pattern_hunter: { tile: "bg-[#B9C9FF]", ink: "text-[#4338CA]", ring: "border-[#818CF8]/60" },
  the_oracle: { tile: "bg-[#E5B8FF]", ink: "text-[#7E22CE]", ring: "border-[#C084FC]/60" },
  the_chad: { tile: "bg-[#FFD58A]", ink: "text-[#92400E]", ring: "border-[#F59E0B]/60" },
};

function BadgeMotif({ code }: { code: string }) {
  switch (code) {
    case "first_blood":
      return (
        <>
          <path d="M8 36h10l7-9m39 9H54l-7 9" />
          <circle cx="10" cy="36" r="2" />
          <circle cx="62" cy="36" r="2" />
        </>
      );
    case "perfect_round":
      return (
        <>
          <path d="m13 24 6-7 6 7m22 0 6-7 6 7" />
          <path d="M12 49h10m28 0h10" />
        </>
      );
    case "no_hesitation":
      return (
        <>
          <path d="M13 46c4-5 7-5 10 0m26 0c3-5 6-5 10 0" />
          <path d="M18 18c2-3 4-4 7-5m22 0c3 1 5 2 7 5" />
        </>
      );
    case "human_whisperer":
      return (
        <>
          <path d="M10 36h8m36 0h8M14 30v12m44-12v12" />
          <path d="M20 20c4-5 9-7 16-7s12 2 16 7" />
        </>
      );
    case "machine_hunter":
      return (
        <>
          <circle cx="36" cy="36" r="27" strokeDasharray="2 5" />
          <path d="M36 9v9m27 18h-9M36 63v-9M9 36h9" />
        </>
      );
    case "comeback_kid":
      return (
        <>
          <path d="M14 24a27 27 0 0 1 44-5l4 4" />
          <path d="m62 15 1 8-8-1M58 48a27 27 0 0 1-44 5l-4-4" />
          <path d="m10 57-1-8 8 1" />
        </>
      );
    case "pattern_hunter":
      return (
        <>
          <path d="M36 8v9m0 38v9M8 36h9m38 0h9" />
          <circle cx="36" cy="36" r="26" strokeDasharray="1 5" />
        </>
      );
    case "the_oracle":
      return (
        <>
          <path d="m14 20 13 8 13-12 17 10-7 20-16 8-17-12z" />
          <circle cx="14" cy="20" r="2" />
          <circle cx="57" cy="26" r="2" />
          <circle cx="34" cy="54" r="2" />
        </>
      );
    case "the_chad":
      return (
        <>
          <path d="M14 51c-5-8-6-17-2-26m46 26c5-8 6-17 2-26" />
          <path d="m13 30 5 2-2 5m43-7-5 2 2 5" />
          <circle cx="10" cy="22" r="2" />
          <circle cx="62" cy="22" r="2" />
        </>
      );
    default:
      return (
        <>
          <path d="M11 36h9m32 0h9M36 11v9m0 32v9" />
          <circle cx="36" cy="36" r="27" strokeDasharray="2 5" />
        </>
      );
  }
}

export function AchievementBadge({
  code,
  name,
  description,
  icon,
  index,
}: {
  code: string;
  name: string;
  description: string;
  icon: string;
  index: number;
}) {
  const Icon = badgeIcons[icon] ?? Sparkles;
  const palette = badgePalettes[code] ?? {
    tile: "bg-[#E5B8FF]",
    ink: "text-[#7E22CE]",
    ring: "border-[#C084FC]/60",
  };

  return (
    <article
      title={description}
      className="group rounded-2xl border-2 border-[#053D2E]/20 bg-white p-3 text-center shadow-[0_3px_0_rgba(5,61,46,0.12)] transition-transform hover:-translate-y-1"
    >
      <div
        className={`badge-art-float relative mx-auto flex h-[4.5rem] w-[4.5rem] items-center justify-center rounded-full border-2 border-[#053D2E] ${palette.tile}`}
        style={{ animationDelay: `${(index % 5) * 120}ms` }}
        role="img"
        aria-label={`${name} badge`}
      >
        <div
          className={`badge-art-orbit absolute inset-1 rounded-full border border-dashed ${palette.ring}`}
          aria-hidden="true"
        />
        <svg
          viewBox="0 0 72 72"
          className="absolute inset-0 h-full w-full fill-none stroke-[#053D2E]/55 stroke-[1.6]"
          aria-hidden="true"
        >
          <BadgeMotif code={code} />
        </svg>
        <span className="relative z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/80 bg-white/75 shadow-sm transition-transform duration-300 group-hover:rotate-[-8deg] group-hover:scale-110">
          <Icon className={`h-5 w-5 ${palette.ink}`} strokeWidth={2.5} />
        </span>
        <span
          className="badge-art-sparkle absolute right-1 top-1 h-2 w-2 rounded-full bg-white shadow-[0_0_8px_2px_rgba(255,255,255,0.85)]"
          aria-hidden="true"
        />
      </div>
      <h4 className="mt-2 text-xs font-extrabold leading-tight text-[#053D2E]">
        {name}
      </h4>
      <p className="mt-1 text-[10px] leading-snug text-[#245C4B]">
        {description}
      </p>
    </article>
  );
}
