"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  AlertTriangle,
  Sparkles,
  CheckCircle2,
  HelpCircle,
  Code2,
  Loader2,
  ChevronDown,
} from "lucide-react";
import type { VisualLessonConfig, VisualStep } from "@/lib/visual-lessons";

interface ExplanationPanelProps {
  config: VisualLessonConfig;
  step: VisualStep;
  totalSteps: number;
  language: "en" | "kn-en";
  onPrev: () => void;
  onNext: () => void;
  nextStepTitle?: string;
}

export function ExplanationPanel({
  config,
  step,
  totalSteps,
  language,
  onPrev,
  onNext,
  nextStepTitle,
}: ExplanationPanelProps) {
  const [selectedPredictIdx, setSelectedPredictIdx] = useState<number | null>(null);
  const [showPredictHint, setShowPredictHint] = useState(false);
  const [showRevision, setShowRevision] = useState(false);
  const [tutorOpen, setTutorOpen] = useState(false);
  const [tutorLoading, setTutorLoading] = useState(false);
  const [tutorReply, setTutorReply] = useState<string | null>(null);

  // Reset prediction choice cleanly whenever step changes
  React.useEffect(() => {
    setSelectedPredictIdx(null);
    setShowPredictHint(false);
    setTutorReply(null);
  }, [step.index, config.slug]);

  const askPyGuide = async () => {
    setTutorOpen(true);
    setTutorLoading(true);
    try {
      const res = await fetch("/api/ai-tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: language === "kn-en" ? "explain_kannada" : "explain_simple",
          prompt: `Lesson: ${config.title}. Step ${step.index + 1}/${totalSteps}: ${step.title}. Explain in simple terms why this step behaves like this:\n${step.codeSnippet}`,
          code: config.exampleCode,
          lessonSlug: config.slug,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setTutorReply(data.reply || data.answer || "Focus on how each variable changes line by line.");
      } else {
        setTutorReply(step.explanation);
      }
    } catch {
      setTutorReply(step.explanation);
    } finally {
      setTutorLoading(false);
    }
  };

  const diffSymbol = (d?: "add" | "mod" | "del" | "same") => {
    if (d === "add") return { mark: "+", cls: "bg-[#DCFCE7] text-[#15803D] border-[#86EFAC]" };
    if (d === "mod") return { mark: "~", cls: "bg-[#DBEAFE] text-[#1D4ED8] border-[#93C5FD]" };
    if (d === "del") return { mark: "-", cls: "bg-[#FEE2E2] text-[#B91C1C] border-[#FCA5A5]" };
    return { mark: "=", cls: "bg-[var(--surface)] text-[var(--text-secondary)] border-[var(--border)]" };
  };

  const predict = step.prediction;
  const isPredictCorrect = predict && selectedPredictIdx === predict.correctIndex;

  return (
    <aside
      className="flex w-full shrink-0 flex-col border-t border-[var(--border)] bg-[var(--panel)] lg:w-[332px] lg:border-l lg:border-t-0"
      aria-label="Step explanation and controls"
    >
      {/* Top Header */}
      <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-2.5">
        <span className="font-mono text-xs font-bold text-[var(--text-primary)]">
          STEP {step.index + 1} / {totalSteps}
        </span>
        <span className="rounded-md bg-[#DBEAFE] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#1D4ED8] dark:bg-[#1E3A8A]/45 dark:text-[#93C5FD]">
          {step.conceptBadge}
        </span>
      </div>

      {/* Scrollable Explanation Body */}
      <div className="flex-1 space-y-3.5 overflow-y-auto p-4">
        <div>
          <h2 className="text-base font-semibold leading-snug text-[var(--text-primary)]">
            {step.title}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
            {language === "kn-en" ? step.knExplanation : step.explanation}
          </p>
        </div>

        {/* Highlighted Code Snippet */}
        <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[#0F172A] p-3 font-mono text-xs text-[#E2E8F0]">
          <div className="mb-1.5 flex items-center justify-between text-[10px] text-[#94A3B8]">
            <span>Active Line {step.activeLine}</span>
            <span>Python</span>
          </div>
          <pre className="overflow-x-auto whitespace-pre-wrap leading-relaxed">{step.codeSnippet}</pre>
        </div>

        {/* Current Variable State Diffs */}
        {step.variables.length > 0 && (
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)]/80 p-3">
            <div className="mb-2 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              Current State & Diffs
            </div>
            <div className="space-y-1.5">
              {step.variables.map((v) => {
                const d = diffSymbol(v.diff);
                return (
                  <div
                    key={v.name}
                    className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--panel)] px-2.5 py-1 font-mono text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`flex h-4 w-4 items-center justify-center rounded border text-[10px] font-bold ${d.cls}`}
                      >
                        {d.mark}
                      </span>
                      <span className="font-semibold text-[var(--text-primary)]">{v.name}</span>
                    </div>
                    <span className="max-w-[140px] truncate text-[#1D4ED8] dark:text-[#60A5FA]">
                      {v.value}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Key Idea Callout */}
        <div className="rounded-xl border border-[#93C5FD]/60 bg-[#DBEAFE]/45 p-3 dark:border-[#1E3A8A] dark:bg-[#1E3A8A]/25">
          <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-[#93C5FD]">
            <Lightbulb className="h-3.5 w-3.5" />
            <span>Key Idea</span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[var(--text-primary)]">{step.keyIdea}</p>
        </div>

        {/* Common Mistake Callout */}
        {step.commonMistake && (
          <div className="rounded-xl border border-[#FCD34D]/70 bg-[#FEF3C7]/60 p-3 dark:border-[#92400E] dark:bg-[#78350F]/25">
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#B45309] dark:text-[#FCD34D]">
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>Common Mistake</span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-primary)]">{step.commonMistake}</p>
          </div>
        )}

        {/* Predict Before Execution Interactive Challenge */}
        {predict && (
          <div className="rounded-xl border-2 border-[#3B82F6]/50 bg-[var(--surface)] p-3 shadow-xs">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#2563EB] dark:text-[#60A5FA]">
                <HelpCircle className="h-3.5 w-3.5" />
                <span>Predict Before Running</span>
              </span>
              <button
                type="button"
                onClick={() => setShowPredictHint((h) => !h)}
                className="font-mono text-[10px] font-semibold text-[var(--text-secondary)] underline"
              >
                {showPredictHint ? "Hide hint" : "Need hint?"}
              </button>
            </div>
            <p className="whitespace-pre-wrap text-xs font-medium text-[var(--text-primary)]">
              {predict.question}
            </p>
            {showPredictHint && (
              <p className="mt-1.5 rounded bg-[#DBEAFE]/60 px-2 py-1 text-[11px] text-[#1E3A8A] dark:bg-[#1E3A8A]/30 dark:text-[#BFDBFE]">
                Hint: {predict.hint}
              </p>
            )}
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              {predict.options.map((opt, idx) => {
                const picked = selectedPredictIdx === idx;
                const correct = idx === predict.correctIndex;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedPredictIdx(idx)}
                    className={`rounded-lg border px-2 py-1.5 text-left font-mono text-[11px] transition ${
                      picked
                        ? correct
                          ? "border-[#16A34A] bg-[#DCFCE7] font-bold text-[#14532D]"
                          : "border-[#DC2626] bg-[#FEE2E2] text-[#991B1B]"
                        : "border-[var(--border)] bg-[var(--panel)] hover:border-[var(--primary)]"
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {selectedPredictIdx !== null && (
              <div
                className={`mt-2 rounded-lg px-2.5 py-1.5 text-[11px] ${
                  isPredictCorrect
                    ? "bg-[#DCFCE7]/80 text-[#14532D] dark:bg-[#14532D]/30 dark:text-[#86EFAC]"
                    : "bg-[#FEF2F2] text-[#991B1B] dark:bg-[#7F1D1D]/30 dark:text-[#FCA5A5]"
                }`}
              >
                {isPredictCorrect ? "Spot on! " : "Not quite — "}
                {predict.explanation}
              </div>
            )}
          </div>
        )}

        {/* Objectives & Quick Revision Collapsible */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)]/60">
          <button
            type="button"
            onClick={() => setShowRevision((r) => !r)}
            className="flex w-full items-center justify-between px-3 py-2 text-xs font-semibold text-[var(--text-primary)]"
          >
            <span>Objectives & Quick Revision</span>
            <ChevronDown className={`h-3.5 w-3.5 transition-transform ${showRevision ? "rotate-180" : ""}`} />
          </button>
          {showRevision && (
            <div className="space-y-1.5 border-t border-[var(--border)] px-3 py-2 text-xs text-[var(--text-secondary)]">
              {config.objectivesChecklist.map((obj, idx) => (
                <div key={idx} className="flex items-start gap-1.5">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#16A34A]" />
                  <span>{obj}</span>
                </div>
              ))}
              <div className="pt-1.5">
                <Link
                  href={`/practice/${config.lesson.practiceSlug}`}
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[#2563EB] hover:underline dark:text-[#60A5FA]"
                >
                  <Code2 className="h-3.5 w-3.5" />
                  <span>Solve Related Coding Problem -&gt;</span>
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Ask PyGuide Button & Inline Tutor Response */}
        <div>
          <button
            type="button"
            onClick={askPyGuide}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--primary)]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
            <span>Ask PyGuide About This Step</span>
          </button>
          {tutorOpen && (
            <div className="mt-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 text-xs leading-relaxed text-[var(--text-primary)]">
              {tutorLoading ? (
                <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>PyGuide is reviewing this step...</span>
                </div>
              ) : (
                <p className="whitespace-pre-wrap">{tutorReply}</p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Sticky Footer Step Navigation */}
      <div className="border-t border-[var(--border)] bg-[var(--panel)] px-4 py-3">
        {nextStepTitle && (
          <div className="mb-2 truncate text-[11px] text-[var(--text-secondary)]">
            Next: <span className="font-medium text-[var(--text-primary)]">{nextStepTitle}</span>
          </div>
        )}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onPrev}
            disabled={step.index === 0}
            className="flex items-center justify-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--primary)] disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Previous</span>
          </button>
          <button
            type="button"
            onClick={onNext}
            disabled={step.index >= totalSteps - 1}
            className="flex items-center justify-center gap-1 rounded-xl bg-[#2563EB] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#1D4ED8] disabled:opacity-40"
          >
            <span>Next Step</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-2 font-mono text-[10px] text-[var(--text-secondary)]">
          <span>←/→ Step</span>
          <span>·</span>
          <span>Space Play</span>
          <span>·</span>
          <span>R Replay</span>
          <span>·</span>
          <span>F Fullscreen</span>
        </div>
      </div>
    </aside>
  );
}
