"use client";

import React from "react";
import { Check } from "lucide-react";
import type { VisualStep } from "@/lib/visual-lessons";

interface LessonTimelineProps {
  steps: VisualStep[];
  activeStep: number;
  onSelectStep: (idx: number) => void;
}

export function LessonTimeline({ steps, activeStep, onSelectStep }: LessonTimelineProps) {
  return (
    <div
      className="w-full shrink-0 border-t border-[var(--border)] bg-[var(--panel)] px-3 py-2.5"
      role="navigation"
      aria-label="Lesson step timeline"
    >
      <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
        {steps.map((s, idx) => {
          const isDone = idx < activeStep;
          const isActive = idx === activeStep;
          return (
            <React.Fragment key={s.index}>
              <button
                type="button"
                onClick={() => onSelectStep(idx)}
                title={`Step ${idx + 1}: ${s.title}`}
                aria-current={isActive ? "step" : undefined}
                className={`group flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-1 text-left transition ${
                  isActive
                    ? "bg-[#DBEAFE] text-[#1D4ED8] ring-1 ring-[#2563EB]/40 dark:bg-[#1E3A8A]/45 dark:text-[#93C5FD]"
                    : isDone
                    ? "text-[var(--text-primary)] hover:bg-[var(--surface)]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--surface)]"
                }`}
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-bold transition ${
                    isActive
                      ? "bg-[#2563EB] text-white shadow-xs"
                      : isDone
                      ? "bg-[#16A34A] text-white"
                      : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]"
                  }`}
                >
                  {isDone ? <Check className="h-3 w-3 stroke-[2.5]" /> : idx + 1}
                </span>
                <span className="max-w-[96px] truncate font-mono text-[11px] font-medium">
                  {s.shortLabel}
                </span>
              </button>

              {idx < steps.length - 1 && (
                <div
                  className={`h-[2px] w-4 shrink-0 rounded-full transition-colors ${
                    idx < activeStep ? "bg-[#16A34A]" : "bg-[var(--border)]"
                  }`}
                  aria-hidden="true"
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
