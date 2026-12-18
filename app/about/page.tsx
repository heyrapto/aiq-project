import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Database, Lock, Scale, ShieldCheck } from "lucide-react";
import { TopNav } from "@/components/layout/top-nav";
import { Footer } from "@/components/layout/footer";

export const metadata: Metadata = {
  title: "About AIQ",
  description:
    "How the AIQ rating algorithm, verified content curation, and anonymous identity work.",
};

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#72F2A1]">
      <TopNav activeRoute="about" />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        <div className="text-center">
          <span className="font-script-note text-3xl text-[#053D2E]">
            behind the game
          </span>
          <h1 className="font-display-chunky mt-1 text-4xl sm:text-6xl uppercase">
            ABOUT AIQ
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base sm:text-lg font-bold text-[#053D2E]/90">
            AIQ is an anonymous, zero-signup internet game designed to test how well
            you spot human craft versus AI-generated media.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          <section className="tactile-card rounded-3xl bg-[#FAF8F1] p-6 sm:p-8">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#053D2E] bg-[#FAFF8B]">
              <Scale className="h-5 w-5" />
            </div>
            <h2 className="font-display-chunky mt-4 text-2xl uppercase">
              How AIQ Scoring Works
            </h2>
            <p className="mt-2 text-sm sm:text-base font-medium leading-relaxed text-[#245C4B]">
              Every player starts at <strong>100 AIQ</strong> (bounded between{" "}
              <strong>50</strong> and <strong>200</strong>). After each 15-question
              round, our server-side Elo-style rating engine adjusts your score based
              on question difficulty—hard items reward bigger gains, easy misses cost
              more, and skipped questions stay neutral.
            </p>
            <p className="mt-3 text-xs font-bold text-[#245C4B]">
              Note: AIQ measures performance inside this game only—it is never a
              scientific intelligence test or forensic AI verification tool.
            </p>
          </section>

          <section className="tactile-card rounded-3xl bg-[#FAF8F1] p-6 sm:p-8">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#053D2E] bg-[#FFC9DB]">
              <Database className="h-5 w-5" />
            </div>
            <h2 className="font-display-chunky mt-4 text-2xl uppercase">
              Verified Provenance
            </h2>
            <p className="mt-2 text-sm sm:text-base font-medium leading-relaxed text-[#245C4B]">
              No answers are guessed by an LLM at runtime. Every text passage and
              image comes from a curated dataset with documented origin—spanning
              diverse models (GPT-4o, ChatGPT, Llama 3, Mixtral, Gemma 2, PaLM,
              Cohere, Flux.1, SDXL) alongside verified human writing and photography.
            </p>
          </section>

          <section className="tactile-card rounded-3xl bg-[#FAF8F1] p-6 sm:p-8">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#053D2E] bg-[#9EEBFF]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h2 className="font-display-chunky mt-4 text-2xl uppercase">
              Honest Percentiles
            </h2>
            <p className="mt-2 text-sm sm:text-base font-medium leading-relaxed text-[#245C4B]">
              We never invent fake &ldquo;Top 1%&rdquo; badges. Percentile rankings
              only appear once at least 20 eligible players have completed full rounds
              in the cohort; until then, players receive fun personality ranks.
            </p>
          </section>

          <section className="tactile-card rounded-3xl bg-[#FAF8F1] p-6 sm:p-8">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#053D2E] bg-[#E5B8FF]">
              <Lock className="h-5 w-5" />
            </div>
            <h2 className="font-display-chunky mt-4 text-2xl uppercase">
              Privacy &amp; Anonymous Identity
            </h2>
            <p className="mt-2 text-sm sm:text-base font-medium leading-relaxed text-[#245C4B]">
              We don&apos;t ask for emails, passwords, names, or browser
              fingerprints. When you start playing, we assign a cryptographically
              signed first-party HTTP-only cookie (`aiq_pid`) linked to a random
              display alias so your AIQ and history persist across visits.
            </p>
            <p className="mt-2 text-xs font-bold text-[#245C4B]">
              Clearing browser cookies or switching devices starts a fresh anonymous
              player alias.
            </p>
          </section>
        </div>

        <div className="mt-10 flex justify-center">
          <Link
            href="/play"
            className="tactile-pill inline-flex items-center gap-2 rounded-full bg-[#FAFF8B] px-8 py-3.5 text-sm font-extrabold uppercase"
          >
            Start Playing
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
