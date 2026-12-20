"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ConditionGate,
  ExceptionWarning,
  FileStorageNode,
  ModulePackage,
  MemoryBlock,
  TerminalOutput,
  AnimatedConnector,
} from "@/components/isometric/IsometricPrimitives";
import type { InteractiveSceneProps } from "./CoreBasicsScenes";

export function ExceptionsScene({ step, onSelectNode }: InteractiveSceneProps) {
  const [inputMode, setInputMode] = useState<"valid" | "zero" | "text">("zero");

  const outcome =
    inputMode === "valid"
      ? { exc: null, path: "else", result: "100 / 25 = 4.0", msg: "No exception raised -> ran else & finally!" }
      : inputMode === "zero"
      ? { exc: "ZeroDivisionError", path: "except Zero", result: "Cannot divide by zero!", msg: "try halted -> matched ZeroDivisionError -> finally ran." }
      : { exc: "ValueError", path: "except Value", result: "Enter digits only!", msg: "int('abc') failed -> matched ValueError -> finally ran." };

  const enterTry = step.index >= 0;
  const hitExcept = Boolean(outcome.exc) && step.index >= 1;
  const hitElse = !outcome.exc && step.index >= 2;
  const hitFinally = step.index >= 3 || true;

  return (
    <div className="flex h-full w-full flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--panel)]/90 px-3 py-1.5 text-xs">
        <span className="font-mono font-semibold text-[var(--text-secondary)]">Test input int(raw):</span>
        {(
          [
            ["valid", '"25" (Valid)'],
            ["zero", '"0" (ZeroDivisionError)'],
            ["text", '"abc" (ValueError)'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setInputMode(id)}
            className={`rounded px-2.5 py-0.5 font-mono text-[11px] font-medium ${
              inputMode === id ? "bg-[#2563EB] text-white" : "border border-[var(--border)] bg-[var(--surface)]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <svg viewBox="0 0 820 360" className="w-full flex-1 select-none" role="img" aria-label="Exception try-except-else-finally path router">
        <MemoryBlock
          x={40}
          y={125}
          label="try:"
          sublabel="100 / int(raw)"
          value={inputMode === "valid" ? '"25"' : inputMode === "zero" ? '"0"' : '"abc"'}
          active={enterTry}
        />

        <ConditionGate
          x={240}
          y={120}
          label="Error?"
          sublabel={outcome.exc || "No Error"}
          result={!outcome.exc ? "true" : "false"}
          active
          onClick={() =>
            onSelectNode?.({
              id: "exc-gate",
              label: "Exception Dispatcher",
              purpose: "Checks whether the try block succeeded or raised an exception.",
              value: outcome.exc || "Clean execution",
              code: "try: ... except ZeroDivisionError: ... else: ... finally: ...",
              analogy: "Airport security scanner routing passengers straight ahead or to inspection.",
            })
          }
        />

        <ExceptionWarning
          x={440}
          y={38}
          label={outcome.exc || "except"}
          value={outcome.exc ? outcome.result : "Skipped"}
          active={hitExcept}
          dimmed={!outcome.exc}
        />

        <MemoryBlock
          x={440}
          y={205}
          label="else:"
          sublabel="Clean path only"
          value={!outcome.exc ? outcome.result : "Skipped"}
          active={hitElse}
          dimmed={Boolean(outcome.exc)}
        />

        <TerminalOutput
          x={630}
          y={122}
          w={155}
          h={92}
          label="finally: (ALWAYS)"
          value={outcome.msg}
          active={hitFinally}
        />

        <AnimatedConnector id="try-gate" d="M 152 162 L 240 162" active />
        <AnimatedConnector id="gate-exc" d="M 355 142 C 395 100, 415 80, 440 80" active={Boolean(outcome.exc)} dashed={!outcome.exc} label="raises" labelX={390} labelY={96} />
        <AnimatedConnector id="gate-else" d="M 355 182 C 395 220, 415 245, 440 245" active={!outcome.exc} dashed={Boolean(outcome.exc)} label="ok" labelX={392} labelY={228} />
        <AnimatedConnector id="exc-fin" d="M 555 82 C 595 82, 605 155, 630 155" active={Boolean(outcome.exc)} dashed={!outcome.exc} />
        <AnimatedConnector id="else-fin" d="M 555 245 C 595 245, 605 185, 630 185" active={!outcome.exc} dashed={Boolean(outcome.exc)} />
      </svg>
    </div>
  );
}

export function ModulesFilesScene({ kind, step }: InteractiveSceneProps) {
  const [fileContent, setFileContent] = useState("Hello PySprint!\nDay 4 File I/O.");
  const [fileMode, setFileMode] = useState<"w" | "r" | "a">("r");
  const [isOpen, setIsOpen] = useState(true);

  if (kind === "modules") {
    return (
      <svg viewBox="0 0 820 350" className="h-full w-full select-none" role="img" aria-label="Python module import pipeline">
        <ModulePackage x={80} y={115} label="math.py / calc.py" value="def sqrt(n):" active />
        <AnimatedConnector id="mod-imp" d="M 192 155 L 340 155" active label="import math" labelX={266} labelY={140} tokenValue={step.index >= 1 ? "25" : undefined} />
        <MemoryBlock x={340} y={118} label="Your Script" sublabel="math.sqrt(25)" value="calls helper" active />
        <AnimatedConnector id="mod-out" d="M 455 155 L 590 155" active tokenValue={step.index >= 2 ? "5.0" : undefined} tokenColor="#16A34A" />
        <TerminalOutput x={590} y={112} label="Returned" value="5.0" active />
      </svg>
    );
  }

  return (
    <div className="flex h-full w-full flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--panel)]/90 px-3 py-1.5 text-xs">
        <span className="font-mono font-semibold text-[var(--text-secondary)]">Virtual File (notes.txt):</span>
        {(["r", "w", "a"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => {
              setFileMode(m);
              setIsOpen(true);
              if (m === "w") setFileContent("Fresh overwritten content!");
              if (m === "a") setFileContent((prev) => `${prev}\nAppended line.`);
            }}
            className={`rounded px-2 py-0.5 font-mono text-[11px] font-semibold ${
              fileMode === m ? "bg-[#2563EB] text-white" : "border border-[var(--border)] bg-[var(--surface)]"
            }`}
          >
            open(&quot;{m}&quot;)
          </button>
        ))}
        <button
          type="button"
          onClick={() => setIsOpen((o) => !o)}
          className="ml-auto rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 font-mono text-[11px]"
        >
          {isOpen ? "Exit with-block (Close)" : "Re-open file"}
        </button>
      </div>

      <svg viewBox="0 0 820 340" className="w-full flex-1 select-none" role="img" aria-label="Virtual file I/O diagram">
        <MemoryBlock
          x={70}
          y={115}
          label="with open(...)"
          sublabel={isOpen ? `mode="${fileMode}" OPEN` : "Auto-CLOSED"}
          value="Context Mgr"
          active={isOpen}
        />
        <AnimatedConnector id="fio" d="M 185 155 L 335 155" active={isOpen} label={fileMode === "r" ? "read()" : "write()"} labelX={260} labelY={140} />
        <FileStorageNode
          x={335}
          y={105}
          label="notes.txt"
          value={isOpen ? "Streaming" : "Saved safely"}
          active
        />
        <AnimatedConnector id="f-term" d="M 450 155 L 555 155" active />
        <TerminalOutput x={555} y={100} w={225} h={108} label="File Buffer" value={fileContent} active />
      </svg>
    </div>
  );
}

interface SortStep {
  arr: number[];
  compare: number[];
  swap: number[];
  sorted: number[];
  note: string;
}

function buildSortTrace(inputArr: number[], algo: "bubble" | "selection" | "insertion"): SortStep[] {
  const a = [...inputArr];
  const n = a.length;
  const frames: SortStep[] = [{ arr: [...a], compare: [], swap: [], sorted: [], note: "Initial unsorted list" }];

  if (algo === "bubble") {
    const sorted: number[] = [];
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n - i - 1; j++) {
        frames.push({ arr: [...a], compare: [j, j + 1], swap: [], sorted: [...sorted], note: `Compare ${a[j]} and ${a[j + 1]}` });
        if (a[j] > a[j + 1]) {
          [a[j], a[j + 1]] = [a[j + 1], a[j]];
          frames.push({ arr: [...a], compare: [], swap: [j, j + 1], sorted: [...sorted], note: `Swap indices ${j} <-> ${j + 1}` });
        }
      }
      sorted.push(n - 1 - i);
    }
    frames.push({ arr: [...a], compare: [], swap: [], sorted: Array.from({ length: n }, (_, k) => k), note: "Sorted completely!" });
  } else if (algo === "selection") {
    const sorted: number[] = [];
    for (let i = 0; i < n; i++) {
      let minIdx = i;
      for (let j = i + 1; j < n; j++) {
        frames.push({ arr: [...a], compare: [minIdx, j], swap: [], sorted: [...sorted], note: `Find minimum: comparing ${a[minIdx]} vs ${a[j]}` });
        if (a[j] < a[minIdx]) minIdx = j;
      }
      if (minIdx !== i) {
        [a[i], a[minIdx]] = [a[minIdx], a[i]];
        frames.push({ arr: [...a], compare: [], swap: [i, minIdx], sorted: [...sorted], note: `Place min ${a[i]} at slot ${i}` });
      }
      sorted.push(i);
    }
    frames.push({ arr: [...a], compare: [], swap: [], sorted: Array.from({ length: n }, (_, k) => k), note: "Sorted completely!" });
  } else {
    for (let i = 1; i < n; i++) {
      let j = i;
      while (j > 0) {
        frames.push({ arr: [...a], compare: [j - 1, j], swap: [], sorted: Array.from({ length: i }, (_, k) => k), note: `Check ${a[j]} against ${a[j - 1]}` });
        if (a[j - 1] > a[j]) {
          [a[j - 1], a[j]] = [a[j], a[j - 1]];
          frames.push({ arr: [...a], compare: [], swap: [j - 1, j], sorted: [], note: `Shift ${a[j]} rightward` });
          j--;
        } else break;
      }
    }
    frames.push({ arr: [...a], compare: [], swap: [], sorted: Array.from({ length: n }, (_, k) => k), note: "Sorted completely!" });
  }
  return frames;
}

export function AlgorithmsScene({ kind, step }: InteractiveSceneProps) {
  const [arrText, setArrText] = useState(kind === "search" ? "4, 9, 14, 21, 29, 36, 45" : "34, 12, 45, 8, 23, 19");
  const [target, setTarget] = useState(29);
  const [searchMode, setSearchMode] = useState<"binary" | "linear" | "two-pointer">("binary");
  const [sortMode, setSortMode] = useState<"bubble" | "selection" | "insertion">("bubble");
  const [localFrameIdx, setLocalFrameIdx] = useState<number | null>(null);

  const numbers = useMemo(() => {
    const parsed = arrText
      .split(",")
      .map((s) => Number(s.trim()))
      .filter((n) => !Number.isNaN(n))
      .slice(0, 9);
    const arr = parsed.length ? parsed : [10, 20, 30, 40];
    return kind === "search" && searchMode === "binary" ? [...arr].sort((a, b) => a - b) : arr;
  }, [arrText, kind, searchMode]);

  const sortFrames = useMemo(
    () => buildSortTrace(numbers, sortMode),
    [numbers, sortMode]
  );

  const activeIdx = localFrameIdx ?? Math.min(sortFrames.length - 1, step.index * 2);
  const currentSort = sortFrames[Math.max(0, Math.min(sortFrames.length - 1, activeIdx))];

  const searchFrames = useMemo(() => {
    const frames: Array<{ low: number; high: number; mid: number; note: string; found?: boolean }> = [];
    if (searchMode === "linear") {
      for (let i = 0; i < numbers.length; i++) {
        const hit = numbers[i] === target;
        frames.push({ low: 0, high: numbers.length - 1, mid: i, note: hit ? `Found ${target} at index ${i}!` : `Check index ${i}: ${numbers[i]} != ${target}`, found: hit });
        if (hit) break;
      }
    } else if (searchMode === "binary") {
      let l = 0,
        r = numbers.length - 1;
      while (l <= r) {
        const m = Math.floor((l + r) / 2);
        if (numbers[m] === target) {
          frames.push({ low: l, high: r, mid: m, note: `Hit! numbers[${m}] == ${target}`, found: true });
          break;
        }
        frames.push({
          low: l,
          high: r,
          mid: m,
          note:
            numbers[m] < target
              ? `mid=${m} (${numbers[m]}) < ${target} -> search RIGHT`
              : `mid=${m} (${numbers[m]}) > ${target} -> search LEFT`,
        });
        if (numbers[m] < target) l = m + 1;
        else r = m - 1;
      }
    } else {
      let l = 0,
        r = numbers.length - 1;
      while (l < r && frames.length < 7) {
        const sum = numbers[l] + numbers[r];
        frames.push({
          low: l,
          high: r,
          mid: -1,
          note: `Left=${numbers[l]}, Right=${numbers[r]} -> Sum = ${sum} (Target=${target})`,
          found: sum === target,
        });
        if (sum === target) break;
        if (sum < target) l++;
        else r--;
      }
    }
    return frames.length ? frames : [{ low: 0, high: numbers.length - 1, mid: 0, note: "Target not in array" }];
  }, [numbers, searchMode, target]);

  const sFrameIdx = Math.min(searchFrames.length - 1, localFrameIdx ?? step.index);
  const sFrame = searchFrames[Math.max(0, sFrameIdx)];
  const maxVal = Math.max(1, ...numbers, ...currentSort.arr);

  return (
    <div className="flex h-full w-full flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--panel)]/90 px-3 py-1.5 text-xs">
        <input
          type="text"
          value={arrText}
          onChange={(e) => {
            setArrText(e.target.value);
            setLocalFrameIdx(0);
          }}
          className="w-40 rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 font-mono text-xs"
          aria-label="Custom numbers array"
        />

        {kind === "search" ? (
          <>
            <label className="flex items-center gap-1 font-mono">
              <span>target=</span>
              <input
                type="number"
                value={target}
                onChange={(e) => {
                  setTarget(Number(e.target.value) || 0);
                  setLocalFrameIdx(0);
                }}
                className="w-14 rounded border border-[var(--border)] bg-[var(--surface)] px-1.5 py-0.5 font-mono text-xs"
              />
            </label>
            {(["binary", "linear", "two-pointer"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setSearchMode(m);
                  setLocalFrameIdx(0);
                }}
                className={`rounded px-2 py-0.5 text-[11px] font-medium capitalize ${
                  searchMode === m ? "bg-[#2563EB] text-white" : "border border-[var(--border)] bg-[var(--surface)]"
                }`}
              >
                {m}
              </button>
            ))}
          </>
        ) : (
          (["bubble", "selection", "insertion"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setSortMode(m);
                setLocalFrameIdx(0);
              }}
              className={`rounded px-2 py-0.5 text-[11px] font-medium capitalize ${
                sortMode === m ? "bg-[#2563EB] text-white" : "border border-[var(--border)] bg-[var(--surface)]"
              }`}
            >
              {m} Sort
            </button>
          ))
        )}

        <div className="ml-auto flex gap-1">
          <button
            type="button"
            onClick={() => setLocalFrameIdx((i) => Math.max(0, (i ?? 0) - 1))}
            className="rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 font-mono text-[11px]"
          >
            Prev Op
          </button>
          <button
            type="button"
            onClick={() =>
              setLocalFrameIdx((i) =>
                Math.min((kind === "search" ? searchFrames.length : sortFrames.length) - 1, (i ?? 0) + 1)
              )
            }
            className="rounded bg-[#2563EB] px-2 py-0.5 font-mono text-[11px] text-white"
          >
            Next Op
          </button>
        </div>
      </div>

      {/* Animated Bars Canvas */}
      <div className="flex flex-1 flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--panel)]/80 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-mono font-semibold text-[#1D4ED8] dark:text-[#93C5FD]">
            {kind === "search" ? sFrame.note : currentSort.note}
          </span>
          <div className="flex items-center gap-3 font-mono text-[10px] text-[var(--text-secondary)]">
            <span className="flex items-center gap-1"><i className="inline-block h-2.5 w-2.5 rounded-sm bg-[#2563EB]" /> Unprocessed</span>
            <span className="flex items-center gap-1"><i className="inline-block h-2.5 w-2.5 rounded-sm bg-[#F59E0B]" /> Comparing</span>
            <span className="flex items-center gap-1"><i className="inline-block h-2.5 w-2.5 rounded-sm bg-[#7C3AED]" /> Swapping</span>
            <span className="flex items-center gap-1"><i className="inline-block h-2.5 w-2.5 rounded-sm bg-[#16A34A]" /> Completed / Match</span>
          </div>
        </div>

        <div className="mt-4 flex h-44 items-end justify-center gap-2.5">
          {(kind === "search" ? numbers : currentSort.arr).map((val, idx) => {
            const pct = Math.max(18, Math.round((val / maxVal) * 100));
            let color = "#2563EB";
            let tag = "";

            if (kind === "search") {
              if (sFrame.found && (idx === sFrame.mid || idx === sFrame.low || idx === sFrame.high)) {
                color = "#16A34A";
                tag = "HIT";
              } else if (idx === sFrame.mid || (searchMode === "two-pointer" && (idx === sFrame.low || idx === sFrame.high))) {
                color = "#F59E0B";
                tag = searchMode === "two-pointer" ? (idx === sFrame.low ? "L" : "R") : "MID";
              } else if (searchMode === "binary" && (idx < sFrame.low || idx > sFrame.high)) {
                color = "#94A3B8";
                tag = "OUT";
              }
            } else {
              if (currentSort.swap.includes(idx)) color = "#7C3AED";
              else if (currentSort.compare.includes(idx)) color = "#F59E0B";
              else if (currentSort.sorted.includes(idx)) color = "#16A34A";
            }

            return (
              <div key={idx} className="flex flex-1 max-w-[64px] flex-col items-center gap-1">
                {tag ? (
                  <span className="rounded bg-[#0F172A] px-1.5 py-0.5 font-mono text-[9px] font-bold text-white">
                    {tag}
                  </span>
                ) : (
                  <span className="h-4" />
                )}
                <motion.div
                  layout
                  transition={{ duration: 0.28 }}
                  style={{ height: `${pct}%`, backgroundColor: color }}
                  className="flex w-full items-start justify-center rounded-t-lg pt-1.5 font-mono text-xs font-bold text-white shadow-sm"
                >
                  {val}
                </motion.div>
                <span className="font-mono text-[10px] text-[var(--text-secondary)]">[{idx}]</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
