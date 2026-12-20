"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  AlertTriangle,
  Layers,
  Box,
  Terminal,
  Sparkles,
} from "lucide-react";
import type { TraceFrame, TraceValue } from "@/lib/types";
import { Button, Badge } from "@/components/ui/primitives";

interface TraceVisualiserProps {
  code: string;
  frames: TraceFrame[];
  mode?: string;
  runtimeError?: string | null;
  traceTruncated?: boolean;
  onHighlightLine?: (line: number | null) => void;
  onRunTrace?: () => void;
  tracing?: boolean;
  statusMessage?: string;
  compact?: boolean;
}

export function TraceVisualiser({
  code,
  frames,
  mode = "variables",
  runtimeError,
  traceTruncated,
  onHighlightLine,
  onRunTrace,
  tracing = false,
  statusMessage = "",
  compact = false,
}: TraceVisualiserProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(700);

  useEffect(() => {
    setStepIdx(0);
    setPlaying(false);
  }, [frames]);

  const current = frames[stepIdx] || null;
  const prev = stepIdx > 0 ? frames[stepIdx - 1] : null;

  useEffect(() => {
    if (onHighlightLine) {
      onHighlightLine(current?.line ?? null);
    }
  }, [current, onHighlightLine]);

  useEffect(() => {
    if (!playing || frames.length === 0) return;
    if (stepIdx >= frames.length - 1) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => {
      setStepIdx((i) => Math.min(frames.length - 1, i + 1));
    }, speedMs);
    return () => clearTimeout(timer);
  }, [playing, stepIdx, frames.length, speedMs]);

  if (runtimeError && frames.length === 0) {
    return (
      <div className="surface-card border-[var(--error)]/40 bg-[var(--error-soft)]/30 p-5 text-sm">
        <div className="flex items-center gap-2 font-semibold text-[var(--error)]">
          <AlertTriangle className="h-4 w-4" />
          Execution Error
        </div>
        <pre className="font-code mt-2 whitespace-pre-wrap text-xs text-[var(--text)]">
          {runtimeError}
        </pre>
      </div>
    );
  }

  if (frames.length === 0) {
    return (
      <div className="surface-stage flex min-h-[260px] flex-col items-center justify-center p-8 text-center">
        <Sparkles className="mb-2.5 h-7 w-7 text-[var(--primary)]" />
        <p className="text-sm font-semibold text-[var(--text)]">Ready to trace your Python code</p>
        <p className="mt-1 max-w-sm text-xs text-[var(--text-secondary)]">
          {statusMessage || "Run Pyodide's live sys.settrace engine to step through every line, variable, and stack frame."}
        </p>
        {onRunTrace && (
          <Button size="sm" className="mt-4" onClick={onRunTrace} loading={tracing}>
            <Play className="h-3.5 w-3.5" /> {tracing ? "Tracing..." : "Trace & Visualise Now"}
          </Button>
        )}
      </div>
    );
  }

  const varsToShow = current ? { ...current.globals, ...current.locals } : {};
  const entries = Object.entries(varsToShow);
  const codeLines = code.split("\n");

  // Detect array/list for sorting/searching/bar visualisation
  const listEntry = entries.find(([, v]) => v.type === "list");
  const numericList =
    listEntry && listEntry[1].type === "list"
      ? listEntry[1].items.map((x) => Number(x)).filter((n) => Number.isFinite(n))
      : [];
  const canShowBars =
    (mode === "sort" || mode === "search") &&
    listEntry &&
    listEntry[1].type === "list" &&
    numericList.length === listEntry[1].items.length &&
    numericList.length > 0 &&
    numericList.length <= 20;

  const stringEntry = entries.find(([, v]) => v.type === "str");
  const dictEntry = entries.find(([, v]) => v.type === "dict");
  const setEntry = entries.find(([, v]) => v.type === "set");
  const classEntries = entries.filter(([, v]) => v.type === "class");
  const objectEntries = entries.filter(([, v]) => v.type === "object");

  const idxPointers: Record<string, number> = {};
  for (const [k, v] of entries) {
    if (["i", "j", "lo", "hi", "mid", "pos", "left", "right", "min_idx"].includes(k) && v.type === "int") {
      idxPointers[k] = Number(v.value);
    }
  }

  return (
    <div
      className="flex flex-col gap-3"
      tabIndex={0}
      onKeyDown={(e) => {
        if (frames.length === 0) return;
        if (e.key === "ArrowRight") {
          setPlaying(false);
          setStepIdx((i) => Math.min(frames.length - 1, i + 1));
        } else if (e.key === "ArrowLeft") {
          setPlaying(false);
          setStepIdx((i) => Math.max(0, i - 1));
        }
      }}
    >
      {/* Controls Bar */}
      <div className="surface-card flex flex-wrap items-center justify-between gap-2 px-3 py-2.5">
        <div className="flex items-center gap-1.5">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setPlaying(false);
              setStepIdx(0);
            }}
            title="Restart"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={stepIdx <= 0}
            onClick={() => {
              setPlaying(false);
              setStepIdx((i) => Math.max(0, i - 1));
            }}
            title="Previous step"
          >
            <SkipBack className="h-3.5 w-3.5" />
          </Button>
          <Button
            size="sm"
            onClick={() => {
              if (stepIdx >= frames.length - 1) setStepIdx(0);
              setPlaying((p) => !p);
            }}
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {playing ? "Pause" : "Play"}
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={stepIdx >= frames.length - 1}
            onClick={() => {
              setPlaying(false);
              setStepIdx((i) => Math.min(frames.length - 1, i + 1));
            }}
            title="Next step"
          >
            <SkipForward className="h-3.5 w-3.5" />
          </Button>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <span className="font-code text-[var(--text-secondary)]">
            Step <strong className="text-[var(--text)]">{stepIdx + 1}</strong> / {frames.length}
          </span>
          <select
            value={speedMs}
            onChange={(e) => setSpeedMs(Number(e.target.value))}
            className="h-7 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2 text-xs text-[var(--text)]"
            aria-label="Animation speed"
          >
            <option value={1200}>0.5×</option>
            <option value={700}>1×</option>
            <option value={350}>2×</option>
            <option value={160}>4×</option>
          </select>
        </div>
      </div>

      {/* Interactive Timeline Scrubber */}
      <div className="px-1">
        <input
          type="range"
          min={0}
          max={Math.max(0, frames.length - 1)}
          value={stepIdx}
          onChange={(e) => {
            setPlaying(false);
            setStepIdx(Number(e.target.value));
          }}
          className="w-full accent-[var(--primary)] cursor-pointer"
          aria-label="Execution timeline"
        />
      </div>

      {/* Active Line Explanation Banner */}
      {current && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-[var(--soft)] bg-[var(--soft-bg)] px-3.5 py-2.5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={current.event === "exception" ? "error" : "blue"}>
                Line {current.line} · {current.event}
              </Badge>
              <span className="text-xs font-medium text-[var(--text)]">{current.explanation}</span>
            </div>
            <div className="font-code mt-1 truncate text-[11px] text-[var(--text-secondary)]">
              {(codeLines[current.line - 1] || "").trim()}
            </div>
          </div>
          {traceTruncated && (
            <Badge variant="warning">Trace capped</Badge>
          )}
        </div>
      )}

      {/* Animated SVG/DOM Visual Canvas */}
      <div className={`grid gap-3 ${compact ? "grid-cols-1" : "grid-cols-1 lg:grid-cols-5"}`}>
        <div className={`${compact ? "" : "lg:col-span-3"} surface-stage min-h-[250px] p-4`}>
          <div className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
            <Box className="h-3.5 w-3.5 text-[var(--primary)]" />
            Live Visual State
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={`${stepIdx}-${current?.line}`}
              initial={{ opacity: 0.5, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.16 }}
              className="space-y-4"
            >
              {/* Exception Banner */}
              {current?.exception && (
                <div className="rounded-xl border border-[var(--error)] bg-[var(--error-soft)] p-3 text-xs text-[var(--error)]">
                  <strong>{current.exception.type}:</strong> {current.exception.message}
                </div>
              )}

              {/* Sorting / Searching Animated Bars */}
              {canShowBars && listEntry && (
                <div>
                  <div className="mb-2 text-xs text-[var(--text-secondary)]">
                    Array <code className="font-code text-[var(--primary)]">{listEntry[0]}</code>
                  </div>
                  <div className="flex h-40 items-end gap-1.5 rounded-xl bg-[var(--bg)] p-3">
                    {numericList.map((num, idx) => {
                      const maxVal = Math.max(...numericList.map((x) => Math.abs(x)), 1);
                      const hPct = Math.max(18, Math.round((Math.abs(num) / maxVal) * 100));
                      const isMid = idxPointers.mid === idx;
                      const isCompare = idxPointers.j === idx || idxPointers.j + 1 === idx || idxPointers.min_idx === idx;
                      const inWindow =
                        idxPointers.lo !== undefined && idxPointers.hi !== undefined
                          ? idx >= idxPointers.lo && idx <= idxPointers.hi
                          : true;
                      const isSortedTail =
                        mode === "sort" &&
                        idxPointers.i !== undefined &&
                        idx >= numericList.length - idxPointers.i;

                      let barColor = "bg-[#3B82F6]";
                      if (isSortedTail) barColor = "bg-[#16A34A]";
                      else if (isMid) barColor = "bg-[#7C3AED]";
                      else if (isCompare) barColor = "bg-[#F59E0B]";
                      else if (!inWindow) barColor = "bg-[#CBD5E1] dark:bg-[#334155]";

                      const pointerLabels = Object.entries(idxPointers)
                        .filter(([, p]) => p === idx)
                        .map(([k]) => k);

                      return (
                        <div key={idx} className="flex flex-1 flex-col items-center gap-1">
                          <span className="font-code text-[11px] font-semibold text-[var(--text)]">
                            {num}
                          </span>
                          <motion.div
                            layout
                            className={`w-full rounded-t-lg transition-colors duration-200 ${barColor}`}
                            style={{ height: `${hPct}%` }}
                          />
                          <span className="font-code text-[10px] text-[var(--text-secondary)]">
                            {idx}
                          </span>
                          {pointerLabels.length > 0 && (
                            <span className="rounded bg-[var(--soft)] px-1 text-[9px] font-bold text-[var(--primary)]">
                              {pointerLabels.join(",")}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* String Index Grid */}
              {mode === "string" && stringEntry && stringEntry[1].type === "str" && (
                <div>
                  <div className="mb-2 text-xs text-[var(--text-secondary)]">
                    String <code className="font-code text-[var(--primary)]">{stringEntry[0]}</code> index boxes
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(() => {
                      const strVal = stringEntry[1].type === "str" ? stringEntry[1].value : "";
                      return strVal.slice(0, 18).split("").map((ch, idx) => (
                        <div
                          key={idx}
                          className="flex w-10 flex-col items-center rounded-xl border border-[var(--border)] bg-[var(--bg)] py-1.5"
                        >
                          <span className="font-code text-[9px] text-[var(--text-secondary)]">{idx}</span>
                          <span className="font-code text-sm font-bold text-[var(--text)]">{ch === " " ? "␣" : ch}</span>
                          <span className="font-code text-[9px] text-[var(--primary)]">
                            {idx - strVal.length}
                          </span>
                        </div>
                      ));
                    })()}
                  </div>
                </div>
              )}

              {/* OOP Blueprints & Instances */}
              {(classEntries.length > 0 || objectEntries.length > 0) && (
                <div className="space-y-2.5">
                  {classEntries.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {classEntries.map(([name, val]) =>
                        val.type === "class" ? (
                          <div
                            key={name}
                            className="min-w-[150px] rounded-xl border border-dashed border-[var(--primary)] bg-[var(--soft-bg)] p-3"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-[var(--primary)]">
                                class {val.className}
                              </span>
                              {val.bases.length > 0 && (
                                <Badge variant="outline">↳ {val.bases.join(", ")}</Badge>
                              )}
                            </div>
                            {Object.entries(val.classAttrs).length > 0 && (
                              <div className="mt-2 space-y-0.5 border-t border-[var(--border)] pt-1.5 text-[11px]">
                                {Object.entries(val.classAttrs).map(([ak, av]) => (
                                  <div key={ak} className="font-code flex justify-between gap-2">
                                    <span className="text-[var(--text-secondary)]">{ak}:</span>
                                    <span className="text-[var(--text)]">{av}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        ) : null
                      )}
                    </div>
                  )}

                  {objectEntries.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {objectEntries.map(([name, val]) =>
                        val.type === "object" ? (
                          <div
                            key={name}
                            className={`min-w-[160px] rounded-xl border p-3 ${
                              name === "self"
                                ? "border-[var(--warning)] bg-[var(--warning-soft)]/30"
                                : "border-[var(--border)] bg-[var(--bg)]"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-code text-xs font-bold text-[var(--text)]">
                                {name}
                              </span>
                              <Badge variant={name === "self" ? "warning" : "blue"}>
                                {val.className} @{val.id}
                              </Badge>
                            </div>
                            <div className="mt-2 space-y-0.5 border-t border-[var(--border)] pt-1.5 text-[11px]">
                              {Object.entries(val.attrs).map(([ak, av]) => (
                                <div key={ak} className="font-code flex justify-between gap-2">
                                  <span className="text-[var(--text-secondary)]">.{ak}</span>
                                  <span className="font-semibold text-[var(--text)]">{av}</span>
                                </div>
                              ))}
                              {Object.keys(val.attrs).length === 0 && (
                                <span className="text-[var(--text-secondary)]">empty object</span>
                              )}
                            </div>
                          </div>
                        ) : null
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Dictionary Key-Value Table */}
              {dictEntry && dictEntry[1].type === "dict" && (
                <div>
                  <div className="mb-1.5 text-xs text-[var(--text-secondary)]">
                    Dict <code className="font-code text-[var(--primary)]">{dictEntry[0]}</code>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {dictEntry[1].entries.map((pair, idx) => (
                      <div
                        key={idx}
                        className="font-code flex items-center overflow-hidden rounded-lg border border-[var(--border)] text-xs"
                      >
                        <span className="bg-[var(--soft-bg)] px-2 py-1 font-semibold text-[var(--primary)]">
                          {pair.key}
                        </span>
                        <span className="bg-[var(--bg)] px-2 py-1 text-[var(--text)]">
                          {pair.value}
                        </span>
                      </div>
                    ))}
                    {dictEntry[1].entries.length === 0 && (
                      <span className="font-code text-xs text-[var(--text-secondary)]">{"{}"} (empty)</span>
                    )}
                  </div>
                </div>
              )}

              {/* Set Pills */}
              {mode === "set" && setEntry && setEntry[1].type === "set" && (
                <div>
                  <div className="mb-1.5 text-xs text-[var(--text-secondary)]">
                    Set <code className="font-code text-[var(--primary)]">{setEntry[0]}</code> (unique items)
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {setEntry[1].items.map((item, idx) => (
                      <span
                        key={idx}
                        className="font-code rounded-full border border-[var(--soft)] bg-[var(--soft-bg)] px-3 py-1 text-xs font-medium text-[var(--primary)]"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Standard Variable Cards Grid */}
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {entries
                  .filter(([, v]) => v.type !== "class" && v.type !== "object")
                  .map(([k, v]) => {
                    const prevVal = prev ? { ...prev.globals, ...prev.locals }[k] : undefined;
                    const changed = !prevVal || prevVal.repr !== v.repr;
                    return (
                      <div
                        key={k}
                        className={`rounded-xl border p-2.5 transition-colors ${
                          changed
                            ? "border-[var(--primary)] bg-[var(--soft-bg)]/60"
                            : "border-[var(--border)] bg-[var(--bg)]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-code truncate text-xs font-semibold text-[var(--text)]">
                            {k}
                          </span>
                          <span className="text-[10px] text-[var(--text-secondary)]">{v.type}</span>
                        </div>
                        <div className="font-code mt-1 break-all text-xs text-[var(--primary)]">
                          {renderCompactValue(v)}
                        </div>
                      </div>
                    );
                  })}
              </div>

              {entries.length === 0 && (
                <div className="py-6 text-center text-xs text-[var(--text-secondary)]">
                  No variables assigned yet at this step.
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Call Stack + Output */}
        <div className={`${compact ? "" : "lg:col-span-2"} flex flex-col gap-3`}>
          <div className="surface-card p-4">
            <div className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
              <Layers className="h-3.5 w-3.5 text-[var(--primary)]" />
              Call Stack ({current?.callStack.length || 0})
            </div>
            <div className="flex flex-col-reverse gap-1.5">
              {(current?.callStack || []).map((frame, i) => (
                <div
                  key={i}
                  className={`rounded-xl border px-3 py-2 text-xs ${
                    i === (current?.callStack.length || 1) - 1
                      ? "border-[var(--primary)] bg-[var(--soft-bg)]"
                      : "border-[var(--border)] bg-[var(--bg)]"
                  }`}
                >
                  <div className="font-code flex items-center justify-between font-semibold text-[var(--text)]">
                    <span>{frame.func === "<module>" ? "global frame" : `${frame.func}()`}</span>
                    <span className="text-[10px] text-[var(--text-secondary)]">L{frame.line}</span>
                  </div>
                  {Object.keys(frame.args).length > 0 && (
                    <div className="font-code mt-1 text-[11px] text-[var(--text-secondary)]">
                      {Object.entries(frame.args)
                        .slice(0, 4)
                        .map(([ak, av]) => `${ak}=${av.repr}`)
                        .join(", ")}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="surface-card flex-1 p-4">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
              <Terminal className="h-3.5 w-3.5 text-[var(--primary)]" />
              Console Output
            </div>
            <pre className="font-code min-h-[72px] whitespace-pre-wrap rounded-xl bg-[#0F172A] p-3 text-xs text-[#E2E8F0]">
              {current?.stdout || "(no output yet)"}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}

function renderCompactValue(v: TraceValue): string {
  if (v.type === "list" || v.type === "tuple" || v.type === "set") {
    return v.repr;
  }
  return v.repr;
}
