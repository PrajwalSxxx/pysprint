"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Flame,
  CheckCircle2,
  Users,
  BookOpen,
  Code2,
  Eye,
  Clock,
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
    isGuest: boolean;
  };
  currentDay: number;
  overallPercent: number;
  lessonsCompleted: number;
  lessonsTotal: number;
  problemsSolved: number;
  problemsTotal: number;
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
    status: string;
    created_at: string;
  }>;
  weakTopics: Array<{ topic: string; accuracy: number }>;
  groups: Array<{ id: string; name: string; member_count: number }>;
  heatmap: Array<{ date: string; label: string; xp: number }>;
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [sideTab, setSideTab] = useState<"recent" | "revise" | "groups">("recent");

  useEffect(() => {
    fetch("/api/dashboard", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return (
      <div className="space-y-5">
        <div className="skeleton h-32 w-full" />
        <div className="grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((i) => <div key={i} className="skeleton h-24 w-full" />)}
        </div>
        <div className="skeleton h-56 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Calm "Up Next" Focus Card */}
      <Card className="flex flex-col gap-6 p-6 md:flex-row md:items-center md:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="blue">Day {data.currentDay} of 5</Badge>
            {data.user.isGuest && (
              <Link href="/register">
                <Badge variant="warning">Guest Mode · Save account →</Badge>
              </Link>
            )}
          </div>
          <h1 className="font-editorial text-2xl font-semibold sm:text-3xl">
            Hi {data.user.displayName}, ready to continue?
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Up next: <strong className="text-[var(--text)]">{data.nextLesson.title}</strong> ({data.nextLesson.topic})
          </p>
          <div className="flex flex-wrap gap-2.5 pt-2">
            <Link href={`/lessons/${data.nextLesson.slug}`}>
              <Button>
                Continue Lesson <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/visual-lab">
              <Button variant="outline">
                <Eye className="h-4 w-4" /> Visual Lab
              </Button>
            </Link>
            <Link href="/practice">
              <Button variant="ghost">Practice Arena</Button>
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <ProgressRing value={data.overallPercent} size={90} stroke={7} sublabel="Complete" />
          <div className="space-y-1 text-xs text-[var(--text-secondary)]">
            <div><strong className="text-[var(--text)]">{data.user.xp}</strong> XP earned</div>
            <div><strong className="text-[var(--text)]">{data.user.streakDays}d</strong> study streak</div>
            <div>Accuracy: <strong className="text-[var(--text)]">{data.totalAttempts ? `${data.accuracyPercent}%` : "—"}</strong></div>
          </div>
        </div>
      </Card>

      {/* 3 Simple Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="flex items-center gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--soft-bg)] text-[var(--primary)]">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs text-[var(--text-secondary)]">Lessons Completed</div>
            <div className="text-xl font-bold">{data.lessonsCompleted} / {data.lessonsTotal}</div>
          </div>
        </Card>

        <Card className="flex items-center gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--success-soft)] text-[var(--success)]">
            <Code2 className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs text-[var(--text-secondary)]">Problems Solved</div>
            <div className="text-xl font-bold">{data.problemsSolved} / {data.problemsTotal}</div>
          </div>
        </Card>

        <Card className="flex items-center gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--warning-soft)] text-[var(--warning)]">
            <Flame className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs text-[var(--text-secondary)]">Time &amp; Streak</div>
            <div className="text-xl font-bold">{data.user.streakDays}d · {formatDuration(data.totalTimeSeconds)}</div>
          </div>
        </Card>
      </div>

      {/* 5-Day Course Progress Strip */}
      <Card>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold">5-Day Course Progress</h2>
          <Link href="/roadmap" className="text-xs font-semibold text-[var(--primary)] hover:underline">
            View roadmap →
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {data.dayStats.map((d) => (
            <Link
              key={d.day}
              href={`/roadmap?day=${d.day}`}
              className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 hover:border-[var(--primary)] transition-colors"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[var(--primary)]">Day {d.day}</span>
                <span className="font-semibold">{d.percent}%</span>
              </div>
              <div className="mt-1 truncate text-xs font-medium">{d.title}</div>
              <ProgressBar value={d.percent} className="mt-2 h-1.5" />
            </Link>
          ))}
        </div>
      </Card>

      {/* Activity + Tabbed Quick Insights */}
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold">14-Day Learning Activity</h2>
            <span className="flex items-center gap-1 text-xs text-[var(--text-secondary)]">
              <Clock className="h-3.5 w-3.5" /> XP earned per day
            </span>
          </div>
          <div className="h-52 w-full">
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
                <Bar dataKey="xp" name="XP" fill="#2563EB" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-2 flex flex-col">
          <div className="mb-3 flex gap-1 rounded-xl bg-[var(--bg)] p-1 border border-[var(--border)]">
            {[
              { id: "recent" as const, label: "Recent" },
              { id: "revise" as const, label: "Revise" },
              { id: "groups" as const, label: "Groups" },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setSideTab(t.id)}
                className={`flex-1 rounded-lg py-1.5 text-xs font-semibold cursor-pointer ${
                  sideTab === t.id
                    ? "bg-[var(--card)] text-[var(--primary)] shadow-xs"
                    : "text-[var(--text-secondary)]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {sideTab === "recent" && (
            <div className="flex-1 space-y-2">
              {data.recentSubmissions.length === 0 ? (
                <EmptyState
                  icon={<Code2 className="h-4 w-4" />}
                  title="No submissions yet"
                  description="Try solving your first problem in the Practice Arena."
                  action={<Link href="/practice/d1-p01-swap-two-numbers"><Button size="xs">Start Problem 1</Button></Link>}
                />
              ) : (
                data.recentSubmissions.slice(0, 5).map((s, i) => (
                  <Link
                    key={i}
                    href={`/practice/${s.problem_slug}`}
                    className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs hover:border-[var(--primary)]"
                  >
                    <span className="truncate font-medium">{s.problem_slug}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      {s.status === "accepted" ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-[var(--success)]" />
                      ) : (
                        <Badge variant="error">Retry</Badge>
                      )}
                      <span className="text-[10px] text-[var(--text-secondary)]">{getRelativeTime(s.created_at)}</span>
                    </div>
                  </Link>
                ))
              )}
            </div>
          )}

          {sideTab === "revise" && (
            <div className="space-y-2.5 text-xs">
              {data.weakTopics.length === 0 ? (
                <p className="text-[var(--text-secondary)]">
                  Solve a few problems to unlock personalised weak-topic reminders, or open <Link href="/notes" className="text-[var(--primary)] font-semibold hover:underline">Revision Notes</Link>.
                </p>
              ) : (
                data.weakTopics.map((wt) => (
                  <div key={wt.topic} className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5">
                    <div className="flex justify-between font-medium">
                      <span>{wt.topic}</span>
                      <span className="text-[var(--error)]">{wt.accuracy}%</span>
                    </div>
                    <ProgressBar value={wt.accuracy} className="mt-1.5 h-1.5" barClassName="bg-[var(--error)]" />
                  </div>
                ))
              )}
            </div>
          )}

          {sideTab === "groups" && (
            <div className="space-y-2 text-xs">
              {data.groups.length === 0 ? (
                <div className="space-y-2">
                  <p className="text-[var(--text-secondary)]">Study together with friends in private groups.</p>
                  <Link href="/groups"><Button size="xs" variant="secondary"><Users className="h-3.5 w-3.5" /> Create or Join Group</Button></Link>
                </div>
              ) : (
                data.groups.map((g) => (
                  <Link key={g.id} href="/groups" className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 hover:border-[var(--primary)]">
                    <span className="font-medium">{g.name}</span>
                    <span className="text-[var(--text-secondary)]">{g.member_count} members</span>
                  </Link>
                ))
              )}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
