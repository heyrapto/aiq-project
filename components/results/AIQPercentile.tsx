export function AIQPercentile({ topPercent }: { topPercent: number }) {
  return (
    <div className="pointer-events-none absolute -right-2 top-8 sm:-right-3 sm:top-9 z-30 select-none">
      {/* Two small lime burst lines above top-right corner */}
      <div className="absolute -right-2 -top-4 flex items-end gap-1">
        <span className="block h-2.5 w-[2px] rotate-[18deg] rounded-full bg-[#C5F36B]" />
        <span className="block h-2 w-[2px] rotate-[48deg] rounded-full bg-[#C5F36B]" />
      </div>

      <div
        className="-rotate-[11deg] rounded-lg border-[1.8px] border-[#C5F36B] bg-[#0A1322]/95 px-2.5 py-1 text-[10px] sm:text-[11px] font-extrabold tracking-wider text-[#C5F36B] shadow-[0_0_16px_rgba(197,243,107,0.35)] uppercase whitespace-nowrap"
      >
        TOP {topPercent}%
      </div>
    </div>
  );
}
