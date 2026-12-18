"use client";

import { useState } from "react";
import { Check, Copy, Zap } from "lucide-react";

export function AIQFooter({
  shareCode,
  hostLabel,
  interactive = true,
}: {
  shareCode: string;
  hostLabel: string;
  interactive?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const displayUrl = `${hostLabel}/challenge/${shareCode}`;

  const handleCopy = async () => {
    if (!interactive) return;
    try {
      const origin =
        typeof window !== "undefined" ? window.location.origin : `https://${hostLabel}`;
      await navigator.clipboard.writeText(`${origin}/challenge/${shareCode}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="relative z-10 mt-4 flex items-center justify-center gap-2 text-[11px] font-semibold text-slate-400">
      <Zap className="h-3.5 w-3.5 fill-[#C5F36B] text-[#C5F36B] shrink-0" />
      <span className="truncate">{displayUrl}</span>
      {interactive ? (
        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy challenge link"
          className="inline-flex items-center justify-center rounded p-0.5 text-slate-400 hover:text-white"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-[#C5F36B]" />
          ) : (
            <Copy className="h-3.5 w-3.5" />
          )}
        </button>
      ) : (
        <Copy className="h-3.5 w-3.5 text-slate-400 shrink-0" />
      )}
    </div>
  );
}
