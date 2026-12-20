"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  PythonInterpreter,
  SourceDocument,
  VariableNode,
  MemoryBlock,
  NumberBlock,
  ConditionGate,
  LoopTrackNode,
  TerminalOutput,
  AnimatedConnector,
  ExceptionWarning,
} from "@/components/isometric/IsometricPrimitives";
import type { VisualStep, VisualSceneKind } from "@/lib/visual-lessons";

export interface SelectedNodeInfo {
  id: string;
  label: string;
  purpose: string;
  value: string;
  code: string;
  analogy: string;
}

export interface InteractiveSceneProps {
  kind: VisualSceneKind;
  step: VisualStep;
  reducedMotion?: boolean;
  onSelectNode?: (info: SelectedNodeInfo | null) => void;
  onUpdateVariablesSteps?: (x: number, y: number) => void;
  onUpdateConditionsMarks?: (marks: number) => void;
  onUpdateForRange?: (start: number, stop: number, step: number) => void;
}

export function VariablesTypesOperatorsScene({
  kind,
  step,
  onSelectNode,
  onUpdateVariablesSteps,
}: InteractiveSceneProps) {
  const [xInput, setXInput] = useState(10);
  const [yInput, setYInput] = useState(20);

  const st = (step.sceneState || {}) as {
    x?: number | null;
    y?: number | null;
    z?: number | null;
    aluResult?: number;
    phase?: string;
  };

  const hasCustom = typeof st.x !== "undefined";
  const xVal = hasCustom ? st.x : 10;
  const yVal = hasCustom ? st.y : 20;
  const zVal = hasCustom ? st.z : xVal !== null && yVal !== null ? Number(xVal) + Number(yVal) : null;
  const phase = st.phase || (step.index === 0 ? "init" : step.index >= 4 ? "output" : "assign-y");

  // Types or Operators or Numbers alternate view details
  const opLabel =
    kind === "types" ? "int() / str()" : kind === "numbers" ? "n % 10" : "+ / ALU";

  const showX = xVal !== null && phase !== "init";
  const showY = yVal !== null && (phase === "assign-y" || phase === "evaluate" || phase === "assign-z" || phase === "output" || !hasCustom);
  const showAlu = phase === "evaluate" || phase === "assign-z" || phase === "output";
  const showZ = zVal !== null && (phase === "assign-z" || phase === "output" || (!hasCustom && step.index >= 3));
  const showOut = Boolean(step.output);

  return (
    <div className="flex h-full w-full flex-col gap-2">
      {kind === "variables" && onUpdateVariablesSteps && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--panel)]/90 px-3 py-1.5 text-xs">
          <span className="font-mono font-semibold text-[var(--text-secondary)]">Live Inputs:</span>
          <label className="flex items-center gap-1.5 font-mono">
            <span>x =</span>
            <input
              type="number"
              value={xInput}
              min={-99}
              max={999}
              onChange={(e) => {
                const v = Number(e.target.value) || 0;
                setXInput(v);
                onUpdateVariablesSteps(v, yInput);
              }}
              className="w-16 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 font-mono text-xs text-[var(--text-primary)]"
            />
          </label>
          <label className="flex items-center gap-1.5 font-mono">
            <span>y =</span>
            <input
              type="number"
              value={yInput}
              min={-99}
              max={999}
              onChange={(e) => {
                const v = Number(e.target.value) || 0;
                setYInput(v);
                onUpdateVariablesSteps(xInput, v);
              }}
              className="w-16 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 font-mono text-xs text-[var(--text-primary)]"
            />
          </label>
          <span className="text-[11px] text-[var(--text-secondary)]">Edit x or y to watch references recalculate</span>
        </div>
      )}

      <svg
        viewBox="0 0 820 430"
        className="h-full w-full select-none"
        role="img"
        aria-label="Variables and memory references isometric diagram"
      >
        {/* Step 1: Source Code & Interpreter */}
        <SourceDocument
          x={52}
          y={48}
          label="Source Code"
          sublabel={`Line ${step.activeLine}`}
          active={step.index <= 1}
          onClick={() =>
            onSelectNode?.({
              id: "source",
              label: "Python Source Code",
              purpose: "Human-readable instructions executed line-by-line from top to bottom.",
              value: `Line ${step.activeLine}`,
              code: step.codeSnippet,
              analogy: "A cooking recipe read one step at a time by the chef.",
            })
          }
        />

        <PythonInterpreter
          x={52}
          y={220}
          label="Interpreter"
          sublabel="Executes Bytecode"
          active={phase === "init" || phase === "evaluate"}
          onClick={() =>
            onSelectNode?.({
              id: "interpreter",
              label: "Python Interpreter",
              purpose: "Reads expressions, creates objects in memory, and binds variable names.",
              value: "Active",
              code: step.codeSnippet,
              analogy: "A warehouse manager creating boxes and sticking labels on them.",
            })
          }
        />

        {/* Connectors Code -> Interpreter -> Variables */}
        <AnimatedConnector
          id="src-to-interp"
          d="M 105 168 L 105 220"
          active={step.index >= 0}
          label="parse"
          labelX={126}
          labelY={198}
        />
        <AnimatedConnector
          id="interp-to-x"
          d="M 162 246 C 215 246, 215 90, 265 90"
          active={showX && phase === "assign-x"}
          tokenValue={showX && phase === "assign-x" ? String(xVal) : undefined}
        />
        <AnimatedConnector
          id="interp-to-y"
          d="M 162 270 C 215 270, 215 190, 265 190"
          active={showY && phase === "assign-y"}
          tokenValue={showY && phase === "assign-y" ? String(yVal) : undefined}
        />

        {/* Column 2: Variable Name Namespace */}
        <text
          x={315}
          y={36}
          textAnchor="middle"
          className="fill-[var(--text-secondary)] font-mono text-[10px] font-bold uppercase tracking-wider"
        >
          Variable Namespace
        </text>
        <VariableNode
          x={265}
          y={54}
          label="x"
          sublabel={showX ? "refers ->" : "unbound"}
          value={showX ? String(xVal) : "—"}
          active={phase === "assign-x" || phase === "evaluate"}
          dimmed={!showX}
          onClick={() =>
            onSelectNode?.({
              id: "var-x",
              label: "Variable 'x'",
              purpose: "A name tag in local namespace pointing to a value object in heap memory.",
              value: showX ? String(xVal) : "Unassigned",
              code: `x = ${xVal ?? xInput}`,
              analogy: "A sticky note with 'x' written on it tied to a locker.",
            })
          }
        />
        <VariableNode
          x={265}
          y={156}
          label="y"
          sublabel={showY ? "refers ->" : "unbound"}
          value={showY ? String(yVal) : "—"}
          active={phase === "assign-y" || phase === "evaluate"}
          dimmed={!showY}
          onClick={() =>
            onSelectNode?.({
              id: "var-y",
              label: "Variable 'y'",
              purpose: "Points to the second integer object in heap memory.",
              value: showY ? String(yVal) : "Unassigned",
              code: `y = ${yVal ?? yInput}`,
              analogy: "A second sticky note pointing to another locker.",
            })
          }
        />
        <VariableNode
          x={265}
          y={270}
          label="z"
          sublabel={showZ ? "refers ->" : "waiting"}
          value={showZ ? String(zVal) : "—"}
          active={phase === "assign-z" || phase === "output"}
          dimmed={!showZ}
          onClick={() =>
            onSelectNode?.({
              id: "var-z",
              label: "Variable 'z'",
              purpose: "Bound to the computed result object only AFTER addition finishes.",
              value: showZ ? String(zVal) : "Not yet created",
              code: "z = x + y",
              analogy: "A fresh label pointing to the combined answer box.",
            })
          }
        />

        {/* Reference arrows Var -> Heap Memory */}
        <AnimatedConnector
          id="ref-x"
          d="M 367 90 L 440 90"
          active={showX}
          dashed={!showX}
          label="ref"
          labelX={402}
          labelY={80}
        />
        <AnimatedConnector
          id="ref-y"
          d="M 367 190 L 440 190"
          active={showY}
          dashed={!showY}
          label="ref"
          labelX={402}
          labelY={180}
        />
        <AnimatedConnector
          id="ref-z"
          d="M 367 306 L 440 306"
          active={showZ}
          dashed={!showZ}
          label="ref"
          labelX={402}
          labelY={296}
        />

        {/* Column 3: Heap Memory Objects */}
        <text
          x={495}
          y={36}
          textAnchor="middle"
          className="fill-[var(--text-secondary)] font-mono text-[10px] font-bold uppercase tracking-wider"
        >
          Object Memory Heap
        </text>
        <NumberBlock
          x={444}
          y={54}
          label={kind === "types" ? "str/int" : "int obj"}
          value={showX ? String(xVal) : "?"}
          active={phase === "assign-x" || phase === "evaluate"}
          dimmed={!showX}
          onClick={() =>
            onSelectNode?.({
              id: "mem-x",
              label: `Heap Object (${xVal})`,
              purpose: "Immutable Python integer object stored at a unique memory address.",
              value: `${xVal} (${typeof xVal})`,
              code: `id(x) -> unique address`,
              analogy: "A numbered box inside the computer's warehouse.",
            })
          }
        />
        <NumberBlock
          x={444}
          y={156}
          label="int obj"
          value={showY ? String(yVal) : "?"}
          active={phase === "assign-y" || phase === "evaluate"}
          dimmed={!showY}
          onClick={() =>
            onSelectNode?.({
              id: "mem-y",
              label: `Heap Object (${yVal})`,
              purpose: "Second integer object stored independently from x.",
              value: String(yVal),
              code: `y = ${yVal}`,
              analogy: "Another numbered locker holding its own value.",
            })
          }
        />
        <MemoryBlock
          x={444}
          y={270}
          label="Result Obj"
          sublabel={showZ ? "Allocated" : "Empty slot"}
          value={showZ ? String(zVal) : "—"}
          active={phase === "assign-z"}
          dimmed={!showZ}
          onClick={() =>
            onSelectNode?.({
              id: "mem-z",
              label: "Result Object",
              purpose: "New integer object created to store the result of evaluating the expression.",
              value: showZ ? String(zVal) : "Pending",
              code: `z = ${zVal ?? "x + y"}`,
              analogy: "A new box created by the calculator for the sum.",
            })
          }
        />

        {/* Column 4: Operation Gate & Output Terminal */}
        <ConditionGate
          x={630}
          y={110}
          label={opLabel}
          sublabel={showAlu && xVal !== null && yVal !== null ? `${xVal} + ${yVal} = ${Number(xVal) + Number(yVal)}` : "Operation"}
          result={showAlu ? "true" : "idle"}
          active={phase === "evaluate"}
          onClick={() =>
            onSelectNode?.({
              id: "alu",
              label: "Expression Evaluator",
              purpose: "Fetches values from referenced objects and computes the result before assignment.",
              value: `${xVal ?? "?"} + ${yVal ?? "?"} = ${zVal ?? "?"}`,
              code: "x + y",
              analogy: "A pocket calculator adding two numbers from memory.",
            })
          }
        />

        <AnimatedConnector
          id="memx-to-alu"
          d="M 546 90 C 595 90, 610 140, 630 140"
          active={phase === "evaluate"}
          tokenValue={phase === "evaluate" ? String(xVal) : undefined}
        />
        <AnimatedConnector
          id="memy-to-alu"
          d="M 546 190 C 595 190, 610 165, 630 165"
          active={phase === "evaluate"}
          tokenValue={phase === "evaluate" ? String(yVal) : undefined}
        />
        <AnimatedConnector
          id="alu-to-memz"
          d="M 690 198 C 690 250, 600 285, 550 296"
          active={phase === "assign-z"}
          tokenValue={phase === "assign-z" ? String(zVal) : undefined}
        />

        <TerminalOutput
          x={615}
          y={270}
          label="Terminal"
          value={showOut ? step.output : "> waiting..."}
          active={showOut}
          dimmed={!showOut}
          onClick={() =>
            onSelectNode?.({
              id: "terminal",
              label: "Standard Output",
              purpose: "Displays human-readable output written by print().",
              value: step.output || "Empty",
              code: "print(z)",
              analogy: "The receipt printer at the end of a transaction.",
            })
          }
        />
        <AnimatedConnector
          id="memz-to-term"
          d="M 550 322 L 615 322"
          active={showOut}
          tokenValue={showOut ? step.output : undefined}
          tokenColor="#16A34A"
        />
      </svg>
    </div>
  );
}

export function ConditionsScene({
  step,
  onSelectNode,
  onUpdateConditionsMarks,
}: InteractiveSceneProps) {
  const [sliderMarks, setSliderMarks] = useState(75);
  const st = (step.sceneState || {}) as {
    marks?: number;
    gate1?: boolean | null;
    gate2?: boolean | "skipped" | null;
    selected?: "A" | "B" | "C" | null;
  };
  const marks = typeof st.marks === "number" ? st.marks : sliderMarks;
  const g1 = st.gate1 ?? marks >= 90;
  const g2 = st.gate2 ?? (marks >= 90 ? "skipped" : marks >= 60);
  const selected = st.selected ?? (marks >= 90 ? "A" : marks >= 60 ? "B" : "C");

  return (
    <div className="flex h-full w-full flex-col gap-2">
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--panel)]/90 px-3 py-1.5 text-xs">
        <span className="font-mono font-semibold text-[var(--text-secondary)]">Marks Slider:</span>
        <input
          type="range"
          min={0}
          max={100}
          value={marks}
          onChange={(e) => {
            const m = Number(e.target.value);
            setSliderMarks(m);
            onUpdateConditionsMarks?.(m);
          }}
          className="h-1.5 w-44 accent-[#2563EB]"
          aria-label="Test marks from 0 to 100"
        />
        <span className="rounded-md bg-[#DBEAFE] px-2 py-0.5 font-mono font-bold text-[#1D4ED8] dark:bg-[#1E3A8A]/40 dark:text-[#93C5FD]">
          marks = {marks}
        </span>
        <span className="text-[11px] text-[var(--text-secondary)]">Drag slider (0–100) to watch branch gates open/close</span>
      </div>

      <svg viewBox="0 0 820 420" className="h-full w-full select-none" role="img" aria-label="Conditional branching diagram">
        <NumberBlock
          x={40}
          y={165}
          label="Input"
          value={`marks=${marks}`}
          active={step.index === 0}
          onClick={() =>
            onSelectNode?.({
              id: "marks",
              label: "Input Variable (marks)",
              purpose: "Tested sequentially against conditions from top to bottom.",
              value: String(marks),
              code: `marks = ${marks}`,
              analogy: "A student's exam paper entering a grading checkpoint.",
            })
          }
        />

        {/* Gate 1: >= 90 */}
        <ConditionGate
          x={245}
          y={65}
          label="if >= 90"
          sublabel={`${marks} >= 90`}
          result={step.index >= 1 ? (g1 ? "true" : "false") : "idle"}
          active={step.index === 1}
          onClick={() =>
            onSelectNode?.({
              id: "gate1",
              label: "First Condition Gate",
              purpose: "Checks the highest threshold first (>= 90).",
              value: String(marks >= 90),
              code: "if marks >= 90:",
              analogy: "VIP Express lane — checked before general lanes.",
            })
          }
        />
        <AnimatedConnector
          id="in-to-g1"
          d="M 142 195 C 190 195, 195 105, 245 105"
          active={step.index >= 1}
          tokenValue={step.index === 1 ? String(marks) : undefined}
        />

        {/* Grade A */}
        <TerminalOutput
          x={495}
          y={55}
          label='print("A")'
          value={selected === "A" ? "A (Selected)" : "Skipped"}
          active={selected === "A"}
          dimmed={selected !== "A"}
        />
        <AnimatedConnector
          id="g1-to-A"
          d="M 358 105 L 495 105"
          active={Boolean(g1)}
          dashed={!g1}
          label={g1 ? "True" : "False"}
          labelX={425}
          labelY={92}
          tokenValue={g1 && step.index >= 2 ? '"A"' : undefined}
          tokenColor="#16A34A"
        />

        {/* Gate 2: >= 60 */}
        <ConditionGate
          x={245}
          y={205}
          label="elif >= 60"
          sublabel={g2 === "skipped" ? "Skipped" : `${marks} >= 60`}
          result={g2 === "skipped" || step.index < 2 ? "idle" : g2 ? "true" : "false"}
          active={step.index === 2 && !g1}
          dimmed={Boolean(g1)}
        />
        <AnimatedConnector
          id="g1-to-g2"
          d="M 300 148 L 300 205"
          active={step.index >= 2 && !g1}
          dashed={Boolean(g1)}
          label={g1 ? "skip" : "False"}
          labelX={324}
          labelY={180}
        />

        {/* Grade B */}
        <TerminalOutput
          x={495}
          y={195}
          label='print("B")'
          value={selected === "B" ? "B (Selected)" : "Skipped"}
          active={selected === "B"}
          dimmed={selected !== "B"}
        />
        <AnimatedConnector
          id="g2-to-B"
          d="M 358 245 L 495 245"
          active={g2 === true}
          dashed={g2 !== true}
          label={g2 === true ? "True" : ""}
          labelX={425}
          labelY={232}
          tokenValue={g2 === true && step.index >= 3 ? '"B"' : undefined}
          tokenColor="#16A34A"
        />

        {/* Else branch */}
        <ConditionGate
          x={245}
          y={330}
          label="else"
          sublabel="Fallback"
          result={selected === "C" ? "true" : "idle"}
          active={selected === "C" && step.index >= 2}
          dimmed={selected !== "C"}
        />
        <AnimatedConnector
          id="g2-to-else"
          d="M 300 288 L 300 330"
          active={g2 === false}
          dashed={g2 !== false}
          label={g2 === false ? "False" : ""}
          labelX={324}
          labelY={312}
        />

        {/* Grade C */}
        <TerminalOutput
          x={495}
          y={320}
          label='print("C")'
          value={selected === "C" ? "C (Selected)" : "Skipped"}
          active={selected === "C"}
          dimmed={selected !== "C"}
        />
        <AnimatedConnector
          id="else-to-C"
          d="M 358 370 L 495 370"
          active={selected === "C"}
          dashed={selected !== "C"}
          label={selected === "C" ? "Default" : ""}
          labelX={425}
          labelY={358}
          tokenValue={selected === "C" && step.index >= 3 ? '"C"' : undefined}
          tokenColor="#16A34A"
        />
      </svg>
    </div>
  );
}

export function ForLoopScene({
  step,
  onSelectNode,
  onUpdateForRange,
}: InteractiveSceneProps) {
  const st = (step.sceneState || {}) as {
    start?: number;
    stop?: number;
    step?: number;
    values?: number[];
    activeIdx?: number;
    currentVal?: number;
    prevTotal?: number;
    total?: number;
    error?: string | null;
    phase?: string;
  };
  const [startIn, setStartIn] = useState(st.start ?? 1);
  const [stopIn, setStopIn] = useState(st.stop ?? 6);
  const [stepIn, setStepIn] = useState(st.step ?? 1);

  const values = st.values || [1, 2, 3, 4, 5];
  const activeIdx = typeof st.activeIdx === "number" ? st.activeIdx : -1;
  const total = st.total ?? 0;
  const prevTotal = st.prevTotal ?? 0;

  return (
    <div className="flex h-full w-full flex-col gap-2">
      {onUpdateForRange && (
        <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--panel)]/90 px-3 py-1.5 text-xs">
          <span className="font-mono font-semibold text-[var(--text-secondary)]">range(</span>
          <label className="flex items-center gap-1 font-mono">
            <span className="text-[10px] text-[var(--text-secondary)]">start</span>
            <input
              type="number"
              value={startIn}
              onChange={(e) => {
                const v = Number(e.target.value) || 0;
                setStartIn(v);
                onUpdateForRange(v, stopIn, stepIn);
              }}
              className="w-12 rounded border border-[var(--border)] bg-[var(--surface)] px-1.5 py-0.5 font-mono text-xs"
            />
          </label>
          <span className="font-mono">,</span>
          <label className="flex items-center gap-1 font-mono">
            <span className="text-[10px] text-[var(--text-secondary)]">stop</span>
            <input
              type="number"
              value={stopIn}
              onChange={(e) => {
                const v = Number(e.target.value) || 0;
                setStopIn(v);
                onUpdateForRange(startIn, v, stepIn);
              }}
              className="w-12 rounded border border-[var(--border)] bg-[var(--surface)] px-1.5 py-0.5 font-mono text-xs"
            />
          </label>
          <span className="font-mono">,</span>
          <label className="flex items-center gap-1 font-mono">
            <span className="text-[10px] text-[var(--text-secondary)]">step</span>
            <input
              type="number"
              value={stepIn}
              onChange={(e) => {
                const v = Number(e.target.value) || 0;
                setStepIn(v);
                onUpdateForRange(startIn, stopIn, v);
              }}
              className="w-12 rounded border border-[var(--border)] bg-[var(--surface)] px-1.5 py-0.5 font-mono text-xs"
            />
          </label>
          <span className="font-mono font-semibold text-[var(--text-secondary)]">)</span>
          <div className="ml-auto flex gap-1">
            <button
              type="button"
              onClick={() => {
                setStartIn(5);
                setStopIn(0);
                setStepIn(-1);
                onUpdateForRange(5, 0, -1);
              }}
              className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-[11px] font-medium hover:border-[var(--primary)]"
            >
              Countdown (-1)
            </button>
            <button
              type="button"
              onClick={() => {
                setStartIn(1);
                setStopIn(6);
                setStepIn(1);
                onUpdateForRange(1, 6, 1);
              }}
              className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-[11px] font-medium hover:border-[var(--primary)]"
            >
              Reset
            </button>
          </div>
        </div>
      )}

      <svg viewBox="0 0 880 350" className="w-full flex-1 select-none" role="img" aria-label="For loop isometric track">
        {st.error ? (
          <g>
            <ExceptionWarning x={280} y={90} label="ValueError" value="step=0 invalid" active />
          </g>
        ) : (
          <>
            {/* Range sequence blocks along top */}
            <text
              x={44}
              y={32}
              className="fill-[var(--text-secondary)] font-mono text-[10px] font-bold uppercase tracking-wider"
            >
              range({startIn}, {stopIn}, {stepIn}) Sequence
            </text>
            {values.length === 0 ? (
              <rect
                x={44}
                y={46}
                width={300}
                height={52}
                rx={10}
                fill="#FEF3C7"
                stroke="#F59E0B"
                strokeWidth={1.6}
              />
            ) : null}
            {values.length === 0 && (
              <text x={194} y={76} textAnchor="middle" className="fill-[#92400E] font-mono text-xs font-bold">
                Empty sequence (0 iterations)
              </text>
            )}

            {values.slice(0, 6).map((val, idx) => {
              const bx = 18 + idx * 142;
              const isCurr = idx === activeIdx;
              const isDone = idx < activeIdx;
              return (
                <LoopTrackNode
                  key={`${val}-${idx}`}
                  x={bx}
                  y={52}
                  label={`Pass ${idx + 1}: ${val}`}
                  sublabel={isDone ? "Done ✓" : isCurr ? "Active" : "Waiting"}
                  active={isCurr}
                  dimmed={!isCurr && !isDone}
                  onClick={() =>
                    onSelectNode?.({
                      id: `node-${idx}`,
                      label: `Sequence Item #${idx + 1} (${val})`,
                      purpose: `Supplied to variable 'i' during iteration ${idx + 1}.`,
                      value: String(val),
                      code: `for i in range(${startIn}, ${stopIn}, ${stepIn}):`,
                      analogy: `Box #${idx + 1} on a conveyor belt moving one slot at a time.`,
                    })
                  }
                />
              );
            })}

            {/* Current variable i + Addition ALU + Total Accumulator */}
            <VariableNode
              x={80}
              y={200}
              label="i"
              sublabel="loop cursor"
              value={activeIdx >= 0 && values[activeIdx] !== undefined ? String(values[activeIdx]) : "—"}
              active={activeIdx >= 0 && st.phase !== "done"}
            />

            <ConditionGate
              x={300}
              y={200}
              label="total += i"
              sublabel={
                activeIdx >= 0 && st.phase === "iterate"
                  ? `${prevTotal} + ${values[activeIdx]} = ${total}`
                  : "accumulator"
              }
              result={st.phase === "iterate" ? "true" : "idle"}
              active={st.phase === "iterate"}
            />

            <NumberBlock
              x={510}
              y={195}
              label="total"
              value={String(total)}
              active={st.phase === "init" || st.phase === "iterate"}
            />

            <TerminalOutput
              x={665}
              y={195}
              label="Output"
              value={step.output ? step.output : "> running"}
              active={Boolean(step.output)}
              dimmed={!step.output}
            />

            {activeIdx >= 0 && activeIdx < 6 && (
              <AnimatedConnector
                id="range-to-i"
                d={`M ${84 + activeIdx * 142} 118 C ${84 + activeIdx * 142} 165, 130 165, 130 200`}
                active={st.phase === "iterate"}
                tokenValue={st.phase === "iterate" ? String(values[activeIdx]) : undefined}
              />
            )}
            <AnimatedConnector
              id="i-to-alu"
              d="M 182 238 L 300 238"
              active={st.phase === "iterate"}
              tokenValue={st.phase === "iterate" && activeIdx >= 0 ? String(values[activeIdx]) : undefined}
            />
            <AnimatedConnector
              id="alu-to-total"
              d="M 412 238 L 510 238"
              active={st.phase === "iterate"}
              tokenValue={st.phase === "iterate" ? String(total) : undefined}
              tokenColor="#16A34A"
            />
            <AnimatedConnector
              id="total-to-out"
              d="M 612 238 L 665 238"
              active={Boolean(step.output)}
              tokenValue={step.output || undefined}
            />
          </>
        )}
      </svg>

      {/* Live synchronized Dry-Run Table */}
      {!st.error && values.length > 0 && (
        <div className="max-h-24 overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--panel)]/90 px-3 py-1.5">
          <div className="grid grid-cols-4 border-b border-[var(--border)] pb-1 font-mono text-[10px] font-bold uppercase text-[var(--text-secondary)]">
            <span>Pass</span>
            <span>i</span>
            <span>Prev Total</span>
            <span>New Total</span>
          </div>
          {values.slice(0, 6).map((v, idx) => {
            const runningPrev = values.slice(0, idx).reduce((a, b) => a + b, 0);
            const runningNext = runningPrev + v;
            const isCurr = idx === activeIdx && st.phase === "iterate";
            return (
              <div
                key={idx}
                className={`grid grid-cols-4 py-0.5 font-mono text-[11px] ${
                  isCurr ? "rounded bg-[#DBEAFE] px-1 font-bold text-[#1D4ED8] dark:bg-[#1E3A8A]/40 dark:text-[#93C5FD]" : ""
                }`}
              >
                <span>#{idx + 1}</span>
                <span>{v}</span>
                <span>{runningPrev}</span>
                <span>{runningNext}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function WhileLoopScene({ step, onSelectNode }: InteractiveSceneProps) {
  const [missingIncrement, setMissingIncrement] = useState(false);
  const [simStep, setSimStep] = useState(0);

  // Safe local loop state synced to guided step unless student toggles infinite loop simulation
  const countVal = missingIncrement ? 1 : Math.min(3, Math.max(1, step.index));
  const hitLimit = missingIncrement && simStep >= 6;
  const conditionTrue = missingIncrement ? true : countVal <= 3 && step.index < 5;

  return (
    <div className="flex h-full w-full flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--panel)]/90 px-3 py-1.5 text-xs">
        <span className="font-mono text-[var(--text-secondary)]">
          while count &lt;= 3: {missingIncrement ? "(increment removed!)" : "count += 1"}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setMissingIncrement((prev) => !prev);
              setSimStep(0);
            }}
            className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold ${
              missingIncrement
                ? "border-[#DC2626] bg-[#FECACA]/40 text-[#991B1B]"
                : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)]"
            }`}
          >
            {missingIncrement ? "Restore count += 1" : "Test Without Increment"}
          </button>
          {missingIncrement && !hitLimit && (
            <button
              type="button"
              onClick={() => setSimStep((s) => s + 1)}
              className="rounded-md bg-[#2563EB] px-2.5 py-1 text-[11px] font-semibold text-white"
            >
              Simulate Step ({simStep + 1}/6)
            </button>
          )}
        </div>
      </div>

      {hitLimit && (
        <div className="rounded-lg border border-[#DC2626] bg-[#FEF2F2] px-3 py-1.5 text-xs font-medium text-[#991B1B]">
          Safety Guard Stopped Infinite Loop after 6 checks: because count stayed {countVal}, count &lt;= 3 was ALWAYS True!
        </div>
      )}

      <svg viewBox="0 0 820 360" className="w-full flex-1 select-none" role="img" aria-label="While loop cycle diagram">
        <VariableNode
          x={60}
          y={135}
          label="count"
          sublabel="loop guard var"
          value={String(countVal)}
          active={step.index === 0 || missingIncrement}
          onClick={() =>
            onSelectNode?.({
              id: "while-count",
              label: "Loop Guard Variable",
              purpose: "Checked before every pass; must change inside body so loop can end.",
              value: `count = ${countVal}`,
              code: "count += 1",
              analogy: "Fuel gauge checked before every lap around the track.",
            })
          }
        />

        <ConditionGate
          x={265}
          y={130}
          label="while"
          sublabel={`${countVal} <= 3`}
          result={conditionTrue ? "true" : "false"}
          active
        />

        <MemoryBlock
          x={505}
          y={58}
          label="Loop Body"
          sublabel="print(count)"
          value={missingIncrement ? "count stuck!" : "count += 1"}
          active={conditionTrue}
        />

        <TerminalOutput
          x={510}
          y={220}
          label="Loop Exit"
          value={conditionTrue ? (hitLimit ? "Safety Halt!" : "Repeating...") : "Done!"}
          active={!conditionTrue}
        />

        <AnimatedConnector id="w-in" d="M 162 170 L 265 170" active />
        <AnimatedConnector
          id="w-true"
          d="M 378 152 C 440 120, 460 95, 505 95"
          active={conditionTrue}
          label="True"
          labelX={438}
          labelY={108}
          tokenValue={conditionTrue ? `count=${countVal}` : undefined}
        />
        <AnimatedConnector
          id="w-back"
          d="M 555 58 C 555 20, 320 20, 320 130"
          active={conditionTrue}
          dashed
          label="re-check condition"
          labelX={440}
          labelY={28}
        />
        <AnimatedConnector
          id="w-false"
          d="M 378 190 C 440 225, 460 250, 510 250"
          active={!conditionTrue}
          dashed={conditionTrue}
          label="False"
          labelX={435}
          labelY={232}
        />
      </svg>
    </div>
  );
}

export function NestedLoopsScene({ step }: InteractiveSceneProps) {
  const [rows, setRows] = useState(4);
  const [cols, setCols] = useState(4);
  const [pattern, setPattern] = useState<"square" | "triangle" | "pyramid" | "numbers">("triangle");

  const activeCellsCount = useMemo(() => {
    let total = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (pattern === "square") total++;
        else if (pattern === "triangle" && c <= r) total++;
        else if (pattern === "numbers" && c <= r) total++;
        else if (pattern === "pyramid") total++;
      }
    }
    return total;
  }, [rows, cols, pattern]);

  const progressCells = Math.min(activeCellsCount, Math.max(1, (step.index + 1) * 2));

  const gridCells: Array<{ r: number; c: number; text: string; active: boolean; printed: boolean }> = [];
  let seq = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const included =
        pattern === "square"
          ? true
          : pattern === "triangle" || pattern === "numbers"
          ? c <= r
          : Math.abs(c - Math.floor(cols / 2)) <= r;
      if (!included) continue;
      seq++;
      gridCells.push({
        r,
        c,
        text: pattern === "numbers" ? String(c + 1) : "*",
        active: seq === progressCells,
        printed: seq <= progressCells,
      });
    }
  }

  const linesOut: string[] = [];
  for (let r = 0; r < rows; r++) {
    const rowItems = gridCells.filter((cell) => cell.r === r && cell.printed).map((x) => x.text);
    if (rowItems.length) linesOut.push(rowItems.join(" "));
  }

  return (
    <div className="flex h-full w-full flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--panel)]/90 px-3 py-1.5 text-xs">
        <label className="flex items-center gap-1 font-mono">
          <span>Rows:</span>
          <input
            type="number"
            min={2}
            max={5}
            value={rows}
            onChange={(e) => setRows(Math.max(2, Math.min(5, Number(e.target.value) || 3)))}
            className="w-12 rounded border border-[var(--border)] bg-[var(--surface)] px-1.5 py-0.5 font-mono"
          />
        </label>
        <label className="flex items-center gap-1 font-mono">
          <span>Cols:</span>
          <input
            type="number"
            min={2}
            max={5}
            value={cols}
            onChange={(e) => setCols(Math.max(2, Math.min(5, Number(e.target.value) || 4)))}
            className="w-12 rounded border border-[var(--border)] bg-[var(--surface)] px-1.5 py-0.5 font-mono"
          />
        </label>
        <div className="ml-auto flex flex-wrap gap-1">
          {(["triangle", "square", "pyramid", "numbers"] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPattern(p)}
              className={`rounded-md px-2 py-0.5 text-[11px] font-medium capitalize ${
                pattern === p ? "bg-[#2563EB] text-white" : "border border-[var(--border)] bg-[var(--surface)]"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-12">
        <div className="flex flex-col items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--panel)]/70 p-3 sm:col-span-8">
          <div className="mb-2 font-mono text-[11px] font-semibold text-[var(--text-secondary)]">
            Outer Loop (row) × Inner Loop (col) Matrix
          </div>
          <div className="flex flex-col gap-2">
            {Array.from({ length: rows }).map((_, r) => (
              <div key={r} className="flex items-center gap-2">
                <span className="w-12 font-mono text-[11px] font-semibold text-[var(--text-secondary)]">row={r}</span>
                {Array.from({ length: cols }).map((__, c) => {
                  const found = gridCells.find((g) => g.r === r && g.c === c);
                  return (
                    <motion.div
                      key={`${r}-${c}`}
                      animate={found?.active ? { scale: 1.08, y: -3 } : { scale: 1, y: 0 }}
                      className={`flex h-11 w-11 flex-col items-center justify-center rounded-lg border font-mono text-xs transition-colors ${
                        !found
                          ? "border-dashed border-[var(--border)]/50 opacity-30"
                          : found.active
                          ? "border-[#1D4ED8] bg-[#2563EB] font-bold text-white shadow"
                          : found.printed
                          ? "border-[#16A34A] bg-[#DCFCE7] font-bold text-[#14532D] dark:bg-[#14532D]/40 dark:text-[#86EFAC]"
                          : "border-[var(--border)] bg-[var(--surface)]"
                      }`}
                    >
                      <span>{found ? found.text : "·"}</span>
                      <span className="text-[8px] opacity-75">
                        ({r},{c})
                      </span>
                    </motion.div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col rounded-xl border border-[var(--border)] bg-[#0F172A] p-3 font-mono text-xs text-[#A7F3D0] sm:col-span-4">
          <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
            Progressive Output
          </div>
          <pre className="whitespace-pre-wrap leading-relaxed">{linesOut.join("\n") || "(waiting)"}</pre>
        </div>
      </div>
    </div>
  );
}
