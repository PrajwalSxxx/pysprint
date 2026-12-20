"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ClipboardCheck, Clock, ArrowRight, CheckCircle2 } from "lucide-react";
import { ASSESSMENTS } from "@/lib/curriculum";
import { Badge, Card } from "@/components/ui/primitives";

interface Attempt {
  assessment_slug: string;
  score_percent: number;
  passed: number;
  completed_at: string;
}

export default function MockTestsPage() {
  const [attempts, setAttempts] = useState<Attempt[]>([]);

  useEffect(() => {
    fetch("/api/assessments/draft")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setAttempts(d?.attempts || []))
      .catch(() => {});
  }, []);

  const bestFor = (slug: string) => {
    const mine = attempts.filter((a) => a.assessment_slug === slug);
    if (!mine.length) return null;
    return Math.max(...mine.map((a) => a.score_percent));
  };

  const daily = ASSESSMENTS.filter((a) => a.kind === "daily");
  const mocks = ASSESSMENTS.filter((a) => a.kind === "mock");

  const renderCard = (a: (typeof ASSESSMENTS)[number]) => {
    const best = bestFor(a.slug);
    return (
      <Link key={a.slug} href={`/mock-tests/${a.slug}`}>
        <Card className="flex h-full flex-col hover:border-[var(--primary)] transition-colors">
          <div className="flex items-center justify-between gap-2">
            <Badge variant={a.kind === "daily" ? "blue" : "warning"}>
              {a.kind === "daily" ? `Day ${a.day}` : "Mock Test"}
            </Badge>
            {best !== null && (
              <Badge variant={best >= a.passingScore ? "success" : "error"}>
                {best >= a.passingScore && <CheckCircle2 className="h-3 w-3" />} Best: {best}%
              </Badge>
            )}
          </div>
          <h3 className="mt-3 text-base font-semibold">{a.title}</h3>
          <p className="mt-1.5 flex-1 text-xs leading-relaxed text-[var(--text-secondary)]">
            {a.description}
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3 text-xs">
            <span className="flex items-center gap-1 text-[var(--text-secondary)]">
              <Clock className="h-3.5 w-3.5" /> {a.durationMinutes} min · Pass {a.passingScore}%
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-[var(--primary)]">
              {best !== null ? "Retake" : "Start"} <ArrowRight className="h-3 w-3" />
            </span>
          </div>
        </Card>
      </Link>
    );
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-editorial text-3xl font-semibold">Daily Assessments &amp; Mock Tests</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Timed exams with MCQs, output predictions, debugging fixes, and live Python coding questions. Autosaves progress so you can safely resume after refresh.
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <ClipboardCheck className="h-5 w-5 text-[var(--primary)]" /> 5 Daily Assessments
        </h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{daily.map(renderCard)}</div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">3 Placement Mock Tests</h2>
        <div className="grid gap-4 md:grid-cols-3">{mocks.map(renderCard)}</div>
      </section>
    </div>
  );
}
