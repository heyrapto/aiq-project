export function AIQScore({ rating }: { rating: number }) {
  return (
    <div className="relative z-20 flex items-baseline justify-center gap-1.5 py-1">
      <span
        className="font-sans text-[64px] sm:text-[78px] font-black leading-none tracking-tight text-white tabular-nums-strict"
        style={{
          textShadow:
            "0 0 28px rgba(130, 175, 255, 0.52), 0 0 10px rgba(255, 255, 255, 0.25)",
        }}
      >
        {rating}
      </span>
      <span className="font-sans text-[24px] sm:text-[30px] font-extrabold leading-none text-slate-400/70 tabular-nums-strict">
        /200
      </span>
    </div>
  );
}
