"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Play,
  Send,
  Bookmark,
  Lightbulb,
  CheckCircle2,
  XCircle,
  Brain,
  BookOpen,
  History,
  Eye,
  ArrowLeft,
  Clock,
  Lock,
  Sparkles,
} from "lucide-react";
import { getProblemBySlug } from "@/lib/curriculum";
import { pyodideClient } from "@/lib/pyodide-client";
import type { TestCaseResult } from "@/lib/types";
import { PythonEditor } from "@/components/editor/PythonEditor";
import { Badge, Button, Card, CodeBlock, DifficultyBadge } from "@/components/ui/primitives";
import { useToast } from "@/components/providers/ToastProvider";
import { getRelativeTime } from "@/lib/utils";

interface SubmissionRow {
  id: string;
  status: string;
  passed_tests: number;
  total_tests: number;
  runtime_ms: number;
  independent: number;
  created_at: string;
}

const THINKING_PROMPTS = [
  "What is the question asking?",
  "What is the input?",
  "What is the expected output?",
  "Solve one example manually:",
  "Which data structure fits best?",
  "Steps in plain English:",
  "Edge cases to consider:",
];

export default function ProblemDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const router = useRouter();
  const { toast } = useToast();
  const problem = getProblemBySlug(slug);

  const [leftTab, setLeftTab] = useState<"desc" | "think" | "hints" | "editorial" | "history">("desc");
  const [code, setCode] = useState(problem?.starterCode || "");
  const [scratchpad, setScratchpad] = useState("");
  const [customIn, setCustomIn] = useState(problem?.tests[0]?.input || "");
  const [hintsUnlocked, setHintsUnlocked] = useState(0);
  const [bookmarked, setBookmarked] = useState(false);
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [customOut, setCustomOut] = useState("");
  const [customErr, setCustomErr] = useState("");
  const [testResults, setTestResults] = useState<TestCaseResult[]>([]);
  const [verdict, setVerdict] = useState<string | null>(null);
  const [submissions, setSubmissions] = useState<SubmissionRow[]>([]);
  const [mistakeAdvice, setMistakeAdvice] = useState<string | null>(null);
  const [explainingMistake, setExplainingMistake] = useState(false);

  const handleExplainMistake = async () => {
    if (!problem) return;
    setExplainingMistake(true);
    try {
      const failed = testResults.find((r) => !r.passed);
      const errDetail =
        customErr ||
        (failed ? `Test #${failed.index} Expected: ${failed.expected} | Actual: ${failed.actual} | ${failed.error || ""}` : "");
      const res = await fetch("/api/ai-tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "explain_mistake",
          prompt: `Problem: ${problem.title}. Student error or mismatch: ${errDetail || "Not passing tests"}. Explain the mistake cleanly without revealing the full answer code.`,
          code,
        }),
      });
      if (res.ok) {
        const d = await res.json();
        setMistakeAdvice(d.reply || d.answer || "Check boundary conditions and variable types line by line.");
      }
    } finally {
      setExplainingMistake(false);
    }
  };

  useEffect(() => {
    if (!problem) return;
    fetch(`/api/submissions?slug=${problem.slug}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.submissions) setSubmissions(d.submissions);
        if (d?.draft?.code) setCode(d.draft.code);
        if (d?.draft?.scratchpad) setScratchpad(d.draft.scratchpad);
        if (d?.draft?.hints_unlocked) setHintsUnlocked(d.draft.hints_unlocked);
      })
      .catch(() => {});
  }, [problem]);

  // Autosave draft
  useEffect(() => {
    if (!problem) return;
    const t = setTimeout(() => {
      fetch("/api/submissions", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ problemSlug: problem.slug, code, scratchpad, hintsUnlocked }),
      }).catch(() => {});
    }, 1500);
    return () => clearTimeout(t);
  }, [code, scratchpad, hintsUnlocked, problem]);

  if (!problem) {
    return (
      <Card className="p-10 text-center">
        <p className="font-semibold">Problem not found.</p>
        <Link href="/practice" className="mt-4 inline-block"><Button>Back to Arena</Button></Link>
      </Card>
    );
  }

  const handleRunCustom = async () => {
    setRunning(true);
    setVerdict(null);
    setCustomOut("");
    setCustomErr("");
    try {
      const res = await pyodideClient.runCode(code, customIn);
      setCustomOut(res.stdout);
      setCustomErr(res.stderr);
    } finally {
      setRunning(false);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setVerdict(null);
    setTestResults([]);
    try {
      // Prefer optional isolated server-side grader when enabled so hidden tests stay server-side
      let results: TestCaseResult[] | null = null;
      const serverRes = await fetch("/api/grade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ problemSlug: problem.slug, code }),
      }).catch(() => null);

      if (serverRes && serverRes.ok) {
        const sd = await serverRes.json();
        if (sd.available && Array.isArray(sd.results)) {
          results = sd.results;
        }
      }

      if (!results) {
        results = await pyodideClient.runTests(code, problem.tests);
      }

      setTestResults(results);
      const passedCount = results.filter((r) => r.passed).length;
      const allPassed = passedCount === results.length;
      const firstErr = results.find((r) => r.error)?.error || "";
      const status = allPassed
        ? "accepted"
        : firstErr.toLowerCase().includes("syntaxerror")
        ? "syntax_error"
        : firstErr.toLowerCase().includes("time limit")
        ? "timeout"
        : firstErr
        ? "runtime_error"
        : "wrong_answer";

      setVerdict(status);
      const avgMs = Math.round(results.reduce((a, b) => a + b.runtimeMs, 0) / Math.max(1, results.length));

      const subRes = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          problemSlug: problem.slug,
          code,
          status,
          passedTests: passedCount,
          totalTests: results.length,
          runtimeMs: avgMs,
          hintsUsed: hintsUnlocked,
          thinkingNotes: scratchpad,
          errorMessage: firstErr,
        }),
      });

      if (subRes.ok) {
        const sData = await subRes.json();
        toast(
          allPassed
            ? sData.xpAwarded
              ? `Accepted! +${sData.xpAwarded} XP${sData.independent ? " (Independent Bonus!)" : ""}`
              : "Accepted! All test cases passed."
            : `${passedCount}/${results.length} test cases passed`,
          { variant: allPassed ? "success" : "error" }
        );
        const listRes = await fetch(`/api/submissions?slug=${problem.slug}`);
        if (listRes.ok) {
          const ld = await listRes.json();
          setSubmissions(ld.submissions || []);
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleBookmark = async () => {
    const res = await fetch("/api/bookmarks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        itemType: "problem",
        itemSlug: problem.slug,
        title: problem.title,
        subtitle: `Day ${problem.day} · ${problem.difficulty}`,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setBookmarked(data.bookmarked);
      toast(data.bookmarked ? "Problem bookmarked" : "Bookmark removed");
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link href="/practice">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4" /> Arena
            </Button>
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-bold sm:text-xl">{problem.title}</h1>
              <DifficultyBadge difficulty={problem.difficulty} />
              <Badge variant="blue">{problem.tier}</Badge>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              Day {problem.day} · {problem.topic}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleBookmark}>
            <Bookmark className={`h-3.5 w-3.5 ${bookmarked ? "fill-current text-[var(--primary)]" : ""}`} />
            {bookmarked ? "Saved" : "Bookmark"}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              sessionStorage.setItem("pysprint_visual_code", code);
              sessionStorage.setItem("pysprint_visual_stdin", customIn);
              router.push("/visual-lab?custom=1");
            }}
          >
            <Eye className="h-3.5 w-3.5" /> Watch My Code Execute
          </Button>
        </div>
      </div>

      {/* Split Workspace */}
      <div className="grid gap-4 lg:grid-cols-12">
        {/* Left pane */}
        <Card className="lg:col-span-5 flex flex-col max-h-[calc(100vh-140px)] overflow-y-auto p-0">
          <div className="sticky top-0 z-10 flex flex-wrap gap-1 border-b border-[var(--border)] bg-[var(--card)] p-2">
            {[
              { id: "desc" as const, label: "Problem", icon: BookOpen },
              { id: "think" as const, label: "Think", icon: Brain },
              { id: "hints" as const, label: `Hints (${hintsUnlocked}/4)`, icon: Lightbulb },
              { id: "editorial" as const, label: "Editorial", icon: CheckCircle2 },
              { id: "history" as const, label: "History", icon: History },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => setLeftTab(t.id)}
                  className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
                    leftTab === t.id
                      ? "bg-[var(--soft-bg)] text-[var(--primary)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text)]"
                  }`}
                >
                  <Icon className="h-3 w-3" /> {t.label}
                </button>
              );
            })}
          </div>

          <div className="p-5 text-sm space-y-4">
            {leftTab === "desc" && (
              <>
                <p className="leading-relaxed text-[var(--text)]">{problem.statement}</p>
                <div className="grid gap-3 rounded-xl bg-[var(--bg)] p-3.5 text-xs border border-[var(--border)]">
                  <div><strong className="text-[var(--text)]">Input Format:</strong> <span className="text-[var(--text-secondary)]">{problem.inputFormat}</span></div>
                  <div><strong className="text-[var(--text)]">Output Format:</strong> <span className="text-[var(--text-secondary)]">{problem.outputFormat}</span></div>
                  <div><strong className="text-[var(--text)]">Constraints:</strong> <code className="font-code text-[var(--primary)]">{problem.constraints}</code></div>
                </div>
                <div className="space-y-3">
                  <div className="text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
                    Examples
                  </div>
                  {problem.tests.filter((t) => !t.hidden).slice(0, 3).map((tc, i) => (
                    <div key={i} className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-xs">
                      <div className="font-semibold mb-1.5">Example {i + 1}</div>
                      <div className="grid gap-2 sm:grid-cols-2">
                        <div>
                          <div className="text-[10px] text-[var(--text-secondary)]">Input</div>
                          <pre className="font-code mt-0.5 rounded bg-[var(--card)] p-2 border border-[var(--border)]">{tc.input || "(empty)"}</pre>
                        </div>
                        <div>
                          <div className="text-[10px] text-[var(--text-secondary)]">Output</div>
                          <pre className="font-code mt-0.5 rounded bg-[var(--card)] p-2 border border-[var(--border)]">{tc.expected}</pre>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {leftTab === "think" && (
              <div className="space-y-3">
                <div className="rounded-xl bg-[var(--soft-bg)]/70 p-3 text-xs text-[var(--text)]">
                  <strong>Independent Problem-Solving Mode:</strong> Break the problem down here before writing code or unlocking hints. Solving without hints earns a <strong>+15 XP bonus</strong>!
                </div>
                <div className="space-y-1.5 text-xs text-[var(--text-secondary)]">
                  {THINKING_PROMPTS.map((q, i) => (
                    <div key={i} className="flex gap-2">
                      <span className="font-bold text-[var(--primary)]">{i + 1}.</span>
                      <span>{q}</span>
                    </div>
                  ))}
                </div>
                <textarea
                  value={scratchpad}
                  onChange={(e) => setScratchpad(e.target.value)}
                  rows={10}
                  placeholder="Write your approach, manual dry run, and edge cases here (autosaved)..."
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-xs leading-relaxed focus:border-[var(--primary)] focus:outline-none"
                />
              </div>
            )}

            {leftTab === "hints" && (
              <div className="space-y-3">
                <p className="text-xs text-[var(--text-secondary)]">
                  Reveal one hint at a time so you still practice thinking independently.
                </p>
                {["General Concept", "Programming Pattern", "Pseudocode Idea", "Partial Starter"].map((label, i) => (
                  <div key={i} className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">Hint {i + 1}: {label}</span>
                      {hintsUnlocked <= i && (
                        <Button size="xs" variant="outline" onClick={() => setHintsUnlocked(i + 1)}>
                          <Lock className="h-3 w-3" /> Reveal
                        </Button>
                      )}
                    </div>
                    {hintsUnlocked > i && (
                      <pre className="font-code mt-2 whitespace-pre-wrap text-[var(--primary)]">
                        {problem.hints[i]}
                      </pre>
                    )}
                  </div>
                ))}
              </div>
            )}

            {leftTab === "editorial" && (
              <div className="space-y-4 text-xs">
                <p className="text-sm leading-relaxed text-[var(--text)]">{problem.editorial}</p>
                <div className="flex gap-3">
                  <Badge variant="blue">Time: {problem.timeComplexity}</Badge>
                  <Badge variant="outline">Space: {problem.spaceComplexity}</Badge>
                </div>
                {problem.alternativeApproach && (
                  <div className="rounded-xl bg-[var(--bg)] p-3 border border-[var(--border)]">
                    <strong>Alternative:</strong> {problem.alternativeApproach}
                  </div>
                )}
                <div>
                  <div className="mb-1.5 font-semibold">Reference Solution</div>
                  <CodeBlock code={problem.solution} />
                </div>
              </div>
            )}

            {leftTab === "history" && (
              <div className="space-y-2 text-xs">
                {submissions.length === 0 ? (
                  <p className="text-[var(--text-secondary)]">No submissions for this problem yet.</p>
                ) : (
                  submissions.map((s) => (
                    <div key={s.id} className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
                      <div className="flex items-center gap-2">
                        <Badge variant={s.status === "accepted" ? "success" : "error"}>
                          {s.status.replace("_", " ")}
                        </Badge>
                        <span>{s.passed_tests}/{s.total_tests} tests</span>
                        <span className="text-[var(--text-secondary)]">{s.runtime_ms}ms</span>
                      </div>
                      <span className="text-[var(--text-secondary)]">{getRelativeTime(s.created_at)}</span>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </Card>

        {/* Right pane: Editor + Results */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">
              Python 3 · Ctrl + Enter to run
            </span>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={handleRunCustom} loading={running}>
                <Play className="h-3.5 w-3.5" /> Run Custom
              </Button>
              <Button size="sm" onClick={handleSubmit} loading={submitting}>
                <Send className="h-3.5 w-3.5" /> Submit Solution
              </Button>
            </div>
          </div>

          <PythonEditor value={code} onChange={setCode} height="360px" onRun={handleRunCustom} />

          {/* Verdict & Test Results */}
          {verdict && (
            <Card className={`p-4 ${verdict === "accepted" ? "border-[var(--success)]/50 bg-[var(--success-soft)]/20" : "border-[var(--error)]/50 bg-[var(--error-soft)]/20"}`}>
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2 font-semibold text-sm">
                  {verdict === "accepted" ? (
                    <CheckCircle2 className="h-5 w-5 text-[var(--success)]" />
                  ) : (
                    <XCircle className="h-5 w-5 text-[var(--error)]" />
                  )}
                  <span className="capitalize">{verdict.replace("_", " ")}</span>
                </div>
                <span className="text-xs text-[var(--text-secondary)]">
                  {testResults.filter((r) => r.passed).length} / {testResults.length} passed
                </span>
              </div>

              {verdict !== "accepted" && (
                <div className="mb-3 space-y-2">
                  <Button
                    size="xs"
                    variant="outline"
                    onClick={handleExplainMistake}
                    loading={explainingMistake}
                  >
                    <Sparkles className="h-3 w-3 text-[#2563EB]" /> Explain My Mistake
                  </Button>
                  {mistakeAdvice && (
                    <div className="rounded-xl border border-[#3B82F6]/35 bg-[var(--card)] p-3 text-xs leading-relaxed text-[var(--text)]">
                      {mistakeAdvice}
                    </div>
                  )}
                </div>
              )}

              <div className="grid gap-2 sm:grid-cols-2">
                {testResults.map((tc) => (
                  <div key={tc.index} className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-2.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">
                        Test #{tc.index} {tc.hidden ? "(Hidden)" : ""}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3 text-[var(--text-secondary)]" /> {tc.runtimeMs}ms
                        {tc.passed ? (
                          <Badge variant="success">Pass</Badge>
                        ) : (
                          <Badge variant="error">Fail</Badge>
                        )}
                      </span>
                    </div>
                    {!tc.passed && (
                      <div className="font-code mt-1.5 space-y-1 text-[11px]">
                        {!tc.hidden && <div><span className="text-[var(--text-secondary)]">In:</span> {tc.input.replace(/\n/g, " ↵ ")}</div>}
                        <div><span className="text-[var(--text-secondary)]">Expected:</span> <span className="text-[var(--success)]">{tc.expected}</span></div>
                        <div><span className="text-[var(--text-secondary)]">Actual:</span> <span className="text-[var(--error)]">{tc.actual || "(empty)"}</span></div>
                        {tc.error && <div className="text-[var(--error)]">{tc.error}</div>}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Custom I/O */}
          <div className="grid gap-3 sm:grid-cols-2">
            <Card className="p-3">
              <label className="mb-1 block text-xs font-semibold">Custom Input</label>
              <textarea
                value={customIn}
                onChange={(e) => setCustomIn(e.target.value)}
                rows={3}
                className="font-code w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2 text-xs focus:outline-none focus:border-[var(--primary)]"
              />
            </Card>
            <Card className="p-3">
              <div className="mb-1 text-xs font-semibold">Output</div>
              <pre className="font-code min-h-[72px] whitespace-pre-wrap rounded-lg bg-[#0F172A] p-2.5 text-xs text-[#E2E8F0]">
                {customOut || (customErr ? "" : "—")}
                {customErr && <span className="text-red-400">{customErr}</span>}
              </pre>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
