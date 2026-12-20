"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Bug, CheckCircle2, ArrowRight } from "lucide-react";
import { DEBUGGING_CHALLENGES } from "@/lib/curriculum";
import { Badge, Card } from "@/components/ui/primitives";

export default function DebuggingLabPage() {
  const [done, setDone] = useState<Set<string>>(new Set());
  const [filterDay, setFilterDay] = useState<string>("all");

  useEffect(() => {
    fetch("/api/debugging/dbg-01-missing-colon/complete")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.progress) {
          setDone(new Set(d.progress.filter((p: { completed: number }) => p.completed).map((p: { debug_slug: string }) => p.debug_slug)));
        }
      })
      .catch(() => {});
  }, []);

  const list = filterDay === "all" ? DEBUGGING_CHALLENGES : DEBUGGING_CHALLENGES.filter((d) => d.day === Number(filterDay));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Badge variant="error"><Bug className="h-3 w-3" /> {DEBUGGING_CHALLENGES.length} Buggy Programs</Badge>
          <h1 className="font-editorial mt-2 text-3xl font-semibold">Debugging Lab</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Spot and fix syntax errors, off-by-one bugs, infinite loops, missing `self`, wrong exception ordering, and edge cases. {done.size} fixed so far!
          </p>
        </div>
        <select
          value={filterDay}
          onChange={(e) => setFilterDay(e.target.value)}
          className="h-9 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 text-xs"
        >
          <option value="all">All Days</option>
          {[1, 2, 3, 4, 5].map((d) => <option key={d} value={d}>Day {d}</option>)}
        </select>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((d) => {
          const isDone = done.has(d.slug);
          return (
            <Link key={d.slug} href={`/debugging/${d.slug}`}>
              <Card className={`h-full hover:border-[var(--primary)] transition-colors ${isDone ? "border-[var(--success)]/40" : ""}`}>
                <div className="flex items-center justify-between gap-2">
                  <Badge variant={isDone ? "success" : "outline"}>{d.errorCategory}</Badge>
                  <span className="text-[11px] text-[var(--text-secondary)]">Day {d.day}</span>
                </div>
                <h3 className="mt-2.5 text-sm font-semibold flex items-center gap-1.5">
                  {isDone && <CheckCircle2 className="h-4 w-4 text-[var(--success)] shrink-0" />}
                  {d.title}
                </h3>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">{d.description}</p>
                <div className="mt-3 flex items-center gap-1 text-xs font-semibold text-[var(--primary)]">
                  Fix Bug <ArrowRight className="h-3 w-3" />
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
