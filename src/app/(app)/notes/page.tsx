"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Printer, Plus, Trash2, Sparkles } from "lucide-react";
import { CHEAT_SHEETS, ALL_LESSONS } from "@/lib/curriculum";
import { Badge, Button, Card, Input, Textarea } from "@/components/ui/primitives";
import { useToast } from "@/components/providers/ToastProvider";

interface NoteRow {
  id: string;
  title: string;
  content: string;
  day_number: number | null;
  topic: string | null;
  updated_at: string;
}

export default function RevisionNotesPage() {
  const { toast } = useToast();
  const [notes, setNotes] = useState<NoteRow[]>([]);
  const [weakTopics, setWeakTopics] = useState<Array<{ topic: string; accuracy: number }>>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tab, setTab] = useState<"cheats" | "notes">("cheats");

  useEffect(() => {
    fetch("/api/notes")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setNotes(d?.notes || []))
      .catch(() => {});
    fetch("/api/dashboard")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setWeakTopics(d?.weakTopics || []))
      .catch(() => {});
  }, []);

  const addNote = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, content }),
    });
    if (res.ok) {
      const created = await res.json();
      setNotes((prev) => [created, ...prev]);
      setTitle("");
      setContent("");
      toast("Revision note saved!", { variant: "success" });
    }
  };

  const delNote = async (id: string) => {
    await fetch(`/api/notes?id=${id}`, { method: "DELETE" });
    setNotes((prev) => prev.filter((n) => n.id !== id));
    toast("Note deleted");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-editorial text-3xl font-semibold">Revision Notes &amp; Cheat Sheets</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Structured comparison tables, personal notes, weak-topic links, and print-to-PDF export.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => window.print()} className="no-print">
          <Printer className="h-3.5 w-3.5" /> Print / Save as PDF
        </Button>
      </div>

      {/* Personalised Weak Topic Revision Card */}
      <Card className="border-[var(--primary)]/30 bg-[var(--soft-bg)]/40 no-print">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-sm font-semibold text-[var(--primary)]">
              <Sparkles className="h-4 w-4" /> Revise My Weak Topics
            </div>
            {weakTopics.length === 0 ? (
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Complete more practice problems to generate personalised revision links.
              </p>
            ) : (
              <div className="mt-2 flex flex-wrap gap-2">
                {weakTopics.map((wt) => {
                  const lesson = ALL_LESSONS.find((l) => l.topic.toLowerCase().includes(wt.topic.toLowerCase().split(" ")[0]));
                  return (
                    <Link key={wt.topic} href={lesson ? `/lessons/${lesson.slug}` : "/practice"}>
                      <Badge variant="error">{wt.topic} ({wt.accuracy}%) → Revise</Badge>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
          <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--card)] p-1">
            <button
              onClick={() => setTab("cheats")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${tab === "cheats" ? "bg-[var(--primary)] text-white dark:text-[#0B1120]" : "text-[var(--text-secondary)]"}`}
            >
              Cheat Sheets
            </button>
            <button
              onClick={() => setTab("notes")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${tab === "notes" ? "bg-[var(--primary)] text-white dark:text-[#0B1120]" : "text-[var(--text-secondary)]"}`}
            >
              My Notes ({notes.length})
            </button>
          </div>
        </div>
      </Card>

      {tab === "cheats" ? (
        <div className="space-y-5">
          {CHEAT_SHEETS.map((sheet) => (
            <Card key={sheet.title} className="overflow-hidden">
              <h2 className="mb-3 text-base font-semibold">{sheet.title}</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border)] text-[var(--text-secondary)]">
                      {sheet.headers.map((h) => (
                        <th key={h} className="py-2 pr-4 font-semibold">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {sheet.rows.map((row, ri) => (
                      <tr key={ri} className="border-b border-[var(--border)]/60 last:border-0">
                        {row.map((cell, ci) => (
                          <td key={ci} className={`py-2.5 pr-4 ${ci === 0 ? "font-semibold text-[var(--primary)]" : "font-code text-[var(--text)]"}`}>
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="space-y-5">
          <Card className="no-print">
            <h2 className="mb-3 flex items-center gap-1.5 text-sm font-semibold">
              <Plus className="h-4 w-4 text-[var(--primary)]" /> Add Revision Note
            </h2>
            <form onSubmit={addNote} className="space-y-3">
              <Input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Note title (e.g., Tricky Slicing Cases)" />
              <Textarea required rows={4} value={content} onChange={(e) => setContent(e.target.value)} placeholder="Write key takeaways, syntax reminders, or mistakes to avoid..." />
              <Button type="submit" size="sm">Save Note</Button>
            </form>
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            {notes.map((n) => (
              <Card key={n.id} className="flex flex-col">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-semibold">{n.title}</h3>
                  <button onClick={() => delNote(n.id)} className="text-[var(--text-secondary)] hover:text-[var(--error)] no-print cursor-pointer">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-[var(--text-secondary)]">
                  {n.content}
                </p>
              </Card>
            ))}
            {notes.length === 0 && (
              <p className="text-xs text-[var(--text-secondary)]">No personal notes yet. Add one above!</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
