"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Flame,
  Trophy,
  Clock,
  Target,
  CheckCircle2,
  AlertCircle,
  Users,
  BookOpen,
  Code2,
  Sparkles,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { Button, Badge, ProgressBar, ProgressRing, Card, EmptyState } from "@/components/ui/primitives";
import { formatDuration, getRelativeTime } from "@/lib/utils";

interface DashboardData {
  user: {
    displayName: string;
    xp: number;
    streakDays: number;
    dailyStudyHours: number;
    learningGoal: string;
    isGuest: boolean;
  };
  currentDay: number;
  overallPercent: number;
  lessonsCompleted: number;
  lessonsTotal: number;
  problemsSolved: number;
  problemsTotal: number;
  independentSolved: number;
  debugCompleted: number;
  debugTotal: number;
  projectsCompleted: number;
  projectsTotal: number;
  accuracyPercent: number;
  totalAttempts: number;
  totalTimeSeconds: number;
  dayStats: Array<{
    day: number;
    title: string;
    lessonsCompleted: number;
    lessonsTotal: number;
    problemsSolved: number;
    problemsTotal: number;
    percent: number;
  }>;
  nextLesson: { slug: string; title: string; day: number; topic: string };
  recentSubmissions: Array<{
    problem_slug: string;
    topic: string;
    difficulty: string;
    status: string;
    created_at: string;
  }>;
  weakTopics: Array<{ topic: string; accuracy: number; attempts: number }>;
  groups: Array<{ id: string; name: string; invite_code: string; member_count: number }>;
  heatmap: Array<{ date: string; label: string; xp: number; solved: number; lessons: number }>;
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-28 w-full" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton h-24 w-full" />
          ))}
        </div>
        <div className="skeleton h-64 w-full" />
      </div>
    );
  }

  const dailyTargetProblems = data.user.dailyStudyHours <= 2 ? 4 : 8;

  return (
    <div className="space-y-6">
      {/* Greeting & Continue Hero */}
      <div className="surface-card flex flex-col gap-6 p-6 md:flex-row md:items-center md:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="blue">Day {data.currentDay} of 5</Badge>
            {data.user.isGuest && (
              <Link href="/register">
                <Badge variant="warning">Guest Mode — Register to sync account</Badge>
              </Link>
            )}
          </div>
          <h1 className="font-editorial text-2xl font-semibold sm:text-3xl">
            Welcome back, {data.user.displayName}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Continue where you left off: <strong className="text-[var(--text)]">{data.nextLesson.title}</strong> (Day {data.nextLesson.day} · {data.nextLesson.topic})
          </p>
          <div className="flex flex-wrap gap-2.5 pt-2">
            <Link href={`/lessons/${data.nextLesson.slug}`}>
              <Button>
                Continue Learning <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/visual-lab">
              <Button variant="outline">Open Visual Lab</Button>
            </Link>
            <Link href="/practice">
              <Button variant="ghost">Practice Arena</Button>
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-5 shrink-0">
          <ProgressRing value={data.overallPercent} size={96} stroke={8} sublabel="Overall" />
          <div className="space-y-1 text-xs">
            <div className="font-semibold text-[var(--text)]">Daily Goal</div>
            <div className="text-[var(--text-secondary)]">
              Target: {dailyTargetProblems} problems/day
            </div>
            <div className="text-[var(--text-secondary)]">
              Independent: <strong className="text-[var(--success)]">{data.independentSolved}</strong>
            </div>
            <div className="text-[var(--text-secondary)]">
              Projects: {data.projectsCompleted}/{data.projectsTotal}
            </div>
          </div>
        </div>
      </div>

      {/* Real KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: "Lessons Completed",
            value: `${data.lessonsCompleted}/${data.lessonsTotal}`,
            icon: BookOpen,
            accent: "text-[var(--primary)] bg-[var(--soft-bg)]",
          },
          {
            label: "Problems Solved",
            value: `${data.problemsSolved}/${data.problemsTotal}`,
            icon: Code2,
            accent: "text-[var(--success)] bg-[var(--success-soft)]",
          },
          {
            label: "Coding Accuracy",
            value: data.totalAttempts ? `${data.accuracyPercent}%` : "—",
            sub: data.totalAttempts ? `${data.totalAttempts} submissions` : "No submissions yet",
            icon: Target,
            accent: "text-[var(--primary)] bg-[var(--soft-bg)]",
          },
          {
            label: "XP & Streak",
            value: `${data.user.xp} XP`,
            sub: `${data.user.streakDays} day streak · ${formatDuration(data.totalTimeSeconds)}`,
            icon: Flame,
            accent: "text-[var(--warning)] bg-[var(--warning-soft)]",
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="flex items-center gap-4">
              <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${stat.accent}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs text-[var(--text-secondary)]">{stat.label}</div>
                <div className="text-xl font-bold text-[var(--text)]">{stat.value}</div>
                {stat.sub && <div className="truncate text-[11px] text-[var(--text-secondary)]">{stat.sub}</div>}
              </div>
            </Card>
          );
        })}
      </div>

      {/* 5-Day Completion Tracker */}
      <Card>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold">5-Day Completion Tracker</h2>
            <p className="text-xs text-[var(--text-secondary)]">Real completion calculated from lessons and accepted submissions.</p>
          </div>
          <Link href="/roadmap" className="text-xs font-semibold text-[var(--primary)] hover:underline">
            Full roadmap →
          </Link>
        </div>
        <div className="grid gap-3 md:grid-cols-5">
          {data.dayStats.map((d) => (
            <Link
              key={d.day}
              href={`/roadmap?day=${d.day}`}
              className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-3.5 hover:border-[var(--primary)] transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[var(--primary)]">Day {d.day}</span>
                <span className="text-xs font-semibold text-[var(--text)]">{d.percent}%</span>
              </div>
              <div className="mt-1 truncate text-xs font-medium text-[var(--text)]">{d.title}</div>
              <ProgressBar value={d.percent} className="mt-2.5 h-1.5" />
              <div className="mt-2 flex justify-between text-[10px] text-[var(--text-secondary)]">
                <span>{d.lessonsCompleted}/{d.lessonsTotal} lessons</span>
                <span>{d.problemsSolved}/{d.problemsTotal} probs</span>
              </div>
            </Link>
          ))}
        </div>
      </Card>

      {/* Activity Graph + 14-day Heatmap */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold">Recent Learning Activity (XP)</h2>
              <p className="text-xs text-[var(--text-secondary)]">Past 14 days recorded directly from completed actions.</p>
            </div>
            <Badge variant="outline">
              <Clock className="h-3 w-3" /> {formatDuration(data.totalTimeSeconds)} total
            </Badge>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.heatmap}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: "var(--text-secondary)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "var(--text-secondary)" }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--card)",
                    borderColor: "var(--border)",
                    borderRadius: "12px",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="xp" name="XP Earned" fill="#2563EB" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4">
            <div className="mb-2 text-[11px] font-medium text-[var(--text-secondary)]">14-Day Activity Heatmap</div>
            <div className="grid grid-cols-14 gap-1.5">
              {data.heatmap.map((h) => {
                const intensity =
                  h.xp === 0
                    ? "bg-[var(--card-hover)]"
                    : h.xp < 50
                    ? "bg-blue-200 dark:bg-blue-900"
                    : h.xp < 120
                    ? "bg-blue-400 dark:bg-blue-600"
                    : "bg-blue-600 dark:bg-blue-400";
                return (
                  <div
                    key={h.date}
                    title={`${h.label}: ${h.xp} XP, ${h.solved} solved, ${h.lessons} lessons`}
                    className={`h-6 rounded-md ${intensity}`}
                  />
                );
              })}
            </div>
          </div>
        </Card>

        {/* Weak Topics & Study Groups */}
        <div className="space-y-4">
          <Card>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold">Topics to Revise</h2>
              <Link href="/notes" className="text-xs font-medium text-[var(--primary)] hover:underline">
                Revise →
              </Link>
            </div>
            {data.weakTopics.length === 0 ? (
              <p className="text-xs text-[var(--text-secondary)]">
                {data.totalAttempts === 0
                  ? "Solve a few problems to unlock personalised weak-topic analysis."
                  : "Great job! No weak topics below 70% accuracy right now."}
              </p>
            ) : (
              <div className="space-y-2.5">
                {data.weakTopics.map((t) => (
                  <div key={t.topic}>
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-[var(--text)]">{t.topic}</span>
                      <span className="text-[var(--error)] font-semibold">{t.accuracy}%</span>
                    </div>
                    <ProgressBar value={t.accuracy} className="mt-1 h-1.5" barClassName="bg-[var(--error)]" />
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold flex items-center gap-1.5">
                <Users className="h-4 w-4 text-[var(--primary)]" /> Study Groups
              </h2>
              <Link href="/groups" className="text-xs font-medium text-[var(--primary)] hover:underline">
                Manage →
              </Link>
            </div>
            {data.groups.length === 0 ? (
              <div className="text-xs text-[var(--text-secondary)]">
                Not in a group yet. Create one to invite friends and compare progress.
              </div>
            ) : (
              <div className="space-y-2">
                {data.groups.map((g) => (
                  <Link
                    key={g.id}
                    href="/groups"
                    className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs hover:border-[var(--primary)]"
                  >
                    <span className="font-medium text-[var(--text)]">{g.name}</span>
                    <span className="text-[var(--text-secondary)]">{g.member_count} members</span>
                  </Link>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Recent Submissions */}
      <Card>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold">Recent Submissions</h2>
          <Link href="/practice" className="text-xs font-semibold text-[var(--primary)] hover:underline">
            Solve more →
          </Link>
        </div>
        {data.recentSubmissions.length === 0 ? (
          <EmptyState
            icon={<Sparkles className="h-5 w-5" />}
            title="No submissions yet"
            description="Jump into the Practice Arena and solve your first Python problem to start tracking accuracy and XP."
            action={
              <Link href="/practice/d1-p01-swap-two-numbers">
                <Button size="sm">Solve First Problem</Button>
              </Link>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border)] text-[var(--text-secondary)]">
                  <th className="py-2 pr-4 font-medium">Problem</th>
                  <th className="py-2 pr-4 font-medium">Topic</th>
                  <th className="py-2 pr-4 font-medium">Status</th>
                  <th className="py-2 font-medium text-right">When</th>
                </tr>
              </thead>
              <tbody>
                {data.recentSubmissions.map((s, i) => (
                  <tr key={i} className="border-b border-[var(--border)]/60 last:border-0">
                    <td className="py-2.5 pr-4">
                      <Link href={`/practice/${s.problem_slug}`} className="font-medium text-[var(--primary)] hover:underline">
                        {s.problem_slug}
                      </Link>
                    </td>
                    <td className="py-2.5 pr-4 text-[var(--text-secondary)]">{s.topic}</td>
                    <td className="py-2.5 pr-4">
                      {s.status === "accepted" ? (
                        <Badge variant="success">
                          <CheckCircle2 className="h-3 w-3" /> Accepted
                        </Badge>
                      ) : (
                        <Badge variant="error">
                          <AlertCircle className="h-3 w-3" /> {s.status.replace("_", " ")}
                        </Badge>
                      )}
                    </td>
                    <td className="py-2.5 text-right text-[var(--text-secondary)]">
                      {getRelativeTime(s.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
