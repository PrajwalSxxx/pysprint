"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Flame, ArrowRight, Sparkles, CheckCircle2 } from "lucide-react";
import { getDailyChallengeProblem, MCQS, OUTPUT_QUESTIONS } from "@/lib/curriculum";
import { Badge, Button, Card, CodeBlock, DifficultyBadge } from "@/components/ui/primitives";

export default function DailyChallengesPage() {
  const dailyProb = getDailyChallengeProblem();
  const dayOffset = Math.floor(Date.now() / 86400000);
  const dailyMcq = MCQS[dayOffset % MCQS.length];
  const dailyOut = OUTPUT_QUESTIONS[dayOffset % OUTPUT_QUESTIONS.length];

  const [mcqChoice, setMcqChoice] = useState<number | null>(null);
  const [mcqDone, setMcqDone] = useState(false);
  const [outChoice, setOutChoice] = useState<number | null>(null);
  const [outDone, setOutDone] = useState(false);

  return (
    <div className="space-y-6">
      <div>
        <Badge variant="warning"><Flame className="h-3 w-3" /> Today&apos;s Daily Sprint</Badge>
        <h1 className="font-editorial mt-2 text-3xl font-semibold">Daily Challenges</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          One featured coding challenge, one conceptual MCQ, and one output-prediction drill — refreshed automatically every day.
        </p>
      </div>

      <Card className="flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between border-[var(--primary)]/40 bg-[var(--soft-bg)]/30">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="blue">Featured Coding Challenge</Badge>
            <DifficultyBadge difficulty={dailyProb.difficulty} />
          </div>
          <h2 className="mt-2 text-xl font-bold">{dailyProb.title}</h2>
          <p className="mt-1 max-w-2xl text-sm text-[var(--text-secondary)]">{dailyProb.statement}</p>
        </div>
        <Link href={`/practice/${dailyProb.slug}`}>
          <Button size="lg">
            Solve Challenge <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="h-4 w-4 text-[var(--primary)]" />
            <h3 className="text-base font-semibold">Daily MCQ · {dailyMcq.topic}</h3>
          </div>
          <p className="text-sm font-medium">{dailyMcq.question}</p>
          <div className="mt-3 space-y-2">
            {dailyMcq.options.map((opt, i) => (
              <button
                key={i}
                onClick={() => !mcqDone && setMcqChoice(i)}
                className={`w-full rounded-xl border p-3 text-left text-xs transition-all cursor-pointer ${
                  mcqDone
                    ? i === dailyMcq.correctIndex
                      ? "border-[var(--success)] bg-[var(--success-soft)]"
                      : i === mcqChoice
                      ? "border-[var(--error)] bg-[var(--error-soft)]"
                      : "border-[var(--border)] bg-[var(--bg)]"
                    : mcqChoice === i
                    ? "border-[var(--primary)] bg-[var(--soft-bg)]"
                    : "border-[var(--border)] bg-[var(--bg)]"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
          <div className="mt-3">
            {!mcqDone ? (
              <Button size="sm" disabled={mcqChoice === null} onClick={() => setMcqDone(true)}>
                Check Answer
              </Button>
            ) : (
              <p className="flex items-start gap-1.5 text-xs text-[var(--text)]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--success)]" />
                {dailyMcq.explanation}
              </p>
            )}
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="h-4 w-4 text-[var(--primary)]" />
            <h3 className="text-base font-semibold">Predict Output · {dailyOut.topic}</h3>
          </div>
          <CodeBlock code={dailyOut.code} />
          <div className="mt-3 grid grid-cols-2 gap-2">
            {dailyOut.options.map((opt, i) => (
              <button
                key={i}
                onClick={() => !outDone && setOutChoice(i)}
                className={`font-code whitespace-pre-wrap rounded-xl border p-2.5 text-left text-xs cursor-pointer ${
                  outDone
                    ? i === dailyOut.correctIndex
                      ? "border-[var(--success)] bg-[var(--success-soft)]"
                      : i === outChoice
                      ? "border-[var(--error)] bg-[var(--error-soft)]"
                      : "border-[var(--border)] bg-[var(--bg)]"
                    : outChoice === i
                    ? "border-[var(--primary)] bg-[var(--soft-bg)]"
                    : "border-[var(--border)] bg-[var(--bg)]"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
          <div className="mt-3">
            {!outDone ? (
              <Button size="sm" disabled={outChoice === null} onClick={() => setOutDone(true)}>
                Check Output
              </Button>
            ) : (
              <p className="flex items-start gap-1.5 text-xs text-[var(--text)]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--success)]" />
                {dailyOut.explanation}
              </p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
