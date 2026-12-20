"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import { Clock, Flag, CheckCircle2, XCircle, ArrowLeft, Play, Send } from "lucide-react";
import {
  getAssessmentBySlug,
  getDebuggingBySlug,
  getMcqById,
  getOutputById,
  getProblemBySlug,
} from "@/lib/curriculum";
import { pyodideClient } from "@/lib/pyodide-client";
import { normalizeOutput } from "@/lib/utils";
import { PythonEditor } from "@/components/editor/PythonEditor";
import { Badge, Button, Card, CodeBlock, ProgressBar } from "@/components/ui/primitives";
import { useToast } from "@/components/providers/ToastProvider";

interface SubmitResult {
  scorePercent: number;
  passed: boolean;
  correct: number;
  total: number;
  topicScores: Record<string, { correct: number; total: number }>;
  xpAwarded: number;
}

export default function AssessmentDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const assessment = getAssessmentBySlug(slug);
  const { toast } = useToast();

  const [section, setSection] = useState<"mcq" | "output" | "debug" | "code">("mcq");
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>({});
  const [outputAnswers, setOutputAnswers] = useState<Record<string, number>>({});
  const [debugCodes, setDebugCodes] = useState<Record<string, string>>({});
  const [debugResults, setDebugResults] = useState<Record<string, boolean>>({});
  const [probCodes, setProbCodes] = useState<Record<string, string>>({});
  const [probResults, setProbResults] = useState<Record<string, boolean>>({});
  const [flagged, setFlagged] = useState<Set<string>>(new Set());
  const [remaining, setRemaining] = useState((assessment?.durationMinutes || 35) * 60);
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [checkingId, setCheckingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Restore saved draft on refresh
  useEffect(() => {
    if (!assessment) return;
    fetch(`/api/assessments/draft?slug=${assessment.slug}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d?.draft) return;
        try {
          const parsed = JSON.parse(d.draft.answers_json || "{}");
          if (parsed.mcqAnswers) setMcqAnswers(parsed.mcqAnswers);
          if (parsed.outputAnswers) setOutputAnswers(parsed.outputAnswers);
          if (parsed.debugResults) setDebugResults(parsed.debugResults);
          if (parsed.problemResults) setProbResults(parsed.problemResults);
          if (d.draft.remaining_seconds) setRemaining(d.draft.remaining_seconds);
          const fl = JSON.parse(d.draft.flagged_json || "[]");
          setFlagged(new Set(fl));
        } catch {
          // ignore
        }
      })
      .catch(() => {});
  }, [assessment]);

  // Countdown timer
  useEffect(() => {
    if (result || !assessment) return;
    const t = setInterval(() => {
      setRemaining((r) => (r > 0 ? r - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [result, assessment]);

  // Autosave draft
  useEffect(() => {
    if (!assessment || result) return;
    const t = setTimeout(() => {
      fetch("/api/assessments/draft", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assessmentSlug: assessment.slug,
          answers: { mcqAnswers, outputAnswers, debugResults, problemResults: probResults },
          flagged: Array.from(flagged),
          remainingSeconds: remaining,
        }),
      }).catch(() => {});
    }, 2000);
    return () => clearTimeout(t);
  }, [mcqAnswers, outputAnswers, debugResults, probResults, flagged, assessment, result, remaining]);

  if (!assessment) {
    return (
      <Card className="p-10 text-center">
        <p>Assessment not found.</p>
        <Link href="/mock-tests" className="mt-4 inline-block"><Button>Back</Button></Link>
      </Card>
    );
  }

  const mcqs = assessment.mcqIds.map((id) => getMcqById(id)).filter((x): x is NonNullable<typeof x> => Boolean(x));
  const outputs = assessment.outputIds.map((id) => getOutputById(id)).filter((x): x is NonNullable<typeof x> => Boolean(x));
  const debugs = assessment.debugSlugs.map((s) => getDebuggingBySlug(s)).filter((x): x is NonNullable<typeof x> => Boolean(x));
  const problems = assessment.problemSlugs.map((s) => getProblemBySlug(s)).filter((x): x is NonNullable<typeof x> => Boolean(x));

  const toggleFlag = (id: string) => {
    const next = new Set(flagged);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setFlagged(next);
  };

  const checkDebug = async (dSlug: string, brokenCode: string, stdin: string, expected: string) => {
    setCheckingId(dSlug);
    try {
      const code = debugCodes[dSlug] ?? brokenCode;
      const res = await pyodideClient.runCode(code, stdin, 8000);
      const ok = !res.errorType && normalizeOutput(res.stdout) === normalizeOutput(expected);
      setDebugResults((prev) => ({ ...prev, [dSlug]: ok }));
      toast(ok ? "Debug check passed!" : "Output didn't match yet.", { variant: ok ? "success" : "error" });
    } finally {
      setCheckingId(null);
    }
  };

  const checkProblem = async (pSlug: string, starter: string, tests: Array<{ input: string; expected: string; hidden?: boolean }>) => {
    setCheckingId(pSlug);
    try {
      const code = probCodes[pSlug] ?? starter;
      const results = await pyodideClient.runTests(code, tests);
      const ok = results.every((r) => r.passed);
      setProbResults((prev) => ({ ...prev, [pSlug]: ok }));
      toast(
        ok ? `All ${results.length} tests passed!` : `${results.filter((r) => r.passed).length}/${results.length} passed`,
        { variant: ok ? "success" : "error" }
      );
    } finally {
      setCheckingId(null);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/assessments/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assessmentSlug: assessment.slug,
          mcqAnswers,
          outputAnswers,
          debugResults,
          problemResults: probResults,
          timeTakenSeconds: assessment.durationMinutes * 60 - remaining,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setResult(data);
        toast(
          data.passed
            ? `Passed with ${data.scorePercent}%!${data.xpAwarded ? ` +${data.xpAwarded} XP` : ""}`
            : `Scored ${data.scorePercent}%. Review weak topics and retry!`,
          { variant: data.passed ? "success" : "info" }
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const mm = String(Math.floor(remaining / 60)).padStart(2, "0");
  const ss = String(remaining % 60).padStart(2, "0");

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="surface-card sticky top-2 z-20 flex flex-wrap items-center justify-between gap-3 px-4 py-3 shadow-sm">
        <div className="flex items-center gap-3">
          <Link href="/mock-tests">
            <Button variant="ghost" size="sm"><ArrowLeft className="h-4 w-4" /></Button>
          </Link>
          <div>
            <h1 className="text-base font-bold sm:text-lg">{assessment.title}</h1>
            <div className="text-[11px] text-[var(--text-secondary)]">
              Passing score: {assessment.passingScore}% · Flagged: {flagged.size}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant={remaining < 300 ? "error" : "blue"}>
            <Clock className="h-3.5 w-3.5" /> {mm}:{ss}
          </Badge>
          {!result ? (
            <Button size="sm" onClick={handleSubmit} loading={submitting}>
              <Send className="h-3.5 w-3.5" /> Submit Assessment
            </Button>
          ) : (
            <Button size="sm" variant="outline" onClick={() => { setResult(null); setRemaining(assessment.durationMinutes * 60); }}>
              Retake Exam
            </Button>
          )}
        </div>
      </div>

      {/* Results Report */}
      {result && (
        <Card className={`space-y-4 ${result.passed ? "border-[var(--success)]" : "border-[var(--warning)]"}`}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <Badge variant={result.passed ? "success" : "warning"}>
                {result.passed ? "Passed!" : "Needs Revision"}
              </Badge>
              <h2 className="mt-1 text-2xl font-bold">
                Score: {result.scorePercent}% ({result.correct}/{result.total})
              </h2>
              {result.xpAwarded > 0 && (
                <p className="text-xs text-[var(--success)] font-semibold">+{result.xpAwarded} XP awarded!</p>
              )}
            </div>
            <Link href="/notes">
              <Button size="sm" variant="secondary">Revise Weak Topics</Button>
            </Link>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {Object.entries(result.topicScores).map(([topic, s]) => {
              const pct = Math.round((s.correct / s.total) * 100);
              return (
                <div key={topic} className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-xs">
                  <div className="flex justify-between font-medium">
                    <span>{topic}</span>
                    <span>{s.correct}/{s.total}</span>
                  </div>
                  <ProgressBar value={pct} className="mt-1.5 h-1.5" barClassName={pct >= 70 ? "bg-[var(--success)]" : "bg-[var(--error)]"} />
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Section Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "mcq" as const, label: `MCQs (${mcqs.length})` },
          { id: "output" as const, label: `Output Prediction (${outputs.length})` },
          { id: "debug" as const, label: `Debugging (${debugs.length})` },
          { id: "code" as const, label: `Coding (${problems.length})` },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setSection(t.id)}
            className={`rounded-xl border px-3.5 py-2 text-xs font-semibold cursor-pointer ${
              section === t.id
                ? "border-[var(--primary)] bg-[var(--primary)] text-white dark:text-[#0B1120]"
                : "border-[var(--border)] bg-[var(--card)] text-[var(--text-secondary)]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* MCQs */}
      {section === "mcq" && (
        <div className="space-y-4">
          {mcqs.map((q, idx) => (
            <Card key={q.id} className={flagged.has(q.id) ? "border-[var(--warning)]" : ""}>
              <div className="flex items-start justify-between gap-2">
                <div className="text-sm font-medium">
                  <span className="text-[var(--primary)] font-bold mr-1.5">Q{idx + 1}.</span>
                  {q.question}
                </div>
                <button
                  onClick={() => toggleFlag(q.id)}
                  className={`shrink-0 rounded-lg p-1.5 cursor-pointer ${flagged.has(q.id) ? "text-[var(--warning)]" : "text-[var(--text-secondary)]"}`}
                  title="Mark for review"
                >
                  <Flag className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {q.options.map((opt, oi) => {
                  const chosen = mcqAnswers[q.id] === oi;
                  const isCorrect = oi === q.correctIndex;
                  return (
                    <button
                      key={oi}
                      onClick={() => !result && setMcqAnswers((prev) => ({ ...prev, [q.id]: oi }))}
                      className={`rounded-xl border p-3 text-left text-xs cursor-pointer ${
                        result
                          ? isCorrect
                            ? "border-[var(--success)] bg-[var(--success-soft)]"
                            : chosen
                            ? "border-[var(--error)] bg-[var(--error-soft)]"
                            : "border-[var(--border)] bg-[var(--bg)]"
                          : chosen
                          ? "border-[var(--primary)] bg-[var(--soft-bg)]"
                          : "border-[var(--border)] bg-[var(--bg)] hover:bg-[var(--card-hover)]"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {result && (
                <p className="mt-2.5 text-xs text-[var(--text-secondary)]">
                  <strong className="text-[var(--text)]">Explanation:</strong> {q.explanation}
                </p>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Output Predictions */}
      {section === "output" && (
        <div className="space-y-4">
          {outputs.map((q, idx) => (
            <Card key={q.id}>
              <div className="mb-2 text-sm font-semibold">
                <span className="text-[var(--primary)] mr-1.5">O{idx + 1}.</span> Predict the output:
              </div>
              <CodeBlock code={q.code} />
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {q.options.map((opt, oi) => {
                  const chosen = outputAnswers[q.id] === oi;
                  const isCorrect = oi === q.correctIndex;
                  return (
                    <button
                      key={oi}
                      onClick={() => !result && setOutputAnswers((prev) => ({ ...prev, [q.id]: oi }))}
                      className={`font-code whitespace-pre-wrap rounded-xl border p-2.5 text-left text-xs cursor-pointer ${
                        result
                          ? isCorrect
                            ? "border-[var(--success)] bg-[var(--success-soft)]"
                            : chosen
                            ? "border-[var(--error)] bg-[var(--error-soft)]"
                            : "border-[var(--border)] bg-[var(--bg)]"
                          : chosen
                          ? "border-[var(--primary)] bg-[var(--soft-bg)]"
                          : "border-[var(--border)] bg-[var(--bg)]"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {result && (
                <p className="mt-2.5 text-xs text-[var(--text-secondary)]">
                  <strong className="text-[var(--text)]">Explanation:</strong> {q.explanation}
                </p>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Debugging Section */}
      {section === "debug" && (
        <div className="space-y-4">
          {debugs.map((d) => {
            const status = debugResults[d.slug];
            return (
              <Card key={d.slug} className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 font-semibold text-sm">
                      {d.title}
                      {status === true && <CheckCircle2 className="h-4 w-4 text-[var(--success)]" />}
                      {status === false && <XCircle className="h-4 w-4 text-[var(--error)]" />}
                    </div>
                    <p className="text-xs text-[var(--text-secondary)]">{d.expectedBehaviour}</p>
                  </div>
                  <Button
                    size="sm"
                    loading={checkingId === d.slug}
                    onClick={() => checkDebug(d.slug, d.brokenCode, d.stdin, d.expectedOutput)}
                  >
                    <Play className="h-3.5 w-3.5" /> Test Fix
                  </Button>
                </div>
                <PythonEditor
                  value={debugCodes[d.slug] ?? d.brokenCode}
                  onChange={(v) => setDebugCodes((prev) => ({ ...prev, [d.slug]: v }))}
                  height="220px"
                />
              </Card>
            );
          })}
        </div>
      )}

      {/* Coding Section */}
      {section === "code" && (
        <div className="space-y-4">
          {problems.map((p) => {
            const status = probResults[p.slug];
            return (
              <Card key={p.slug} className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 font-semibold text-sm">
                      {p.title}
                      {status === true && <CheckCircle2 className="h-4 w-4 text-[var(--success)]" />}
                      {status === false && <XCircle className="h-4 w-4 text-[var(--error)]" />}
                    </div>
                    <p className="text-xs text-[var(--text-secondary)]">{p.statement}</p>
                  </div>
                  <Button
                    size="sm"
                    loading={checkingId === p.slug}
                    onClick={() => checkProblem(p.slug, p.starterCode, p.tests)}
                  >
                    <Play className="h-3.5 w-3.5" /> Run Tests
                  </Button>
                </div>
                <PythonEditor
                  value={probCodes[p.slug] ?? p.starterCode}
                  onChange={(v) => setProbCodes((prev) => ({ ...prev, [p.slug]: v }))}
                  height="240px"
                />
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
