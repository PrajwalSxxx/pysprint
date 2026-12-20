"use client";

import { useEffect, useRef, useState } from "react";
import {
  Play, Pause, RotateCcw, Maximize2, Minimize2, Code2, Bookmark, CheckCircle2, Minus,
  Plus, X, Loader2, MousePointerClick, Clock3, ChartNoAxesColumn, ListOrdered, ChevronRight,
} from "lucide-react";
import type { VisualLessonConfig, VisualStep } from "@/lib/visual-lessons";
import type { PythonTraceResult } from "@/lib/types";
import { ConceptSceneDispatcher } from "@/components/visualiser/scenes/ConceptSceneDispatcher";
import type { SelectedNodeInfo } from "@/components/visualiser/scenes/CoreBasicsScenes";
import { PythonEditor } from "@/components/editor/PythonEditor";
import { TraceVisualiser } from "@/components/visualiser/TraceVisualiser";
import { pyodideClient } from "@/lib/pyodide-client";
import { ExecutionScene } from "./ExecutionScene";
import { chapters } from "./CourseSidebar";

interface VisualCanvasProps {
  config: VisualLessonConfig;
  step: VisualStep;
  exampleCode: string;
  totalSteps: number;
  isPlaying: boolean;
  speed: number;
  isCompleted: boolean;
  isBookmarked: boolean;
  saving: boolean;
  reducedMotion?: boolean;
  isFullscreen: boolean;
  onTogglePlay: () => void;
  onReplay: () => void;
  onChangeSpeed: (s: number) => void;
  onResetAll: () => void;
  onToggleFullscreen: () => void;
  onToggleComplete: () => void;
  onToggleBookmark: () => void;
  onPause: () => void;
  onRecursionChange: (n: number) => void;
  onFunctionChange: (a: number, b: number, returns: boolean) => void;
  onUpdateVariablesSteps: (x: number, y: number) => void;
  onUpdateConditionsMarks: (marks: number) => void;
  onUpdateForRange: (start: number, stop: number, stepNum: number) => void;
}

function CodeLab({ config, code, setCode, close }: {
  config: VisualLessonConfig;
  code: string;
  setCode: (code: string) => void;
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [tracing, setTracing] = useState(false);
  const [result, setResult] = useState<PythonTraceResult | null>(null);
  const [line, setLine] = useState<number | null>(null);
  const latest = useRef(code);
  latest.current = code;
  const pending = useRef(false);

  useEffect(() => { dialog.current?.showModal(); }, []);

  async function run() {
    if (pending.current) return;
    pending.current = true;
    setTracing(true);
    const source = latest.current;
    try {
      const trace = await pyodideClient.traceCode(source, config.lesson.exampleInput || "");
      if (latest.current === source) setResult(trace);
    } finally {
      pending.current = false;
      setTracing(false);
    }
  }

  return (
    <dialog ref={dialog} className="code-lab" aria-label="Python editor" onCancel={close}
      onClick={event => { if (event.target === event.currentTarget) close(); }}>
      <div>
        <div className="lab-heading">
          <strong>main.py</strong>
          <button className="press primary" onClick={run} disabled={tracing}>
            {tracing ? <Loader2 className="animate-spin" /> : <Play />} {tracing ? "Running…" : "Run & trace"}
          </button>
          <button className="icon-btn" aria-label="Close editor" onClick={close}><X /></button>
        </div>
        <div className="lab-split">
          <PythonEditor value={code} height="clamp(190px, 45vh, 470px)" onRun={run} highlightLine={line}
            onChange={value => { setCode(value); setResult(null); setLine(null); }} />
          <section aria-live="polite">
            {tracing ? <p>Running Python in your browser…</p> : result ? (
              <>
                {result.stdout && <pre className="lab-output">{result.stdout}</pre>}
                <TraceVisualiser code={code} frames={result.frames} mode={config.sceneKind} onHighlightLine={setLine}
                  runtimeError={result.errorType ? result.stderr : null} traceTruncated={result.traceTruncated} compact />
              </>
            ) : <p>Edit the example and run it to see the output and step through each line. You can also press Ctrl + Enter.</p>}
          </section>
        </div>
      </div>
    </dialog>
  );
}

export function VisualCanvas({
  config, step, exampleCode, totalSteps, isPlaying, speed, isCompleted, isBookmarked, saving,
  reducedMotion, isFullscreen, onTogglePlay, onReplay, onChangeSpeed, onResetAll, onToggleFullscreen,
  onToggleComplete, onToggleBookmark, onPause, onRecursionChange, onFunctionChange, onUpdateVariablesSteps, onUpdateConditionsMarks, onUpdateForRange,
}: VisualCanvasProps) {
  const [edit, setEdit] = useState(false);
  const [draft, setDraft] = useState<{ source: string; code: string } | null>(null);
  const [zoom, setZoom] = useState(100);
  const [selected, setSelected] = useState<SelectedNodeInfo | null>(null);
  const [reset, setReset] = useState(0);
  const intro = config.slug === "d1-intro-python-execution";
  const showExecution = intro || (config.slug !== "d1-variables-data-types" &&
    ["variables", "types", "operators", "numbers"].includes(config.sceneKind));
  const chapter = chapters[config.day - 1];
  const scroll = useRef<HTMLDivElement>(null);

  useEffect(() => { setSelected(null); }, [step]);

  useEffect(() => {
    if (scroll.current) {
      const el = scroll.current;
      el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
      el.scrollTop = (el.scrollHeight - el.clientHeight) / 2;
    }
  }, [zoom]);

  function inspect(node: SelectedNodeInfo | null) {
    onPause();
    setSelected(current => current?.id === node?.id ? null : node);
  }

  return (
    <>
      <div className="lesson-heading">
        <div className="lesson-path">
          Day {config.day} · {chapter.name} <ChevronRight size={13} /> Lesson {config.order} of {chapter.lessons.length}
        </div>
        <h1>{config.title}</h1>
        <p>{config.objective}</p>
        <div className="lesson-meta">
          <span><Clock3 />{config.estimatedMinutes} min</span>
          <span><ChartNoAxesColumn />{config.difficulty}</span>
          <span><ListOrdered />{totalSteps} steps</span>
        </div>
        <div className="lesson-save">
          <button className="icon-btn" onClick={onToggleBookmark} aria-pressed={isBookmarked}
            aria-label={isBookmarked ? "Remove bookmark" : "Bookmark lesson"} title={isBookmarked ? "Remove bookmark" : "Bookmark lesson"} disabled={saving}>
            <Bookmark fill={isBookmarked ? "currentColor" : "none"} />
          </button>
          <button className="icon-btn" onClick={onToggleComplete} aria-label={isCompleted ? "Completed" : "Mark lesson complete"}
            title={isCompleted ? "Completed" : "Mark lesson complete"} disabled={saving || isCompleted} data-complete={isCompleted}>
            <CheckCircle2 />
          </button>
        </div>
      </div>
      <section className="diagram sheet" aria-label="Interactive diagram" data-playing={isPlaying}>
        <div className="diagram-toolbar">
          <button className="press" onClick={onTogglePlay} disabled={totalSteps === 1} title="Play or pause (Space)">
            {isPlaying ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}{isPlaying ? "Pause" : "Play"}
          </button>
          <button className="icon-btn" onClick={onReplay} disabled={totalSteps === 1} aria-label="Replay lesson" title="Replay lesson (R)"><RotateCcw /></button>
          <select value={speed} onChange={e => onChangeSpeed(Number(e.target.value))} aria-label="Playback speed">
            {[0.5, 1, 1.5, 2].map(n => <option key={n} value={n}>{n}×</option>)}
          </select>
          <div className="flex-1" />
          <button className="press" onClick={() => { onPause(); setEdit(true); }} title="Edit and trace Python">
            <Code2 />Code
          </button>
          <button className="icon-btn" onClick={onToggleFullscreen}
            aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"} title="Fullscreen (F)">
            {isFullscreen ? <Minimize2 /> : <Maximize2 />}
          </button>
        </div>
        {!intro && <div className="lesson-metrics">
          {step.hudMetrics.map((m, i) => <span key={i} title={m.label + " " + m.value}>{m.label} <b>{m.value}</b></span>)}
        </div>}
        <div ref={scroll} className="scene-scroll">
          <div className={showExecution ? "scene intro" : "scene"} style={{ width: zoom + "%", height: zoom + "%" }}>
            {showExecution ? <ExecutionScene step={step} inspect={inspect} /> : (
              <ConceptSceneDispatcher key={reset} kind={config.slug === "d1-variables-data-types" ? "variables" : config.sceneKind}
                step={step} reducedMotion={reducedMotion} onSelectNode={inspect}
                onRecursionChange={config.slug === "d2-recursion" ? onRecursionChange : undefined}
                onFunctionChange={config.slug === "d2-functions-return" ? onFunctionChange : undefined}
                onUpdateVariablesSteps={config.slug === "d1-variables-data-types" ? onUpdateVariablesSteps : undefined}
                onUpdateConditionsMarks={config.slug === "d1-conditional-statements" ? onUpdateConditionsMarks : undefined}
                onUpdateForRange={config.slug === "d1-for-loops-range" ? onUpdateForRange : undefined} />
            )}
          </div>
        </div>
        {selected && (
          <div className="inspect sheet" role="status">
            <button className="icon-btn" aria-label="Close details" onClick={() => setSelected(null)}><X /></button>
            <strong>{selected.label}</strong> <code>{selected.value}</code>
            <p>{selected.purpose}</p>{selected.analogy && <p>{selected.analogy}</p>}
          </div>
        )}
        <div className="diagram-footer">
          <span><MousePointerClick />{showExecution ? "Click a block to explore" : "Explore the diagram"}</span>
          {!showExecution && <button onClick={() => { onResetAll(); setReset(i => i + 1); setSelected(null); setZoom(100); }}>Reset</button>}
          <div className="zoom">
            <button aria-label="Zoom out" disabled={zoom <= 75} onClick={() => setZoom(zoom - 25)}><Minus /></button>
            <button title="Reset zoom" onClick={() => setZoom(100)}>{zoom}%</button>
            <button aria-label="Zoom in" disabled={zoom >= 200} onClick={() => setZoom(zoom + 25)}><Plus /></button>
          </div>
        </div>
      </section>
      {edit && <CodeLab config={config} code={draft?.source === exampleCode ? draft.code : exampleCode} setCode={code => setDraft({ source: exampleCode, code })} close={() => setEdit(false)} />}
    </>
  );
}
