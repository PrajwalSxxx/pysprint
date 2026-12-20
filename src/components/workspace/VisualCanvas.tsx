"use client";

import React, { useRef, useState } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  Maximize2,
  Minimize2,
  Code2,
  Eye,
  Bookmark,
  CheckCircle2,
  ZoomIn,
  ZoomOut,
  X,
  Loader2,
  Terminal,
} from "lucide-react";
import type { VisualLessonConfig, VisualStep } from "@/lib/visual-lessons";
import type { PythonTraceResult } from "@/lib/types";
import { ConceptSceneDispatcher } from "@/components/visualiser/scenes/ConceptSceneDispatcher";
import type { SelectedNodeInfo } from "@/components/visualiser/scenes/CoreBasicsScenes";
import { PythonEditor } from "@/components/editor/PythonEditor";
import { TraceVisualiser } from "@/components/visualiser/TraceVisualiser";
import { pyodideClient } from "@/lib/pyodide-client";

const DAY_NAMES: Record<number, string> = {
  1: "01. Python Fundamentals",
  2: "02. Data Structures & Functions",
  3: "03. Object-Oriented Programming",
  4: "04. Exceptions & Algorithms",
  5: "05. Mastery & Projects",
};

const ACCENT_STRIP: Record<string, string> = {
  blue: "bg-[#2563EB]",
  cyan: "bg-[#06B6D4]",
  emerald: "bg-[#16A34A]",
  amber: "bg-[#F59E0B]",
  violet: "bg-[#7C3AED]",
  rose: "bg-[#DC2626]",
};

interface VisualCanvasProps {
  config: VisualLessonConfig;
  step: VisualStep;
  totalSteps: number;
  isPlaying: boolean;
  speed: number;
  isCompleted: boolean;
  isBookmarked: boolean;
  reducedMotion?: boolean;
  isFullscreen: boolean;
  onTogglePlay: () => void;
  onReplay: () => void;
  onChangeSpeed: (s: number) => void;
  onResetAll: () => void;
  onToggleFullscreen: () => void;
  onToggleComplete: () => void;
  onToggleBookmark: () => void;
  onUpdateVariablesSteps: (x: number, y: number) => void;
  onUpdateConditionsMarks: (marks: number) => void;
  onUpdateForRange: (start: number, stop: number, stepNum: number) => void;
}

export function VisualCanvas({
  config,
  step,
  totalSteps,
  isPlaying,
  speed,
  isCompleted,
  isBookmarked,
  reducedMotion,
  isFullscreen,
  onTogglePlay,
  onReplay,
  onChangeSpeed,
  onResetAll,
  onToggleFullscreen,
  onToggleComplete,
  onToggleBookmark,
  onUpdateVariablesSteps,
  onUpdateConditionsMarks,
  onUpdateForRange,
}: VisualCanvasProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"guided" | "live-trace">("guided");
  const [showCodeDrawer, setShowCodeDrawer] = useState(false);
  const [userCode, setUserCode] = useState(config.exampleCode);
  const [zoom, setZoom] = useState(1);
  const [selectedNode, setSelectedNode] = useState<SelectedNodeInfo | null>(null);

  // Live Python Trace (Pyodide Web Worker) state
  const [tracing, setTracing] = useState(false);
  const [traceResult, setTraceResult] = useState<PythonTraceResult | null>(null);

  React.useEffect(() => {
    setUserCode(config.exampleCode);
    setTraceResult(null);
    setSelectedNode(null);
    setMode("guided");
  }, [config.slug, config.exampleCode]);

  const runLiveTrace = async () => {
    setMode("live-trace");
    setTracing(true);
    try {
      const result = await pyodideClient.traceCode(userCode, config.lesson.exampleInput || "");
      setTraceResult(result);
    } finally {
      setTracing(false);
    }
  };

  return (
    <div
      ref={stageRef}
      className={`flex min-w-0 flex-1 flex-col overflow-hidden bg-[var(--canvas)] ${
        isFullscreen ? "fixed inset-0 z-50 h-screen w-screen" : ""
      }`}
    >
      {/* Top Lesson Header Strip */}
      <div className="border-b border-[var(--border)] bg-[var(--panel)]/85 px-4 py-2.5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="font-mono text-[11px] font-medium text-[var(--text-secondary)]">
              {DAY_NAMES[config.day]} <span className="mx-1">/</span> Lesson {config.order} of 12
            </div>
            <h1 className="truncate text-lg font-bold tracking-tight text-[var(--text-primary)] sm:text-xl">
              {config.title}
            </h1>
            <p className="line-clamp-1 text-xs text-[var(--text-secondary)]">{config.objective}</p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--text-secondary)]">
              {config.estimatedMinutes} min
            </span>
            <span className="rounded-md bg-[#DBEAFE] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#1D4ED8] dark:bg-[#1E3A8A]/45 dark:text-[#93C5FD]">
              {config.difficulty}
            </span>
            <span className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--text-secondary)]">
              {totalSteps} steps
            </span>

            <button
              type="button"
              onClick={onToggleBookmark}
              aria-label="Bookmark lesson"
              className={`flex h-7 w-7 items-center justify-center rounded-lg border transition ${
                isBookmarked
                  ? "border-[#F59E0B] bg-[#FEF3C7] text-[#B45309]"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]"
              }`}
            >
              <Bookmark className={`h-3.5 w-3.5 ${isBookmarked ? "fill-current" : ""}`} />
            </button>

            <button
              type="button"
              onClick={onToggleComplete}
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                isCompleted
                  ? "bg-[#16A34A] text-white"
                  : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)] hover:border-[#16A34A]"
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{isCompleted ? "Completed" : "Mark Done"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Canvas HUD + Controls Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--panel)]/65 px-3 py-2">
        {/* Left: Mode Toggle + Live HUD Metric Chips */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg border border-[var(--border)] bg-[var(--surface)] p-0.5">
            <button
              type="button"
              onClick={() => setMode("guided")}
              className={`flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition ${
                mode === "guided"
                  ? "bg-[#2563EB] text-white shadow-xs"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Eye className="h-3 w-3" />
              <span>Guided Visual</span>
            </button>
            <button
              type="button"
              onClick={runLiveTrace}
              className={`flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition ${
                mode === "live-trace"
                  ? "bg-[#2563EB] text-white shadow-xs"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Terminal className="h-3 w-3" />
              <span>Live Python Trace</span>
            </button>
          </div>

          {mode === "guided" && (
            <div className="flex flex-wrap items-center gap-1.5">
              {step.hudMetrics.map((m, idx) => (
                <div
                  key={`${m.label}-${step.index}-${idx}`}
                  className="ds-chip ds-chip-flash flex items-center gap-1.5 px-2.5 py-1"
                >
                  <span className={`h-3.5 w-1 rounded-full ${ACCENT_STRIP[m.accent] || "bg-[#2563EB]"}`} />
                  <span className="font-mono text-[10px] text-[var(--text-secondary)]">{m.label}:</span>
                  <span className="max-w-[110px] truncate font-mono text-[11px] font-bold text-[var(--text-primary)]">
                    {m.value}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Playback + Code + Fullscreen */}
        <div className="flex flex-wrap items-center gap-1">
          {mode === "guided" && (
            <>
              <button type="button" onClick={onReplay} className="ds-tool px-2 py-1" title="Replay animation (R)">
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Replay</span>
              </button>
              <button
                type="button"
                onClick={onTogglePlay}
                className={`ds-tool px-2.5 py-1 ${isPlaying ? "border-[#2563EB] bg-[#DBEAFE]/60 text-[#1D4ED8]" : ""}`}
                title="Play or pause (Space)"
              >
                {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span>{isPlaying ? "Pause" : "Play"}</span>
              </button>
              <select
                value={speed}
                onChange={(e) => onChangeSpeed(Number(e.target.value))}
                aria-label="Animation speed"
                className="ds-tool px-1.5 py-1 font-mono"
              >
                <option value={0.5}>0.5x</option>
                <option value={1}>1x</option>
                <option value={1.5}>1.5x</option>
                <option value={2}>2x</option>
              </select>
              <button type="button" onClick={onResetAll} className="ds-tool px-2 py-1" title="Reset inputs & step">
                Reset
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setShowCodeDrawer((c) => !c)}
            className={`ds-tool px-2 py-1 ${showCodeDrawer ? "border-[#2563EB] text-[#1D4ED8]" : ""}`}
          >
            <Code2 className="h-3.5 w-3.5" />
            <span>{showCodeDrawer ? "Hide Code" : "Show Code"}</span>
          </button>

          <button
            type="button"
            onClick={onToggleFullscreen}
            aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            className="ds-tool p-1.5"
            title="Fullscreen (F)"
          >
            {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Main Isometric Stage OR Mode 2 Live Python Trace */}
      <div className="iso-grid-bg relative min-h-[300px] sm:min-h-[360px] lg:min-h-0 flex-1 overflow-auto p-3 sm:p-4">
        {mode === "guided" ? (
          <div className="mx-auto flex h-full min-h-[340px] max-w-4xl flex-col justify-between gap-2">
            {/* Zoomable interactive diagram surface */}
            <div
              className="flex flex-1 flex-col transition-transform duration-150"
              style={{ transform: `scale(${zoom})`, transformOrigin: "center top" }}
            >
              <ConceptSceneDispatcher
                kind={config.sceneKind}
                step={step}
                reducedMotion={reducedMotion}
                onSelectNode={(n) => setSelectedNode(n)}
                onUpdateVariablesSteps={onUpdateVariablesSteps}
                onUpdateConditionsMarks={onUpdateConditionsMarks}
                onUpdateForRange={onUpdateForRange}
              />
            </div>

            {/* Selected Node Interactive Inspector */}
            {selectedNode && (
              <div className="rounded-xl border border-[#2563EB]/40 bg-[var(--panel)]/95 p-3 shadow-md backdrop-blur">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#1D4ED8] dark:text-[#60A5FA]">
                        {selectedNode.label}
                      </span>
                      <span className="rounded bg-[#DBEAFE] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#1D4ED8]">
                        {selectedNode.value}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--text-primary)]">{selectedNode.purpose}</p>
                    <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                      Analogy: {selectedNode.analogy}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedNode(null)}
                    aria-label="Close node inspector"
                    className="rounded p-1 text-[var(--text-secondary)] hover:bg-[var(--surface)]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Mode 2: Live Python Trace driven by real Pyodide sys.settrace snapshots */
          <div className="mx-auto flex h-full max-w-4xl flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--panel)] px-3 py-2 text-xs">
              <div>
                <span className="font-mono font-bold text-[#1D4ED8] dark:text-[#60A5FA]">
                  MODE 2 — REAL PYODIDE TRACE
                </span>
                <span className="ml-2 text-[var(--text-secondary)]">
                  Edit Python code below and click &quot;Trace Execution&quot; to inspect real line-by-line snapshots.
                </span>
              </div>
              <button
                type="button"
                onClick={runLiveTrace}
                disabled={tracing}
                className="flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-1 font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60"
              >
                {tracing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
                <span>{tracing ? "Tracing..." : "Trace Execution"}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <PythonEditor
                  value={userCode}
                  onChange={setUserCode}
                  height="280px"
                  onRun={runLiveTrace}
                />
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--panel)] p-3 lg:col-span-7">
                {tracing ? (
                  <div className="flex h-64 flex-col items-center justify-center gap-2 text-xs text-[var(--text-secondary)]">
                    <Loader2 className="h-6 w-6 animate-spin text-[#2563EB]" />
                    <span>Running Python inside isolated Pyodide Web Worker...</span>
                  </div>
                ) : traceResult ? (
                  <TraceVisualiser
                    code={userCode}
                    frames={traceResult.frames || []}
                    mode={config.sceneKind}
                    runtimeError={traceResult.errorType ? traceResult.stderr : null}
                    traceTruncated={traceResult.traceTruncated}
                    onRunTrace={runLiveTrace}
                    tracing={tracing}
                    compact
                  />
                ) : (
                  <div className="flex h-64 flex-col items-center justify-center text-center text-xs text-[var(--text-secondary)]">
                    Click &quot;Trace Execution&quot; to capture actual line-by-line execution frames.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Collapsible Inline Editable Code Overlay Drawer when Show Code clicked in Guided Mode */}
        {mode === "guided" && showCodeDrawer && (
          <div className="mt-3 rounded-xl border border-[var(--border)] bg-[var(--panel)] p-3 shadow-sm">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-[var(--text-primary)]">
                Lesson Example Code (Active Line: {step.activeLine})
              </span>
              <button
                type="button"
                onClick={runLiveTrace}
                className="rounded-lg bg-[#2563EB] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#1D4ED8]"
              >
                Run / Trace My Edit in Pyodide -&gt;
              </button>
            </div>
            <PythonEditor
              value={userCode}
              onChange={setUserCode}
              height="185px"
              highlightLine={step.activeLine}
              onRun={runLiveTrace}
            />
          </div>
        )}
      </div>

      {/* Bottom Legend + Zoom Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] bg-[var(--panel)]/85 px-3 py-1.5 text-[11px]">
        <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] text-[var(--text-secondary)]">
          <span className="flex items-center gap-1">
            <i className="inline-block h-2.5 w-2.5 rounded-full bg-[#2563EB]" /> Active Node
          </span>
          <span className="flex items-center gap-1">
            <i className="inline-block h-2.5 w-2.5 rounded-full bg-[#16A34A]" /> Valid / Done
          </span>
          <span className="flex items-center gap-1">
            <i className="inline-block h-2.5 w-2.5 rounded-full bg-[#F59E0B]" /> Evaluating
          </span>
          <span className="flex items-center gap-1">
            <i className="inline-block h-2.5 w-2.5 rounded-full bg-[#DC2626]" /> Exception
          </span>
          <span className="hidden text-[var(--text-secondary)]/80 sm:inline">
            · Click any isometric block to inspect it
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.1).toFixed(2))))}
            aria-label="Zoom out diagram"
            className="ds-tool p-1"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            className="ds-tool px-2 py-0.5 font-mono text-[10px]"
            title="Fit diagram to stage"
          >
            {Math.round(zoom * 100)}% · Fit
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.25, Number((z + 0.1).toFixed(2))))}
            aria-label="Zoom in diagram"
            className="ds-tool p-1"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
