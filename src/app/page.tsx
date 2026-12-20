"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Play, Pause, RotateCcw, Code2, Users, Sparkles } from "lucide-react";
import { TopNavBar } from "@/components/workspace/TopNavBar";
import { LessonTimeline } from "@/components/workspace/LessonTimeline";
import { ConceptSceneDispatcher } from "@/components/visualiser/scenes/ConceptSceneDispatcher";
import {
  getVisualLessonConfig,
  buildVariablesSteps,
  buildConditionsSteps,
  buildForLoopSteps,
  type VisualStep,
} from "@/lib/visual-lessons";
import { DAY_METADATA, CURRICULUM_STATS } from "@/lib/curriculum";
import { useAuth } from "@/components/providers/AuthProvider";

const FEATURED_TOPICS = [
  { key: "variables", label: "Variables & Memory", stepUrl: "/learn/variables/1" },
  { key: "for-loops", label: "For Loops", stepUrl: "/learn/for-loops/1" },
  { key: "lists", label: "Lists & Memory", stepUrl: "/learn/lists/1" },
  { key: "recursion", label: "Recursion Stack", stepUrl: "/learn/recursion/1" },
  { key: "classes-and-objects", label: "OOP Blueprints", stepUrl: "/learn/classes-and-objects/1" },
];

const DAY_START_URLS = [
  "/learn/variables/1",
  "/learn/strings/1",
  "/learn/classes-and-objects/1",
  "/learn/exceptions/1",
  "/learn/revision-basics/1",
];

export default function HomePage() {
  const { user } = useAuth();
  const [selectedKey, setSelectedKey] = useState("variables");
  const baseConfig = getVisualLessonConfig(selectedKey)!;
  const [customSteps, setCustomSteps] = useState<VisualStep[] | null>(null);
  const steps = customSteps || baseConfig.steps;
  const [activeIdx, setActiveIdx] = useState(1);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setCustomSteps(null);
    setPlaying(false);
    setActiveIdx(1);
  }, [selectedKey]);

  useEffect(() => {
    if (!playing) return;
    const t = window.setTimeout(() => {
      setActiveIdx((i) => {
        if (i >= steps.length - 1) {
          setPlaying(false);
          return i;
        }
        return i + 1;
      });
    }, 1400);
    return () => window.clearTimeout(t);
  }, [playing, activeIdx, steps.length]);

  const currentStep = steps[Math.max(0, Math.min(steps.length - 1, activeIdx))] || steps[0];

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text-primary)]">
      <TopNavBar />

      {/* Focused Learning-First Hero + Immediate Live Interactive Lesson */}
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-8">
        <div className="flex flex-col items-start justify-between gap-4 border-b border-[var(--border)] pb-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[#DBEAFE] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#1D4ED8] dark:bg-[#1E3A8A]/40 dark:text-[#93C5FD]">
              <Sparkles className="h-3 w-3" />
              <span>Visual Interactive Python · No Sign-In Required to Try</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
              See Python Think.
            </h1>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)] sm:text-base">
              Watch every variable, loop and function come to life. Interactive lessons, step-by-step execution, real browser Python, and collaborative friend rooms.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {user ? (
              <Link
                href="/dashboard"
                className="flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#1D4ED8]"
              >
                <span>Continue Learning</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <Link
                href="/learn/variables/1"
                className="flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#1D4ED8]"
              >
                <span>Start Learning Free</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
            <Link
              href="/practice"
              className="flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--panel)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--primary)]"
            >
              <Code2 className="h-3.5 w-3.5 text-[#2563EB]" />
              <span>Practice Arena</span>
            </Link>
            <Link
              href="/groups"
              className="flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--panel)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--primary)]"
            >
              <Users className="h-3.5 w-3.5 text-[#2563EB]" />
              <span>Study Groups</span>
            </Link>
          </div>
        </div>

        {/* Immediate Playable Visual Workbench Preview */}
        <section aria-label="Interactive Python visual preview" className="mt-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {FEATURED_TOPICS.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setSelectedKey(item.key)}
                  className={`rounded-lg px-3 py-1.5 font-mono text-xs font-semibold transition ${
                    selectedKey === item.key
                      ? "bg-[#2563EB] text-white shadow-xs"
                      : "border border-[var(--border)] bg-[var(--panel)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setActiveIdx(0);
                  setPlaying(true);
                }}
                className="ds-tool px-2.5 py-1"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Replay</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!playing && activeIdx >= steps.length - 1) setActiveIdx(0);
                  setPlaying((p) => !p);
                }}
                className="ds-tool px-3 py-1"
              >
                {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span>{playing ? "Pause" : "Play"}</span>
              </button>
              <Link
                href={`/learn/${baseConfig.topicAlias}/${activeIdx + 1}`}
                className="flex items-center gap-1 rounded-lg bg-[#DBEAFE] px-2.5 py-1 font-mono text-[11px] font-bold text-[#1D4ED8] hover:bg-[#BFDBFE] dark:bg-[#1E3A8A]/45 dark:text-[#93C5FD]"
              >
                <span>Open Full Workspace</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>

          <div className="ds-stage overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="iso-grid-bg min-h-[340px] p-4 lg:col-span-8">
                <ConceptSceneDispatcher
                  kind={baseConfig.sceneKind}
                  step={currentStep}
                  onUpdateVariablesSteps={(x, y) => {
                    setCustomSteps(buildVariablesSteps(x, y));
                    setActiveIdx(2);
                  }}
                  onUpdateConditionsMarks={(m) => {
                    setCustomSteps(buildConditionsSteps(m));
                    setActiveIdx(2);
                  }}
                  onUpdateForRange={(start, stop, stepNum) => {
                    setCustomSteps(buildForLoopSteps(start, stop, stepNum));
                    setActiveIdx(1);
                  }}
                />
              </div>

              <div className="flex flex-col justify-between border-t border-[var(--border)] bg-[var(--panel)] p-4 lg:col-span-4 lg:border-l lg:border-t-0">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-[var(--text-primary)]">
                      STEP {currentStep.index + 1} / {steps.length}
                    </span>
                    <span className="rounded bg-[#DBEAFE] px-2 py-0.5 font-mono text-[10px] font-bold text-[#1D4ED8] dark:bg-[#1E3A8A]/45 dark:text-[#93C5FD]">
                      {currentStep.conceptBadge}
                    </span>
                  </div>
                  <h2 className="text-base font-semibold text-[var(--text-primary)]">
                    {currentStep.title}
                  </h2>
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    {currentStep.explanation}
                  </p>
                  <div className="rounded-xl bg-[#0F172A] p-3 font-mono text-xs text-[#E2E8F0]">
                    <pre className="whitespace-pre-wrap">{currentStep.codeSnippet}</pre>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setPlaying(false);
                      setActiveIdx((i) => Math.max(0, i - 1));
                    }}
                    disabled={activeIdx === 0}
                    className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] py-1.5 text-xs font-semibold disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPlaying(false);
                      setActiveIdx((i) => Math.min(steps.length - 1, i + 1));
                    }}
                    disabled={activeIdx >= steps.length - 1}
                    className="flex-1 rounded-lg bg-[#2563EB] py-1.5 text-xs font-semibold text-white disabled:opacity-40"
                  >
                    Next Step
                  </button>
                </div>
              </div>
            </div>

            <LessonTimeline
              steps={steps}
              activeStep={activeIdx}
              onSelectStep={(idx) => {
                setPlaying(false);
                setActiveIdx(idx);
              }}
            />
          </div>
        </section>

        {/* Five-Day Curriculum Strip */}
        <section className="mt-8">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-[var(--text-primary)]">
                5-Day Structured Visual Path
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                {CURRICULUM_STATS.lessons} interactive lessons · {CURRICULUM_STATS.problems} verified coding problems · 5 real projects
              </p>
            </div>
            <Link href="/roadmap" className="font-mono text-xs font-semibold text-[#2563EB] hover:underline">
              View All 60 Lessons -&gt;
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {DAY_METADATA.map((d, idx) => (
              <Link
                key={d.day}
                href={DAY_START_URLS[idx] || "/learn/variables/1"}
                className="ds-sheet flex flex-col justify-between p-4 transition hover:border-[#2563EB]"
              >
                <div>
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#2563EB] dark:text-[#60A5FA]">
                    Day {d.day}
                  </span>
                  <h3 className="mt-1 text-sm font-semibold text-[var(--text-primary)]">{d.shortTitle}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">{d.goal}</p>
                </div>
                <span className="mt-3 font-mono text-[11px] font-semibold text-[#1D4ED8] dark:text-[#93C5FD]">
                  Launch Visual Lab -&gt;
                </span>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
