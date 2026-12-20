"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Search, Bookmark, ArrowRight } from "lucide-react";
import { ALL_PROBLEMS } from "@/lib/curriculum";
import { Badge, Card, DifficultyBadge, Input } from "@/components/ui/primitives";

export default function PracticeArenaPage() {
  const [search, setSearch] = useState("");
  const [day, setDay] = useState<string>("all");
  const [difficulty, setDifficulty] = useState<string>("all");
  const [tier, setTier] = useState<string>("all");
  const [status, setStatus] = useState<string>("all");
  const [topic, setTopic] = useState<string>("all");
  const [solved, setSolved] = useState<Set<string>>(new Set());
  const [attempted, setAttempted] = useState<Set<string>>(new Set());
  const [bookmarked, setBookmarked] = useState<Set<string>>(new Set());

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const d = params.get("day");
    if (d) setDay(d);

    fetch("/api/submissions")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data?.submissions) return;
        const sSet = new Set<string>();
        const aSet = new Set<string>();
        for (const s of data.submissions) {
          aSet.add(s.problem_slug);
          if (s.status === "accepted") sSet.add(s.problem_slug);
        }
        setSolved(sSet);
        setAttempted(aSet);
      })
      .catch(() => {});

    fetch("/api/bookmarks")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data?.bookmarks) return;
        setBookmarked(
          new Set(
            data.bookmarks
              .filter((b: { item_type: string }) => b.item_type === "problem")
              .map((b: { item_slug: string }) => b.item_slug)
          )
        );
      })
      .catch(() => {});
  }, []);

  const topics = useMemo(
    () => ["all", ...Array.from(new Set(ALL_PROBLEMS.map((p) => p.topic))).sort()],
    []
  );

  const filtered = useMemo(() => {
    return ALL_PROBLEMS.filter((p) => {
      if (day !== "all" && p.day !== Number(day)) return false;
      if (difficulty !== "all" && p.difficulty !== difficulty) return false;
      if (tier !== "all" && p.tier !== tier) return false;
      if (topic !== "all" && p.topic !== topic) return false;
      if (status === "solved" && !solved.has(p.slug)) return false;
      if (status === "unsolved" && solved.has(p.slug)) return false;
      if (status === "attempted" && (!attempted.has(p.slug) || solved.has(p.slug))) return false;
      if (status === "bookmarked" && !bookmarked.has(p.slug)) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        if (!p.title.toLowerCase().includes(q) && !p.topic.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [day, difficulty, tier, topic, status, search, solved, attempted, bookmarked]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-editorial text-3xl font-semibold">Practice Arena</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {ALL_PROBLEMS.length} graded Python problems — {solved.size} solved so far.
          </p>
        </div>
        <div className="flex gap-2">
          <Badge variant="blue">Essential: {ALL_PROBLEMS.filter((p) => p.tier === "essential").length}</Badge>
          <Badge variant="outline">Practice: {ALL_PROBLEMS.filter((p) => p.tier === "practice").length}</Badge>
          <Badge variant="warning">Challenge: {ALL_PROBLEMS.filter((p) => p.tier === "challenge").length}</Badge>
        </div>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search className="absolute top-3 left-3 h-4 w-4 text-[var(--text-secondary)]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search problem title or topic..."
              className="pl-9"
            />
          </div>
          <select value={day} onChange={(e) => setDay(e.target.value)} className="h-10 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 text-xs">
            <option value="all">All Days</option>
            {[1, 2, 3, 4, 5].map((d) => <option key={d} value={d}>Day {d}</option>)}
          </select>
          <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className="h-10 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 text-xs">
            <option value="all">All Difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
          <select value={tier} onChange={(e) => setTier(e.target.value)} className="h-10 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 text-xs">
            <option value="all">All Tiers</option>
            <option value="essential">Essential</option>
            <option value="practice">Practice</option>
            <option value="challenge">Challenge</option>
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="h-10 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 text-xs">
            <option value="all">All Status</option>
            <option value="solved">Solved</option>
            <option value="unsolved">Unsolved</option>
            <option value="attempted">Attempted</option>
            <option value="bookmarked">Bookmarked</option>
          </select>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[var(--text-secondary)]">Topic:</span>
          <select value={topic} onChange={(e) => setTopic(e.target.value)} className="h-8 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 text-xs">
            {topics.map((t) => (
              <option key={t} value={t}>{t === "all" ? "All topics" : t}</option>
            ))}
          </select>
          <span className="ml-auto text-[var(--text-secondary)]">Showing {filtered.length} problem(s)</span>
        </div>
      </Card>

      {/* Problem List */}
      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--bg)] text-xs text-[var(--text-secondary)]">
                <th className="py-3 pl-4 pr-2 font-medium w-10"></th>
                <th className="py-3 px-3 font-medium">Problem</th>
                <th className="py-3 px-3 font-medium">Day</th>
                <th className="py-3 px-3 font-medium">Topic</th>
                <th className="py-3 px-3 font-medium">Tier</th>
                <th className="py-3 px-3 font-medium">Difficulty</th>
                <th className="py-3 pl-3 pr-4 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => {
                const isSolved = solved.has(p.slug);
                const isBm = bookmarked.has(p.slug);
                return (
                  <tr
                    key={p.slug}
                    className="border-b border-[var(--border)]/60 last:border-0 hover:bg-[var(--card-hover)]/60 transition-colors"
                  >
                    <td className="py-3 pl-4 pr-2">
                      {isSolved ? (
                        <CheckCircle2 className="h-4 w-4 text-[var(--success)]" />
                      ) : isBm ? (
                        <Bookmark className="h-4 w-4 fill-current text-[var(--primary)]" />
                      ) : (
                        <span className="block h-2 w-2 rounded-full bg-[var(--border-strong)]" />
                      )}
                    </td>
                    <td className="py-3 px-3 font-medium text-[var(--text)]">
                      <Link href={`/practice/${p.slug}`} className="hover:text-[var(--primary)]">
                        {p.title}
                      </Link>
                    </td>
                    <td className="py-3 px-3 text-xs text-[var(--text-secondary)]">Day {p.day}</td>
                    <td className="py-3 px-3 text-xs text-[var(--text-secondary)]">{p.topic}</td>
                    <td className="py-3 px-3">
                      <Badge variant={p.tier === "essential" ? "blue" : p.tier === "challenge" ? "warning" : "outline"}>
                        {p.tier}
                      </Badge>
                    </td>
                    <td className="py-3 px-3">
                      <DifficultyBadge difficulty={p.difficulty} />
                    </td>
                    <td className="py-3 pl-3 pr-4 text-right">
                      <Link href={`/practice/${p.slug}`} className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--primary)] hover:underline">
                        Solve <ArrowRight className="h-3 w-3" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-xs text-[var(--text-secondary)]">
                    No problems match your current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
