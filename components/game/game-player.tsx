"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  CheckCircle2,
  ExternalLink,
  FastForward,
  Loader2,
  RotateCcw,
  User,
  XCircle,
} from "lucide-react";
import type { AnswerChoice, GameMode } from "@/lib/validation/schemas";
import type { PublicShareResultDTO } from "@/features/results/services/result-service";
import { AiqMascot } from "@/components/layout/aiq-mascot";
import { ResultCardModal } from "@/components/results/result-card-modal";

export interface ClientQuestion {
  id: string;
  position: number;
  mode: "visual" | "text";
  content: string;
  mediaUrl: string | null;
  category: string;
}

interface RevealData {
  correct: boolean;
  skipped: boolean;
  correctAnswer: AnswerChoice;
  explanation: string;
  source: string;
  sourceUrl?: string;
  provenance: string;
  pointsEarned: number;
  userChoice: AnswerChoice | "skip";
}

export function GamePlayer({
  mode = "mixed",
  challengeCode,
  challengerInfo,
}: {
  mode?: GameMode;
  challengeCode?: string;
  challengerInfo?: { alias: string; rating: number; rank: string } | null;
}) {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<ClientQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [reveal, setReveal] = useState<RevealData | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [completedResult, setCompletedResult] =
    useState<PublicShareResultDTO | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const questionStartRef = useRef<number>(0);
  const startedRef = useRef(false);

  const startRound = useCallback(async () => {
    setLoading(true);
    setError(null);
    setCompletedResult(null);
    setModalOpen(false);
    try {
      const res = await fetch("/api/game/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          ...(challengeCode ? { challengeCode } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "Failed to start challenge");
      }
      setSessionId(data.sessionId);
      setQuestions(data.questions);
      setCurrentIndex(0);
      setReveal(null);
      questionStartRef.current = Date.now();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load challenge.");
    } finally {
      setLoading(false);
    }
  }, [mode, challengeCode]);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    startRound();
  }, [startRound]);

  // Preload next visual image
  useEffect(() => {
    const nextQ = questions[currentIndex + 1];
    if (nextQ?.mode === "visual" && nextQ.mediaUrl) {
      const img = new window.Image();
      img.src = nextQ.mediaUrl;
    }
  }, [questions, currentIndex]);

  const currentQuestion = questions[currentIndex];
  const totalQuestions = questions.length;
  const isLastQuestion = currentIndex === totalQuestions - 1;

  const handleSubmit = useCallback(
    async (choice: AnswerChoice | "skip") => {
      if (!sessionId || !currentQuestion || submitting || reveal) return;
      setSubmitting(true);
      setError(null);

      const elapsed = Math.max(0, Date.now() - questionStartRef.current);
      const isSkip = choice === "skip";

      try {
        const res = await fetch("/api/game/answer", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId,
            questionId: currentQuestion.id,
            ...(isSkip ? { skip: true } : { answer: choice }),
            responseTimeMs: elapsed,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error ?? "Failed to record answer.");
        }

        setReveal({
          ...data,
          userChoice: choice,
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Submission failed.");
      } finally {
        setSubmitting(false);
      }
    },
    [sessionId, currentQuestion, submitting, reveal]
  );

  const handleNext = useCallback(async () => {
    if (!reveal || !sessionId) return;

    if (!isLastQuestion) {
      setReveal(null);
      setCurrentIndex((i) => i + 1);
      questionStartRef.current = Date.now();
      return;
    }

    setCompleting(true);
    setError(null);
    try {
      const res = await fetch("/api/game/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "Could not finish round.");
      }

      if (challengeCode) {
        fetch("/api/analytics", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            eventName: "challenge_completed",
            sessionId,
            metadata: { challengeCode, rating: data.rating },
          }),
        }).catch(() => {});
      }

      setCompletedResult(data as PublicShareResultDTO);
      setModalOpen(true);
      setCompleting(false);
      window.history.replaceState(null, "", `/results/${data.shareCode}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error finalizing score.");
      setCompleting(false);
    }
  }, [reveal, sessionId, isLastQuestion, challengeCode]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (loading || completing || modalOpen) return;

      if (!reveal) {
        const key = e.key.toLowerCase();
        if (key === "h" || e.key === "ArrowLeft") {
          e.preventDefault();
          handleSubmit("human");
        } else if (key === "a" || e.key === "ArrowRight") {
          e.preventDefault();
          handleSubmit("ai");
        } else if (key === "s") {
          e.preventDefault();
          handleSubmit("skip");
        }
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleNext();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [loading, completing, modalOpen, reveal, handleSubmit, handleNext]);

  if (loading) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-4 text-center">
        <AiqMascot className="h-14 w-14 animate-bounce" variant="pink" />
        <h2 className="font-display-chunky mt-4 text-2xl uppercase">
          Starting round...
        </h2>
      </div>
    );
  }

  if (completing) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-4 text-center">
        <motion.div
          animate={{ rotate: [0, -6, 6, 0], scale: [1, 1.06, 1] }}
          transition={{ repeat: Infinity, duration: 1.2 }}
        >
          <AiqMascot className="h-16 w-16" variant="blue" />
        </motion.div>
        <h2 className="font-display-chunky mt-5 text-2xl sm:text-3xl uppercase">
          Calculating your AIQ...
        </h2>
      </div>
    );
  }

  if (error && !currentQuestion) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <div className="tactile-card rounded-3xl bg-[#FAF8F1] p-6 text-center">
          <h2 className="font-display-chunky text-2xl uppercase">
            Something tripped up
          </h2>
          <p className="mt-2 text-sm font-semibold text-[#245C4B]">{error}</p>
          <button
            type="button"
            onClick={() => {
              startedRef.current = false;
              startRound();
            }}
            className="tactile-pill mt-6 rounded-full bg-[#FAFF8B] px-6 py-2.5 text-sm font-extrabold uppercase"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!currentQuestion) return null;

  const progressPct = Math.round(((currentIndex + (reveal ? 1 : 0)) / totalQuestions) * 100);

  return (
    <>
      <div className="mx-auto flex w-full max-w-2xl flex-col px-4 pb-8 pt-4 sm:px-6 sm:pt-6">
        {/* Ultra-focused single-line gameplay bar */}
        <div className="mb-3 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-extrabold uppercase text-[#053D2E]/80 hover:text-[#053D2E]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Exit</span>
          </Link>

          <div className="flex items-center gap-1.5">
            <AiqMascot className="h-6 w-6" />
            <span className="font-display-chunky text-base text-[#053D2E]">
              AIQ
            </span>
          </div>

          <span className="rounded-full border-2 border-[#053D2E] bg-[#FAFF8B] px-3 py-0.5 text-xs font-extrabold tabular-nums-strict">
            {String(currentIndex + 1).padStart(2, "0")} / {totalQuestions}
          </span>
        </div>

        {/* Slim Progress Bar */}
        <div
          className="mb-4 h-2 w-full overflow-hidden rounded-full border border-[#053D2E]/40 bg-[#FAF8F1]"
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full bg-[#053D2E] transition-all duration-300 ease-out"
            style={{ width: `${Math.max(4, progressPct)}%` }}
          />
        </div>

        {/* Friend Challenge Notice (only when opened via challenge link) */}
        {challengerInfo && (
          <div className="mb-3 rounded-xl border-2 border-[#053D2E] bg-[#FAFF8B] px-3.5 py-2 text-center text-xs font-extrabold">
            Beating {challengerInfo.alias}&apos;s {challengerInfo.rating} AIQ
          </div>
        )}

        {/* Single Focused Question Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestion.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
            className="tactile-card rounded-3xl bg-[#FAF8F1] p-4 sm:p-7"
          >
            {/* Subtle category label */}
            <div className="mb-3 flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider text-[#245C4B]">
              <span>{currentQuestion.category}</span>
              <span>{currentQuestion.mode === "visual" ? "Image" : "Text"}</span>
            </div>

            {currentQuestion.mode === "visual" && currentQuestion.mediaUrl ? (
              <div className="overflow-hidden rounded-2xl border-2 border-[#053D2E] bg-[#0B1512]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={currentQuestion.mediaUrl}
                  alt={`Challenge item ${currentQuestion.position}`}
                  className="mx-auto max-h-[360px] sm:max-h-[440px] w-full object-contain"
                />
              </div>
            ) : (
              <div className="rounded-2xl border-2 border-[#053D2E]/80 bg-white p-4 sm:p-6">
                <blockquote className="font-reading-normal text-[15px] sm:text-[17px] leading-[1.68] text-[#111827] whitespace-pre-line">
                  {currentQuestion.content}
                </blockquote>
              </div>
            )}

            {/* Answer Controls or Reveal */}
            {!reveal ? (
              <div className="mt-5">
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleSubmit("human")}
                    className="tactile-pill flex items-center justify-center gap-2 rounded-2xl bg-[#FAFF8B] px-4 py-3.5 sm:py-4 text-sm sm:text-base font-extrabold uppercase tracking-wide text-[#053D2E] disabled:opacity-60"
                  >
                    <User className="h-4 w-4 sm:h-5 sm:w-5" />
                    Human
                  </button>

                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleSubmit("ai")}
                    className="tactile-pill flex items-center justify-center gap-2 rounded-2xl bg-[#9EEBFF] px-4 py-3.5 sm:py-4 text-sm sm:text-base font-extrabold uppercase tracking-wide text-[#053D2E] disabled:opacity-60"
                  >
                    <Bot className="h-4 w-4 sm:h-5 sm:w-5" />
                    AI
                  </button>
                </div>

                <div className="mt-3 flex justify-center">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleSubmit("skip")}
                    className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold uppercase text-[#245C4B]/80 hover:text-[#053D2E]"
                  >
                    <FastForward className="h-3.5 w-3.5" />
                    Skip
                  </button>
                </div>

                {error && (
                  <p className="mt-3 rounded-xl border border-[#FF5D78] bg-[#FFC9DB]/50 px-3 py-2 text-xs font-bold text-[#053D2E]">
                    {error}
                  </p>
                )}
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className={`mt-5 rounded-2xl border-2 border-[#053D2E] p-4 sm:p-5 ${
                  reveal.skipped
                    ? "bg-[#E5B8FF]/45"
                    : reveal.correct
                    ? "bg-[#72F2A1]/55"
                    : "bg-[#FFC9DB]/70"
                }`}
              >
                <div className="flex items-center gap-2">
                  {reveal.skipped ? (
                    <FastForward className="h-5 w-5 text-[#053D2E] shrink-0" />
                  ) : reveal.correct ? (
                    <CheckCircle2 className="h-5 w-5 text-[#053D2E] shrink-0" />
                  ) : (
                    <XCircle className="h-5 w-5 text-[#053D2E] shrink-0" />
                  )}
                  <h3 className="font-display-chunky text-lg sm:text-xl uppercase">
                    {reveal.skipped
                      ? `Skipped — It was ${reveal.correctAnswer === "human" ? "Human" : "AI"}`
                      : reveal.correct
                      ? `Correct — It was ${reveal.correctAnswer === "human" ? "Human" : "AI"}`
                      : `Nope — It was ${reveal.correctAnswer === "human" ? "Human" : "AI"}`}
                  </h3>
                </div>

                <p className="mt-2 text-sm leading-relaxed font-medium text-[#053D2E]">
                  {reveal.explanation}
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  {reveal.sourceUrl ? (
                    <a
                      href={reveal.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#053D2E]/35 bg-white/95 px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wide text-[#053D2E] hover:bg-white"
                    >
                      <span>Source</span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                    </a>
                  ) : (
                    <span className="inline-flex items-center rounded-full border border-[#053D2E]/25 bg-white/80 px-3 py-1 text-xs font-bold text-[#245C4B]">
                      Source verified
                    </span>
                  )}

                  {completedResult ? (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setModalOpen(true)}
                        className="tactile-pill inline-flex items-center gap-1.5 rounded-full bg-[#FAFF8B] px-5 py-2.5 text-xs sm:text-sm font-extrabold uppercase"
                      >
                        View Score Card
                      </button>
                      <button
                        type="button"
                        onClick={startRound}
                        className="tactile-pill inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-xs sm:text-sm font-extrabold uppercase"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Play Again
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={handleNext}
                      className="tactile-pill ml-auto inline-flex items-center gap-2 rounded-full bg-[#FAFF8B] px-5 py-2.5 text-xs sm:text-sm font-extrabold uppercase tracking-wide text-[#053D2E]"
                    >
                      {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                      {isLastQuestion ? "See My AIQ" : "Next"}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {completedResult && modalOpen && (
        <ResultCardModal
          result={completedResult}
          onClose={() => setModalOpen(false)}
          onPlayAgain={() => {
            setModalOpen(false);
            startRound();
          }}
        />
      )}
    </>
  );
}
