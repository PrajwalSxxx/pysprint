"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, ArrowRight, BookOpen } from "lucide-react";
import { ALL_LESSONS, DAY_METADATA } from "@/lib/curriculum";
import { Badge, Card, ProgressBar } from "@/components/ui/primitives";

export default function MyLearningPage() {
  const [completed, setCompleted] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.completedLessonSlugs) setCompleted(new Set(d.completedLessonSlugs));
      })
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-editorial text-3xl font-semibold">My Learning</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          All 60 interactive lessons organised by day. Track your completion and pick up where you left off.
        </p>
      </div>

      <div className="space-y-6">
        {DAY_METADATA.map((dm) => {
          const lessons = ALL_LESSONS.filter((l) => l.day === dm.day);
          const doneCount = lessons.filter((l) => completed.has(l.slug)).length;
          return (
            <Card key={dm.day}>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <Badge variant="blue">Day {dm.day}</Badge>
                  <h2 className="mt-1.5 text-lg font-semibold">{dm.title}</h2>
                  <p className="text-xs text-[var(--text-secondary)]">{dm.goal}</p>
                </div>
                <div className="min-w-[140px] text-right">
                  <div className="text-xs font-semibold text-[var(--text)]">
                    {doneCount} / {lessons.length} completed
                  </div>
                  <ProgressBar value={doneCount} max={lessons.length} className="mt-1.5 h-1.5" />
                </div>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {lessons.map((l) => {
                  const isDone = completed.has(l.slug);
                  return (
                    <Link
                      key={l.slug}
                      href={`/lessons/${l.slug}`}
                      className={`group flex items-start justify-between gap-3 rounded-xl border p-3.5 transition-all ${
                        isDone
                          ? "border-[var(--success)]/40 bg-[var(--success-soft)]/25"
                          : "border-[var(--border)] bg-[var(--bg)] hover:border-[var(--primary)]"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)]">
                          <span>#{l.order}</span>
                          <span>·</span>
                          <span>{l.topic}</span>
                          <span>·</span>
                          <Clock className="h-3 w-3" />
                          <span>{l.estimatedMinutes}m</span>
                        </div>
                        <div className="mt-1 text-sm font-medium leading-snug text-[var(--text)] group-hover:text-[var(--primary)]">
                          {l.title}
                        </div>
                      </div>
                      {isDone ? (
                        <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-[var(--success)]" />
                      ) : (
                        <ArrowRight className="h-4 w-4 shrink-0 text-[var(--text-secondary)] group-hover:translate-x-0.5 transition-transform" />
                      )}
                    </Link>
                  );
                })}
              </div>

              <div className="mt-4 flex flex-wrap gap-3 border-t border-[var(--border)] pt-3 text-xs">
                <Link href={`/projects/${dm.projectSlug}`} className="flex items-center gap-1 font-medium text-[var(--primary)] hover:underline">
                  <BookOpen className="h-3.5 w-3.5" /> End-of-Day Project →
                </Link>
                <Link href={`/mock-tests/${dm.assessmentSlug}`} className="font-medium text-[var(--primary)] hover:underline">
                  Take Day {dm.day} Assessment →
                </Link>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
