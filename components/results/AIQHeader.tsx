"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Starburst } from "@/components/illustrations/Starburst";

export function AIQHeader({
  shareCode,
  interactive = true,
}: {
  shareCode: string;
  interactive?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopyCode = async () => {
    if (!interactive) return;
    try {
      await navigator.clipboard.writeText(`#${shareCode}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="relative z-10 flex items-center justify-between">
      <div className="relative inline-flex items-start">
        <span className="font-display-chunky text-[26px] sm:text-[30px] leading-none tracking-tight text-white">
          AIQ
        </span>
        <Starburst
          className="ml-0.5 -mt-0.5 h-3.5 w-3.5 drop-shadow-[0_0_8px_rgba(197,243,107,0.85)]"
          color="#C5F36B"
        />
      </div>

      <button
        type="button"
        onClick={handleCopyCode}
        disabled={!interactive}
        aria-label={`Copy share code ${shareCode}`}
        className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#0D1528]/80 px-3 py-1.5 font-mono text-[11px] sm:text-xs font-bold tracking-wider text-slate-300 transition-colors hover:border-white/30 hover:text-white disabled:cursor-default"
      >
        <span>#{shareCode}</span>
        {interactive && (
          copied ? (
            <Check className="h-3.5 w-3.5 text-[#C5F36B]" />
          ) : (
            <Copy className="h-3.5 w-3.5 text-slate-400" />
          )
        )}
      </button>
    </div>
  );
}
