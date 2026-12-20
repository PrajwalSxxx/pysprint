"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, ArrowRight, FolderKanban, ClipboardCheck, Code2 } from "lucide-react";
import { DAY_METADATA, getLessonsByDay, getProblemsByDay, getProjectBySlug } from "@/lib/curriculum";
import { Badge, Button, Card, DifficultyBadge, ProgressBar } from "@/components/ui/primitives";

export default function RoadmapPage() {
  const [selectedDay, setSelectedDay] = useState<number>(1);
  const [completedLessons, setCompletedLessons] = useState<Set<string>>(new Set());
  const [solvedProblems, setSolvedProblems] = useState<Set<string>>(new Set());

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const d = Number(params.get("day"));
    if (d >= 1 && d <= 5) setSelectedDay(d);

    fetch("/api/dashboard")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        setCompletedLessons(new Set(data.completedLessonSlugs || []));
        setSolvedProblems(new Set(data.solvedProblemSlugs || []));
      })
      .catch(() => {});
  }, []);

  const meta = DAY_METADATA.find((m) => m.day === selectedDay) || DAY_METADATA[0];
  const lessons = getLessonsByDay(selectedDay);
  const problems = getProblemsByDay(selectedDay);
  const project = getProjectBySlug(meta.projectSlug);

  const lDone = lessons.filter((l) => completedLessons.has(l.slug)).length;
  const pDone = problems.filter((p) => solvedProblems.has(p.slug)).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-editorial text-3xl font-semibold">5-Day Python Roadmap</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Everything is unlocked so you can learn at your own pace. Recommended pace: 4–5 focused hours per day.
        </p>
      </div>

      {/* Day Tabs */}
      <div className="flex flex-wrap gap-2">
        {DAY_METADATA.map((d) => (
          <button
            key={d.day}
            onClick={() => setSelectedDay(d.day)}
            className={`rounded-2xl border px-4 py-2.5 text-left transition-all cursor-pointer ${
              selectedDay === d.day
                ? "border-[var(--primary)] bg-[var(--soft-bg)] text-[var(--primary)]"
                : "border-[var(--border)] bg-[var(--card)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
            }`}
          >
            <div className="text-xs font-bold">Day {d.day}</div>
            <div className="text-[11px]">{d.shortTitle}</div>
          </button>
        ))}
      </div>

      {/* Selected Day Header */}
      <Card>
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <Badge variant="blue">Day {meta.day} · {meta.estimatedHours}</Badge>
            <h2 className="font-editorial mt-2 text-2xl font-semibold">{meta.title}</h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">{meta.goal}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {project && (
              <Link href={`/projects/${project.slug}`}>
                <Button variant="outline" size="sm">
                  <FolderKanban className="h-3.5 w-3.5" /> Day {meta.day} Project
                </Button>
              </Link>
            )}
            <Link href={`/mock-tests/${meta.assessmentSlug}`}>
              <Button size="sm">
                <ClipboardCheck className="h-3.5 w-3.5" /> Day {meta.day} Assessment
              </Button>
            </Link>
          </div>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <div className="mb-1 flex justify-between text-xs">
              <span className="font-medium">Lessons</span>
              <span>{lDone} / {lessons.length}</span>
            </div>
            <ProgressBar value={lDone} max={lessons.length} />
          </div>
          <div>
            <div className="mb-1 flex justify-between text-xs">
              <span className="font-medium">Coding Problems</span>
              <span>{pDone} / {problems.length}</span>
            </div>
            <ProgressBar value={pDone} max={problems.length} barClassName="bg-[var(--success)]" />
          </div>
        </div>
      </Card>

      {/* Two columns: Lessons & Problems */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h3 className="mb-3 text-base font-semibold">12 Interactive Lessons</h3>
          <div className="space-y-2">
            {lessons.map((l) => {
              const done = completedLessons.has(l.slug);
              return (
                <Link
                  key={l.slug}
                  href={`/lessons/${l.slug}`}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm hover:border-[var(--primary)]"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    {done ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--success)]" />
                    ) : (
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--soft-bg)] text-[10px] font-bold text-[var(--primary)]">
                        {l.order}
                      </span>
                    )}
                    <span className="truncate font-medium">{l.title}</span>
                  </div>
                  <span className="ml-2 shrink-0 text-[11px] text-[var(--text-secondary)]">{l.estimatedMinutes}m</span>
                </Link>
              );
            })}
          </div>
        </Card>

        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-base font-semibold">30 Coding Problems</h3>
            <Link href={`/practice?day=${meta.day}`} className="text-xs font-medium text-[var(--primary)] hover:underline">
              Filter in Arena →
            </Link>
          </div>
          <div className="max-h-[540px] space-y-2 overflow-y-auto pr-1">
            {problems.map((p) => {
              const done = solvedProblems.has(p.slug);
              return (
                <Link
                  key={p.slug}
                  href={`/practice/${p.slug}`}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm hover:border-[var(--primary)]"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    {done ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--success)]" />
                    ) : (
                      <Code2 className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" />
                    )}
                    <div className="min-w-0">
                      <div className="truncate font-medium">{p.title}</div>
                      <div className="text-[10px] text-[var(--text-secondary)]">
                        {p.topic} · {p.tier}
                      </div>
                    </div>
                  </div>
                  <div className="ml-2 flex shrink-0 items-center gap-2">
                    <DifficultyBadge difficulty={p.difficulty} />
                    <ArrowRight className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
                  </div>
                </Link>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}
