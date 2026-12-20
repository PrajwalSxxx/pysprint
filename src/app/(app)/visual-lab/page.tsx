"use client";

import React, { useEffect, useState } from "react";
import { Eye, Sparkles } from "lucide-react";
import { VISUAL_MODULES, type VisualLabModule } from "@/lib/curriculum/visual-modules";
import { pyodideClient } from "@/lib/pyodide-client";
import type { TraceFrame } from "@/lib/types";
import { PythonEditor } from "@/components/editor/PythonEditor";
import { TraceVisualiser } from "@/components/visualiser/TraceVisualiser";
import { ConceptSceneDispatcher } from "@/components/visualiser/scenes/ConceptSceneDispatcher";
import { getVisualLessonConfig, type VisualSceneKind } from "@/lib/visual-lessons";
import { Badge, Button, Card } from "@/components/ui/primitives";

const CATEGORIES = [
  "All",
  "Fundamentals",
  "Data Structures",
  "Functions",
  "OOP",
  "Exceptions & Algorithms",
] as const;

export default function VisualLabPage() {
  const [category, setCategory] = useState<string>("All");
  const [active, setActive] = useState<VisualLabModule>(VISUAL_MODULES[4]); // For loop factorial default
  const [code, setCode] = useState(VISUAL_MODULES[4].code);
  const [stdin, setStdin] = useState(VISUAL_MODULES[4].stdin || "");
  const [frames, setFrames] = useState<TraceFrame[]>([]);
  const [traceErr, setTraceErr] = useState<string | null>(null);
  const [traceTruncated, setTraceTruncated] = useState(false);
  const [highlightLine, setHighlightLine] = useState<number | null>(null);
  const [tracing, setTracing] = useState(false);
  const [pyStatusMsg, setPyStatusMsg] = useState("");
  const [conceptStepIdx, setConceptStepIdx] = useState(0);

  const conceptConfig =
    getVisualLessonConfig(active.visualHint) || getVisualLessonConfig("variables")!;
  const activeConceptStep =
    conceptConfig.steps[Math.min(conceptConfig.steps.length - 1, conceptStepIdx)] ||
    conceptConfig.steps[0];

  useEffect(() => {
    const unsub = pyodideClient.subscribe((st, msg) => {
      setPyStatusMsg(st === "loading" ? msg || "Loading Python runtime (first run only)..." : "");
    });
    const customCode = sessionStorage.getItem("pysprint_visual_code");
    const customIn = sessionStorage.getItem("pysprint_visual_stdin");
    if (customCode) {
      setCode(customCode);
      setStdin(customIn || "");
      sessionStorage.removeItem("pysprint_visual_code");
      sessionStorage.removeItem("pysprint_visual_stdin");
    }
    return () => {
      unsub();
    };
  }, []);

  const filtered =
    category === "All"
      ? VISUAL_MODULES
      : VISUAL_MODULES.filter((m) => m.category === category);

  const selectModule = (mod: VisualLabModule) => {
    setActive(mod);
    setCode(mod.code);
    setStdin(mod.stdin || "");
    setFrames([]);
    setTraceErr(null);
    setHighlightLine(null);
    setConceptStepIdx(0);
  };

  const runTrace = async () => {
    setTracing(true);
    setTraceErr(null);
    try {
      const res = await pyodideClient.traceCode(code, stdin, 220);
      setFrames(res.frames || []);
      setTraceTruncated(Boolean(res.traceTruncated));
      setTraceErr(res.errorType ? res.stderr : null);
    } finally {
      setTracing(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Badge variant="blue">
            <Sparkles className="h-3 w-3" /> Real Python sys.settrace Engine
          </Badge>
          <h1 className="font-editorial mt-2 text-3xl font-semibold">Python Visual Learning Lab</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Edit any Python snippet or pick from 24 concept modules to watch variables, memory, recursion stacks, OOP objects, and sorting bars animate step by step.
          </p>
        </div>
        <Button onClick={runTrace} loading={tracing} size="md">
          <Eye className="h-4 w-4" /> Trace &amp; Visualise
        </Button>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-1.5">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              category === c
                ? "border-[var(--primary)] bg-[var(--soft-bg)] text-[var(--primary)]"
                : "border-[var(--border)] bg-[var(--card)] text-[var(--text-secondary)] hover:text-[var(--text)]"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Preset Module Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {filtered.map((m) => (
          <button
            key={m.id}
            onClick={() => selectModule(m)}
            className={`shrink-0 rounded-xl border px-3 py-2 text-left text-xs transition-all cursor-pointer ${
              active.id === m.id
                ? "border-[var(--primary)] bg-[var(--soft-bg)] font-semibold text-[var(--primary)]"
                : "border-[var(--border)] bg-[var(--card)] text-[var(--text)] hover:border-[var(--border-strong)]"
            }`}
          >
            {m.title}
          </button>
        ))}
      </div>

      {/* Interactive 2.5D Concept Stage for this module */}
      <div className="ds-stage overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--panel)] px-4 py-2 text-xs">
          <div className="flex items-center gap-2">
            <Badge variant="blue">2.5D Isometric Model</Badge>
            <span className="font-mono font-semibold text-[var(--text-primary)]">
              {active.title} — Step {activeConceptStep.index + 1}/{conceptConfig.steps.length}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setConceptStepIdx((i) => Math.max(0, i - 1))}
              disabled={conceptStepIdx === 0}
              className="ds-tool px-2.5 py-1 disabled:opacity-40"
            >
              Prev
            </button>
            <button
              type="button"
              onClick={() =>
                setConceptStepIdx((i) => Math.min(conceptConfig.steps.length - 1, i + 1))
              }
              disabled={conceptStepIdx >= conceptConfig.steps.length - 1}
              className="ds-tool px-2.5 py-1 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
        <div className="iso-grid-bg min-h-[340px] p-4">
          <ConceptSceneDispatcher
            kind={active.visualHint as VisualSceneKind}
            step={activeConceptStep}
          />
        </div>
      </div>

      {/* Description */}
      <Card className="bg-[var(--soft-bg)]/50 border-[var(--border-strong)] py-3 px-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span>
            <strong className="text-[var(--primary)]">Live Code Tracer — {active.title}:</strong> Edit the code below and click <strong>Trace &amp; Visualise</strong> to watch your exact program step line by line.
          </span>
          <Badge variant="blue">{active.category}</Badge>
        </div>
      </Card>

      {/* Main Layout */}
      <div className="grid gap-4 xl:grid-cols-5">
        <div className="xl:col-span-2 space-y-3">
          <PythonEditor
            value={code}
            onChange={setCode}
            height="360px"
            highlightLine={highlightLine}
            onRun={runTrace}
          />
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Custom Input (stdin — optional)
            </label>
            <textarea
              value={stdin}
              onChange={(e) => setStdin(e.target.value)}
              rows={2}
              placeholder="Provide input lines if your code uses input()..."
              className="font-code w-full rounded-xl border border-[var(--border)] bg-[var(--card)] p-2.5 text-xs focus:border-[var(--primary)] focus:outline-none"
            />
          </div>
          <p className="text-[11px] text-[var(--text-secondary)]">
            Snapshots are captured directly from Pyodide via <code className="font-code">sys.settrace</code> (capped at 220 steps for browser safety). Unsupported C-level internals cannot be stepped inside.
          </p>
        </div>

        <div className="xl:col-span-3">
          <TraceVisualiser
            code={code}
            frames={frames}
            mode={active.visualHint}
            runtimeError={traceErr}
            traceTruncated={traceTruncated}
            onHighlightLine={setHighlightLine}
            onRunTrace={runTrace}
            tracing={tracing}
            statusMessage={pyStatusMsg}
          />
        </div>
      </div>
    </div>
  );
}
