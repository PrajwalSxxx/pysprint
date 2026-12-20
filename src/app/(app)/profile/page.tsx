"use client";

import React, { useEffect, useState } from "react";
import { Award, Flame, CheckCircle2, Code2, BookOpen } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { Badge, Card, ProgressRing } from "@/components/ui/primitives";

export default function ProfilePage() {
  const { user } = useAuth();
  const [dash, setDash] = useState<{
    overallPercent: number;
    lessonsCompleted: number;
    problemsSolved: number;
    independentSolved: number;
    debugCompleted: number;
    projectsCompleted: number;
  } | null>(null);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setDash(d))
      .catch(() => {});
  }, []);

  if (!user) return <div className="skeleton h-48 w-full" />;

  const badges = [
    { label: "First Lesson", earned: (dash?.lessonsCompleted || 0) >= 1 },
    { label: "First Solve", earned: (dash?.problemsSolved || 0) >= 1 },
    { label: "Independent Thinker", earned: (dash?.independentSolved || 0) >= 5 },
    { label: "Bug Hunter", earned: (dash?.debugCompleted || 0) >= 5 },
    { label: "Builder", earned: (dash?.projectsCompleted || 0) >= 1 },
    { label: "Python Problem Solver", earned: (dash?.problemsSolved || 0) >= 50 },
    { label: "Five-Day Finisher", earned: (dash?.overallPercent || 0) >= 85 },
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Card className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div
            className="flex h-16 w-16 items-center justify-center rounded-2xl text-2xl font-bold text-white shadow-sm"
            style={{ backgroundColor: user.avatarColor }}
          >
            {user.avatar}
          </div>
          <div>
            <h1 className="text-2xl font-bold">{user.displayName}</h1>
            <p className="text-xs text-[var(--text-secondary)]">
              {user.email || "Guest Learning Session"} · Level: {user.pythonLevel} · Goal: {user.learningGoal}
            </p>
            <div className="mt-2 flex gap-2">
              <Badge variant="blue">{user.xp} XP</Badge>
              <Badge variant="warning"><Flame className="h-3 w-3" /> {user.streakDays}d streak</Badge>
            </div>
          </div>
        </div>
        {dash && <ProgressRing value={dash.overallPercent} size={86} sublabel="Complete" />}
      </Card>

      {dash && (
        <div className="grid gap-4 sm:grid-cols-4">
          <Card className="text-center">
            <BookOpen className="mx-auto h-5 w-5 text-[var(--primary)]" />
            <div className="mt-2 text-2xl font-bold">{dash.lessonsCompleted}</div>
            <div className="text-xs text-[var(--text-secondary)]">Lessons</div>
          </Card>
          <Card className="text-center">
            <Code2 className="mx-auto h-5 w-5 text-[var(--success)]" />
            <div className="mt-2 text-2xl font-bold">{dash.problemsSolved}</div>
            <div className="text-xs text-[var(--text-secondary)]">Solved</div>
          </Card>
          <Card className="text-center">
            <CheckCircle2 className="mx-auto h-5 w-5 text-[var(--primary)]" />
            <div className="mt-2 text-2xl font-bold">{dash.independentSolved}</div>
            <div className="text-xs text-[var(--text-secondary)]">Independent</div>
          </Card>
          <Card className="text-center">
            <Award className="mx-auto h-5 w-5 text-[var(--warning)]" />
            <div className="mt-2 text-2xl font-bold">{dash.projectsCompleted}</div>
            <div className="text-xs text-[var(--text-secondary)]">Projects</div>
          </Card>
        </div>
      )}

      <Card>
        <h2 className="mb-3 text-base font-semibold">Completion Badges</h2>
        <div className="flex flex-wrap gap-2.5">
          {badges.map((b) => (
            <div
              key={b.label}
              className={`rounded-xl border px-3.5 py-2 text-xs font-medium ${
                b.earned
                  ? "border-[var(--primary)] bg-[var(--soft-bg)] text-[var(--primary)]"
                  : "border-[var(--border)] bg-[var(--bg)] text-[var(--text-secondary)] opacity-60"
              }`}
            >
              {b.earned ? "✓ " : "○ "} {b.label}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
