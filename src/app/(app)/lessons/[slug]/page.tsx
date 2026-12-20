"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Eye,
  Play,
  BookOpen,
  Code2,
  Lightbulb,
  AlertTriangle,
  Briefcase,
  Sparkles,
} from "lucide-react";
import { ALL_LESSONS, getLessonBySlug } from "@/lib/curriculum";
import { pyodideClient } from "@/lib/pyodide-client";
import type { TraceFrame } from "@/lib/types";
import { Badge, Button, Card, CodeBlock } from "@/components/ui/primitives";
import { PythonEditor } from "@/components/editor/PythonEditor";
import { TraceVisualiser } from "@/components/visualiser/TraceVisualiser";
import { BlueprintStoryboard } from "@/components/visualiser/BlueprintStoryboard";
import { useToast } from "@/components/providers/ToastProvider";

export default function LessonPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const lesson = getLessonBySlug(slug);
  const { toast } = useToast();

  const [tab, setTab] = useState<"learn" | "visualise" | "practise">("learn");
  const [completed, setCompleted] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [code, setCode] = useState(lesson?.playgroundCode || "");
  const [traceCode, setTraceCode] = useState(lesson?.exampleCode || "");
  const [stdin, setStdin] = useState(lesson?.exampleInput || "");
  const [output, setOutput] = useState("");
  const [errorOut, setErrorOut] = useState("");
  const [running, setRunning] = useState(false);
  const [tracing, setTracing] = useState(false);
  const [frames, setFrames] = useState<TraceFrame[]>([]);
  const [traceErr, setTraceErr] = useState<string | null>(null);
  const [highlightLine, setHighlightLine] = useState<number | null>(null);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [predictSubmitted, setPredictSubmitted] = useState(false);

  const idx = ALL_LESSONS.findIndex((l) => l.slug === slug);
  const prevLesson = idx > 0 ? ALL_LESSONS[idx - 1] : null;
  const nextLesson = idx >= 0 && idx < ALL_LESSONS.length - 1 ? ALL_LESSONS[idx + 1] : null;

  useEffect(() => {
    if (!lesson) return;
    fetch(`/api/lessons/${lesson.slug}/complete`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.progress) {
          setCompleted(Boolean(d.progress.completed));
          if (d.progress.saved_code) setCode(d.progress.saved_code);
        }
      })
      .catch(() => {});
  }, [lesson]);

  if (!lesson) {
    return (
      <Card className="p-10 text-center">
        <h1 className="text-lg font-semibold">Lesson not found</h1>
        <Link href="/learn" className="mt-4 inline-block">
          <Button>Back to My Learning</Button>
        </Link>
      </Card>
    );
  }

  const runPlayground = async () => {
    setRunning(true);
    setErrorOut("");
    try {
      const res = await pyodideClient.runCode(code, stdin);
      setOutput(res.stdout);
      setErrorOut(res.stderr);
      fetch(`/api/lessons/${lesson.slug}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ savedCode: code, activeTab: tab }),
      }).catch(() => {});
    } finally {
      setRunning(false);
    }
  };

  const runTrace = async () => {
    setTracing(true);
    setTraceErr(null);
    try {
      const res = await pyodideClient.traceCode(traceCode, stdin, 180);
      setFrames(res.frames || []);
      setTraceErr(res.errorType ? res.stderr : null);
    } finally {
      setTracing(false);
    }
  };

  const handleMarkComplete = async () => {
    const res = await fetch(`/api/lessons/${lesson.slug}/complete`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: true, savedCode: code, activeTab: tab }),
    });
    if (res.ok) {
      const data = await res.json();
      setCompleted(true);
      toast(
        data.xpAwarded ? `Lesson completed! +${data.xpAwarded} XP` : "Lesson already completed",
        { variant: "success" }
      );
    }
  };

  const handleBookmark = async () => {
    const res = await fetch("/api/bookmarks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        itemType: "lesson",
        itemSlug: lesson.slug,
        title: lesson.title,
        subtitle: `Day ${lesson.day} · ${lesson.topic}`,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setBookmarked(data.bookmarked);
      toast(data.bookmarked ? "Added to Bookmarks" : "Removed from Bookmarks");
    }
  };

  const handlePredict = async () => {
    if (selectedOpt === null) return;
    setPredictSubmitted(true);
    const correct = selectedOpt === lesson.predictOutput.correctIndex;
    await fetch(`/api/lessons/${lesson.slug}/complete`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ predictAnswered: true, predictCorrect: correct }),
    }).catch(() => {});
    toast(correct ? "Correct prediction! +15 XP" : "Not quite — check the explanation!", {
      variant: correct ? "success" : "info",
    });
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
            <Link href={`/roadmap?day=${lesson.day}`} className="hover:text-[var(--primary)]">
              Day {lesson.day}
            </Link>
            <span>/</span>
            <span>Lesson {lesson.order}</span>
            <span>·</span>
            <Badge variant="blue">{lesson.topic}</Badge>
            <span>{lesson.estimatedMinutes} min</span>
          </div>
          <h1 className="font-editorial mt-1.5 text-2xl font-semibold sm:text-3xl">
            {lesson.title}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleBookmark}>
            <Bookmark className={`h-3.5 w-3.5 ${bookmarked ? "fill-current text-[var(--primary)]" : ""}`} />
            {bookmarked ? "Saved" : "Bookmark"}
          </Button>
          <Button
            variant={completed ? "success" : "primary"}
            size="sm"
            onClick={handleMarkComplete}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            {completed ? "Completed" : "Mark Complete"}
          </Button>
        </div>
      </div>

      {/* 3-Tab Switcher (keeps state alive) */}
      <div className="inline-flex rounded-2xl border border-[var(--border)] bg-[var(--card)] p-1">
        {[
          { id: "learn" as const, label: "Learn", icon: BookOpen },
          { id: "visualise" as const, label: "Visualise", icon: Eye },
          { id: "practise" as const, label: "Practise", icon: Code2 },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-all cursor-pointer ${
                tab === t.id
                  ? "bg-[var(--primary)] text-white dark:text-[#0B1120]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text)]"
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: LEARN */}
      <div className={tab === "learn" ? "space-y-5" : "hidden"}>
        <Card className="bg-[var(--soft-bg)]/50 border-[var(--soft)]">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--primary)]">
            Learning Objective
          </div>
          <p className="mt-1 text-sm font-medium text-[var(--text)]">{lesson.objective}</p>
        </Card>

        <div className="grid gap-5 lg:grid-cols-2">
          <Card>
            <h2 className="text-base font-semibold">Simple Explanation</h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              {lesson.explanation}
            </p>
            <div className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--primary)]">
                <Lightbulb className="h-3.5 w-3.5" /> Real-life Analogy
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text)]">{lesson.analogy}</p>
            </div>
          </Card>

          <Card>
            <h2 className="text-base font-semibold">Syntax & Working Example</h2>
            <CodeBlock code={lesson.syntax} className="mt-2" />
            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs font-medium text-[var(--text-secondary)]">Example Program</span>
              <button
                onClick={() => {
                  setTab("visualise");
                  runTrace();
                }}
                className="text-xs font-semibold text-[var(--primary)] hover:underline cursor-pointer"
              >
                Step through visually →
              </button>
            </div>
            <CodeBlock code={lesson.exampleCode} className="mt-1.5" />
          </Card>
        </div>

        {/* Line by Line + Dry Run Table */}
        <div className="grid gap-5 lg:grid-cols-2">
          <Card>
            <h2 className="mb-3 text-base font-semibold">Line-by-Line Walkthrough</h2>
            <div className="space-y-2">
              {lesson.lineByLine.map((row, i) => (
                <div key={i} className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
                  <code className="font-code block text-xs font-semibold text-[var(--primary)]">
                    {row.line}
                  </code>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">{row.explanation}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <h2 className="mb-3 text-base font-semibold">Dry-Run Trace Table</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--border)] text-[var(--text-secondary)]">
                    <th className="py-2 pr-3 font-medium">Step</th>
                    <th className="py-2 pr-3 font-medium">Values</th>
                    <th className="py-2 font-medium">Output</th>
                  </tr>
                </thead>
                <tbody>
                  {lesson.dryRun.map((r, i) => (
                    <tr key={i} className="border-b border-[var(--border)]/60 last:border-0">
                      <td className="py-2 pr-3 font-semibold">{r.step}</td>
                      <td className="font-code py-2 pr-3 text-[var(--primary)]">{r.values}</td>
                      <td className="font-code py-2 text-[var(--text)]">{r.output || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Predict the Output */}
        <Card>
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[var(--primary)]" />
            <h2 className="text-base font-semibold">Predict the Output</h2>
          </div>
          <CodeBlock code={lesson.predictOutput.code} className="mt-3" />
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {lesson.predictOutput.options.map((opt, i) => {
              const chosen = selectedOpt === i;
              const isCorrect = i === lesson.predictOutput.correctIndex;
              let style = "border-[var(--border)] bg-[var(--bg)]";
              if (predictSubmitted) {
                if (isCorrect) style = "border-[var(--success)] bg-[var(--success-soft)]";
                else if (chosen) style = "border-[var(--error)] bg-[var(--error-soft)]";
              } else if (chosen) {
                style = "border-[var(--primary)] bg-[var(--soft-bg)]";
              }
              return (
                <button
                  key={i}
                  onClick={() => !predictSubmitted && setSelectedOpt(i)}
                  className={`font-code whitespace-pre-wrap rounded-xl border p-3 text-left text-xs transition-all cursor-pointer ${style}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            {!predictSubmitted ? (
              <Button size="sm" disabled={selectedOpt === null} onClick={handlePredict}>
                Check Answer
              </Button>
            ) : (
              <p className="text-xs text-[var(--text)]">
                <strong>Explanation:</strong> {lesson.predictOutput.explanation}
              </p>
            )}
          </div>
        </Card>

        {/* Common Mistakes, Interview Q&A, Summary */}
        <div className="grid gap-5 md:grid-cols-3">
          <Card>
            <h3 className="flex items-center gap-1.5 text-sm font-semibold text-[var(--warning)]">
              <AlertTriangle className="h-4 w-4" /> Common Mistakes
            </h3>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs text-[var(--text-secondary)]">
              {lesson.commonMistakes.map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ul>
          </Card>

          <Card>
            <h3 className="flex items-center gap-1.5 text-sm font-semibold text-[var(--primary)]">
              <Briefcase className="h-4 w-4" /> Interview Question
            </h3>
            <p className="mt-2 text-xs font-semibold text-[var(--text)]">{lesson.interviewQuestion.q}</p>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              {lesson.interviewQuestion.a}
            </p>
          </Card>

          <Card>
            <h3 className="text-sm font-semibold">Revision Summary</h3>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs text-[var(--text-secondary)]">
              {lesson.summary.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </Card>
        </div>
      </div>

      {/* TAB 2: VISUALISE */}
      <div className={tab === "visualise" ? "space-y-5" : "hidden"}>
        <BlueprintStoryboard diagramKey={lesson.visualType} compact />

        <div className="border-t-2 border-dashed border-[var(--border)] pt-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[var(--text)]">Live Code Tracer (Pyodide sys.settrace)</h3>
              <p className="text-xs text-[var(--text-secondary)]">Edit the example code below and step through real runtime snapshots.</p>
            </div>
            <Button size="sm" onClick={runTrace} loading={tracing}>
              <Eye className="h-3.5 w-3.5" /> Trace &amp; Visualise
            </Button>
          </div>
          <div className="grid gap-4 lg:grid-cols-5">
            <div className="lg:col-span-2 space-y-2.5">
              <PythonEditor
                value={traceCode}
                onChange={setTraceCode}
                height="310px"
                highlightLine={highlightLine}
                onRun={runTrace}
              />
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  Custom Input (stdin)
                </label>
                <textarea
                  value={stdin}
                  onChange={(e) => setStdin(e.target.value)}
                  rows={2}
                  placeholder="Optional input lines..."
                  className="font-code w-full rounded-xl border border-[var(--border)] bg-[var(--card)] p-2.5 text-xs focus:border-[var(--primary)] focus:outline-none"
                />
              </div>
            </div>

            <div className="lg:col-span-3">
              <TraceVisualiser
                code={traceCode}
                frames={frames}
                mode={lesson.visualType}
                runtimeError={traceErr}
                onHighlightLine={setHighlightLine}
                onRunTrace={runTrace}
                tracing={tracing}
                compact
              />
            </div>
          </div>
        </div>
      </div>

      {/* TAB 3: PRACTISE */}
      <div className={tab === "practise" ? "space-y-4" : "hidden"}>
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold">Live Playground (Ctrl + Enter to run)</span>
              <Button size="sm" onClick={runPlayground} loading={running}>
                <Play className="h-3.5 w-3.5" /> Run Code
              </Button>
            </div>
            <PythonEditor value={code} onChange={setCode} height="340px" onRun={runPlayground} />
          </div>

          <div className="flex flex-col gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                Custom Input (stdin)
              </label>
              <textarea
                value={stdin}
                onChange={(e) => setStdin(e.target.value)}
                rows={3}
                className="font-code w-full rounded-xl border border-[var(--border)] bg-[var(--card)] p-3 text-xs focus:border-[var(--primary)] focus:outline-none"
              />
            </div>
            <div className="flex-1">
              <div className="mb-1 text-xs font-medium text-[var(--text-secondary)]">Output Console</div>
              <pre className="font-code min-h-[160px] whitespace-pre-wrap rounded-xl border border-[var(--border)] bg-[#0F172A] p-4 text-xs text-[#E2E8F0]">
                {output || (errorOut ? "" : "Run your code to see output here...")}
                {errorOut && <span className="text-red-400">{errorOut}</span>}
              </pre>
            </div>
            <Card className="flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-[var(--text)]">Independent Practice Problem</div>
                <div className="text-xs text-[var(--text-secondary)]">Apply this lesson on a graded challenge.</div>
              </div>
              <Link href={`/practice/${lesson.practiceSlug}`}>
                <Button size="sm" variant="secondary">
                  Solve Problem <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </Card>
          </div>
        </div>
      </div>

      {/* Previous / Next Navigation */}
      <div className="flex items-center justify-between border-t border-[var(--border)] pt-4">
        {prevLesson ? (
          <Link href={`/lessons/${prevLesson.slug}`}>
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-3.5 w-3.5" /> {prevLesson.title}
            </Button>
          </Link>
        ) : (
          <div />
        )}
        {nextLesson && (
          <Link href={`/lessons/${nextLesson.slug}`}>
            <Button size="sm">
              {nextLesson.title} <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        )}
      </div>
    </div>
  );
}
