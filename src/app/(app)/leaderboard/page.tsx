"use client";

import React, { useEffect, useState } from "react";
import { Trophy, Flame } from "lucide-react";
import { Badge, Card, EmptyState } from "@/components/ui/primitives";
import { useAuth } from "@/components/providers/AuthProvider";

interface Entry {
  id: string;
  display_name: string;
  avatar: string;
  avatar_color: string;
  xp: number;
  streak_days: number;
  problems_solved: number;
  lessons_completed: number;
}

export default function LeaderboardPage() {
  const { user } = useAuth();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/leaderboard", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setEntries(d?.entries || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-editorial text-3xl font-semibold">Leaderboard</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Live rankings calculated strictly from real completed lessons, solved problems, and XP. No fabricated profiles.
        </p>
      </div>

      {loading ? (
        <div className="skeleton h-64 w-full" />
      ) : entries.length === 0 ? (
        <EmptyState
          icon={<Trophy className="h-5 w-5" />}
          title="No rankings yet"
          description="Complete your first lesson or solve a problem to appear on the real leaderboard!"
        />
      ) : (
        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--bg)] text-xs text-[var(--text-secondary)]">
                  <th className="py-3 pl-5 pr-3 font-medium">Rank</th>
                  <th className="py-3 px-3 font-medium">Learner</th>
                  <th className="py-3 px-3 font-medium">Lessons</th>
                  <th className="py-3 px-3 font-medium">Solved</th>
                  <th className="py-3 px-3 font-medium">Streak</th>
                  <th className="py-3 pl-3 pr-5 font-medium text-right">XP</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((e, i) => {
                  const isMe = user?.id === e.id;
                  return (
                    <tr
                      key={e.id}
                      className={`border-b border-[var(--border)]/60 last:border-0 ${isMe ? "bg-[var(--soft-bg)]/45" : ""}`}
                    >
                      <td className="py-3.5 pl-5 pr-3 font-bold text-[var(--text-secondary)]">
                        {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `#${i + 1}`}
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="flex items-center gap-2.5">
                          <div
                            className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white"
                            style={{ backgroundColor: e.avatar_color }}
                          >
                            {e.avatar}
                          </div>
                          <span className="font-semibold">{e.display_name}</span>
                          {isMe && <Badge variant="blue">You</Badge>}
                        </div>
                      </td>
                      <td className="py-3.5 px-3 text-xs text-[var(--text-secondary)]">{e.lessons_completed}</td>
                      <td className="py-3.5 px-3 text-xs text-[var(--text-secondary)]">{e.problems_solved}</td>
                      <td className="py-3.5 px-3">
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--warning)]">
                          <Flame className="h-3.5 w-3.5" /> {e.streak_days}d
                        </span>
                      </td>
                      <td className="py-3.5 pl-3 pr-5 text-right font-bold text-[var(--primary)]">{e.xp}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
