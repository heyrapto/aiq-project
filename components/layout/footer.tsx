import Link from "next/link";
import { AiqMascot } from "./aiq-mascot";

export function Footer() {
  return (
    <footer className="mt-auto border-t-2 border-[#053D2E]/15 bg-[#FAF8F1] text-[#053D2E]">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-6 text-center sm:flex-row sm:px-6 sm:text-left">
        <div className="flex flex-col items-center gap-2 sm:flex-row sm:gap-2.5">
          <AiqMascot className="h-7 w-7 shrink-0" />
          <p className="text-xs sm:text-sm font-semibold text-[#245C4B]">
            <strong>AIQ</strong> is a game for fun—not a forensic detector or real IQ test.
          </p>
        </div>

        <nav className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-extrabold uppercase tracking-wide">
          <Link href="/play" className="hover:underline">
            Play
          </Link>
          <Link href="/leaderboard" className="hover:underline">
            Leaderboard
          </Link>
          <Link href="/about" className="hover:underline">
            About &amp; Privacy
          </Link>
        </nav>
      </div>
    </footer>
  );
}
