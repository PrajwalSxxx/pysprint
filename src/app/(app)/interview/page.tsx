"use client";

import React, { useMemo, useState } from "react";
import { ChevronDown, Layers, Search, RotateCcw } from "lucide-react";
import { INTERVIEW_QAS } from "@/lib/curriculum";
import { Badge, Button, Card, CodeBlock, DifficultyBadge, Input } from "@/components/ui/primitives";

export default function InterviewPrepPage() {
  const [mode, setMode] = useState<"list" | "flashcards">("list");
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [openId, setOpenId] = useState<string | null>(INTERVIEW_QAS[0].id);
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(INTERVIEW_QAS.map((q) => q.category)))],
    []
  );

  const filtered = useMemo(
    () =>
      INTERVIEW_QAS.filter((q) => {
        if (category !== "All" && q.category !== category) return false;
        if (search.trim()) {
          const s = search.toLowerCase();
          if (!q.question.toLowerCase().includes(s) && !q.answer.toLowerCase().includes(s)) return false;
        }
        return true;
      }),
    [category, search]
  );

  const activeCard = filtered[cardIdx % Math.max(1, filtered.length)];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Badge variant="blue">{INTERVIEW_QAS.length} Curated Q&amp;As</Badge>
          <h1 className="font-editorial mt-2 text-3xl font-semibold">Interview Preparation</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            College viva, technical round, and placement preparation with expandable answers and interactive flashcards.
          </p>
        </div>
        <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--card)] p-1">
          <button
            onClick={() => setMode("list")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${mode === "list" ? "bg-[var(--primary)] text-white dark:text-[#0B1120]" : "text-[var(--text-secondary)]"}`}
          >
            Q&amp;A Bank
          </button>
          <button
            onClick={() => { setMode("flashcards"); setFlipped(false); }}
            className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${mode === "flashcards" ? "bg-[var(--primary)] text-white dark:text-[#0B1120]" : "text-[var(--text-secondary)]"}`}
          >
            <Layers className="h-3 w-3" /> Flashcards
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-full sm:w-72">
          <Search className="absolute top-3 left-3 h-4 w-4 text-[var(--text-secondary)]" />
          <Input value={search} onChange={(e) => { setSearch(e.target.value); setCardIdx(0); }} placeholder="Search questions..." className="pl-9" />
        </div>
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => { setCategory(c); setCardIdx(0); setFlipped(false); }}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium cursor-pointer ${
              category === c ? "border-[var(--primary)] bg-[var(--soft-bg)] text-[var(--primary)]" : "border-[var(--border)] bg-[var(--card)] text-[var(--text-secondary)]"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {mode === "list" ? (
        <div className="space-y-2.5">
          {filtered.map((q) => {
            const open = openId === q.id;
            return (
              <Card key={q.id} className="p-0 overflow-hidden">
                <button
                  onClick={() => setOpenId(open ? null : q.id)}
                  className="flex w-full items-center justify-between gap-3 p-4 text-left cursor-pointer hover:bg-[var(--card-hover)]/50"
                >
                  <div className="min-w-0">
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <Badge variant="outline">{q.category}</Badge>
                      <DifficultyBadge difficulty={q.difficulty} />
                    </div>
                    <div className="text-sm font-semibold text-[var(--text)]">{q.question}</div>
                  </div>
                  <ChevronDown className={`h-4 w-4 shrink-0 text-[var(--text-secondary)] transition-transform ${open ? "rotate-180" : ""}`} />
                </button>
                {open && (
                  <div className="border-t border-[var(--border)] bg-[var(--bg)]/60 p-4 space-y-2.5 text-sm leading-relaxed text-[var(--text)]">
                    <p>{q.answer}</p>
                    {q.codeExample && <CodeBlock code={q.codeExample} />}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      ) : activeCard ? (
        <div className="mx-auto max-w-xl space-y-4">
          <div className="text-center text-xs text-[var(--text-secondary)]">
            Card {(cardIdx % filtered.length) + 1} of {filtered.length} · Click card to flip
          </div>
          <button
            onClick={() => setFlipped((f) => !f)}
            className="surface-card flex min-h-[260px] w-full flex-col items-center justify-center p-8 text-center shadow-md transition-all hover:border-[var(--primary)] cursor-pointer"
          >
            <Badge variant={flipped ? "success" : "blue"} className="mb-4">
              {flipped ? "Answer" : `${activeCard.category} · Question`}
            </Badge>
            <p className={flipped ? "text-sm leading-relaxed text-[var(--text)]" : "font-editorial text-xl font-semibold text-[var(--text)]"}>
              {flipped ? activeCard.answer : activeCard.question}
            </p>
            <span className="mt-6 inline-flex items-center gap-1 text-[11px] text-[var(--text-secondary)]">
              <RotateCcw className="h-3 w-3" /> Tap to flip
            </span>
          </button>
          <div className="flex justify-center gap-3">
            <Button variant="outline" onClick={() => { setFlipped(false); setCardIdx((i) => (i - 1 + filtered.length) % filtered.length); }}>
              Previous
            </Button>
            <Button onClick={() => { setFlipped(false); setCardIdx((i) => (i + 1) % filtered.length); }}>
              Next Card
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
