"use client";

import { useEffect, useRef } from "react";
import { Check } from "lucide-react";
import type { VisualStep } from "@/lib/visual-lessons";

interface LessonTimelineProps {
  steps: VisualStep[];
  activeStep: number;
  onSelectStep: (idx: number) => void;
}

export function LessonTimeline({ steps, activeStep, onSelectStep }: LessonTimelineProps) {
  const track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const container = track.current;
    const active = container?.children[activeStep] as HTMLElement | undefined;
    if (container && active) {
      container.scrollLeft = active.offsetLeft - (container.clientWidth - active.offsetWidth) / 2;
    }
  }, [activeStep]);

  return (
    <nav className="lesson-track sheet" aria-label="Lesson steps">
      <div className="track-header"><strong>In this lesson</strong><span>Step {activeStep + 1} of {steps.length}</span></div>
      <div className="track" data-compact={steps.length <= 6} ref={track}>
        {steps.map((step, i) => (
          <button key={i} title={step.title} aria-current={activeStep === i ? "step" : undefined}
            aria-label={`Step ${i + 1}, ${step.shortLabel}`} data-past={i < activeStep} onClick={() => onSelectStep(i)}>
            <b>{i < activeStep ? <Check size={14} /> : i + 1}</b>
            <span>{step.shortLabel}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
