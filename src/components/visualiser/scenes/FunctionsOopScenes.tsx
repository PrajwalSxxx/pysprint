"use client";

import React, { useState } from "react";
import {
  FunctionMachine,
  VariableNode,
  CallStackFrame,
  ClassBlueprint,
  ObjectInstance,
  InheritanceLink,
  ConditionGate,
  TerminalOutput,
  AnimatedConnector,
} from "@/components/isometric/IsometricPrimitives";
import type { InteractiveSceneProps } from "./CoreBasicsScenes";

export function FunctionsScene({ step, onSelectNode, onFunctionChange }: InteractiveSceneProps) {
  const [argA, setArgA] = useState(10);
  const [argB, setArgB] = useState(20);
  const [useReturn, setUseReturn] = useState(true);

  const st = (step.sceneState || {}) as { phase?: string };
  const phase = st.phase || (step.index === 0 ? "define" : step.index === 1 ? "call" : step.index === 2 ? "return" : "done");
  const computed = argA + argB;
  const returnedVal = useReturn ? String(computed) : "None";

  return (
    <div className="flex h-full w-full flex-col gap-2">
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--panel)]/90 px-3 py-1.5 text-xs">
        <span className="font-mono font-semibold text-[var(--text-secondary)]">add(</span>
        <input
          type="number"
          value={argA}
          aria-label="First argument"
          onChange={e => {
            const value = Number(e.target.value) || 0;
            setArgA(value);
            onFunctionChange?.(value, argB, useReturn);
          }}
          className="w-14 rounded border border-[var(--border)] bg-[var(--surface)] px-1.5 py-0.5 font-mono text-xs"
        />
        <span className="font-mono">,</span>
        <input
          type="number"
          value={argB}
          aria-label="Second argument"
          onChange={e => {
            const value = Number(e.target.value) || 0;
            setArgB(value);
            onFunctionChange?.(argA, value, useReturn);
          }}
          className="w-14 rounded border border-[var(--border)] bg-[var(--surface)] px-1.5 py-0.5 font-mono text-xs"
        />
        <span className="font-mono font-semibold text-[var(--text-secondary)]">)</span>

        <div className="ml-auto flex gap-1">
          <button
            type="button"
            onClick={() => { setUseReturn(true); onFunctionChange?.(argA, argB, true); }}
            className={`rounded px-2 py-0.5 font-mono text-[11px] font-medium ${
              useReturn ? "bg-[#16A34A] text-white" : "border border-[var(--border)] bg-[var(--surface)]"
            }`}
          >
            return a + b
          </button>
          <button
            type="button"
            onClick={() => { setUseReturn(false); onFunctionChange?.(argA, argB, false); }}
            className={`rounded px-2 py-0.5 font-mono text-[11px] font-medium ${
              !useReturn ? "bg-[#F59E0B] text-[#0F172A]" : "border border-[var(--border)] bg-[var(--surface)]"
            }`}
          >
            print(a + b) (no return)
          </button>
        </div>
      </div>

      <svg viewBox="0 0 820 380" className="w-full flex-1 select-none" role="img" aria-label="Function execution machine diagram">
        <VariableNode x={45} y={125} label="Caller Args" sublabel="passed in" value={`(${argA}, ${argB})`} active={phase === "call"} />

        <FunctionMachine
          x={280}
          y={95}
          label="def add(a, b)"
          sublabel={`local: a=${argA}, b=${argB}`}
          value={useReturn ? `return ${computed}` : `print(${computed}) -> None`}
          active={phase === "call" || phase === "return"}
          onClick={() =>
            onSelectNode?.({
              id: "func-machine",
              label: "Function Scope Frame",
              purpose: "Isolated local machine receiving inputs, running body, and returning one value back.",
              value: returnedVal,
              code: useReturn ? "return a + b" : "print(a + b)",
              analogy: "A juice blender: fruits go in top, juice pours out back to your glass.",
            })
          }
        />

        <VariableNode
          x={585}
          y={85}
          label="result"
          sublabel="caller receives"
          value={phase === "define" || phase === "call" ? "waiting..." : returnedVal}
          active={phase === "done"}
        />

        <TerminalOutput
          x={555}
          y={220}
          w={210}
          h={84}
          label="Terminal"
          value={
            !useReturn && (phase === "return" || phase === "done")
              ? `Printed: ${computed}\nresult == None`
              : phase === "done"
              ? String(computed)
              : "> running"
          }
          active={phase === "done" || !useReturn}
        />

        <AnimatedConnector
          id="args-in"
          d="M 148 162 L 280 162"
          active={phase === "call"}
          label="arguments"
          labelX={214}
          labelY={148}
          tokenValue={phase === "call" ? `${argA}, ${argB}` : undefined}
        />
        <AnimatedConnector
          id="val-out"
          d="M 480 140 L 585 120"
          active={phase === "return" || phase === "done"}
          label={useReturn ? "return" : "implicit None"}
          labelX={530}
          labelY={112}
          tokenValue={phase === "return" ? returnedVal : undefined}
          tokenColor={useReturn ? "#16A34A" : "#F59E0B"}
        />
      </svg>
    </div>
  );
}

export function RecursionScene({ step, onSelectNode, onRecursionChange }: InteractiveSceneProps) {
  const [nChoice, setNChoice] = useState(4);
  const st = (step.sceneState || {}) as {
    n?: number;
    stack?: number[];
    active?: number;
    returning?: { from: number; val: number } | null;
    phase?: string;
  };

  // Use interactive nChoice if different from step default, or merge smoothly
  const effectiveN = st.n ?? nChoice;
  const frames = st.stack ?? Array.from({ length: Math.min(nChoice, Math.max(1, step.index + 1)) }, (_, i) => nChoice - i);
  const factTable: Record<number, number> = { 1: 1, 2: 2, 3: 6, 4: 24, 5: 120 };

  return (
    <div className="flex h-full w-full flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--panel)]/90 px-3 py-1.5 text-xs">
        <span className="font-mono text-[var(--text-secondary)]">
          Choose n for factorial(n):
        </span>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((num) => (
            <button
              key={num}
              type="button"
              aria-pressed={effectiveN === num}
              onClick={() => { setNChoice(num); onRecursionChange?.(num); }}
              className={`rounded px-2.5 py-0.5 font-mono text-xs font-bold ${
                effectiveN === num
                  ? "bg-[var(--primary)] text-[var(--card)]"
                  : "border border-[var(--border)] bg-[var(--surface)]"
              }`}
            >
              n={num}
            </button>
          ))}
        </div>
      </div>

      <svg viewBox="0 0 820 380" className="w-full flex-1 select-none" role="img" aria-label="Recursion 3D call stack diagram">
        <text
          x={260}
          y={32}
          textAnchor="middle"
          className="fill-[var(--text-secondary)] font-mono text-[11px] font-bold uppercase tracking-wider"
        >
          Call Stack (LIFO Frame Tower)
        </text>

        {frames.map((fnVal, idx) => {
          const isTop = idx === frames.length - 1;
          const isBase = fnVal <= 1;
          // Stack grows upward cleanly from bottom
          const fy = 280 - idx * 54;
          return (
            <CallStackFrame
              key={`frame-${fnVal}`}
              x={145}
              y={fy}
              label={`factorial(${fnVal})`}
              sublabel={isBase ? "Base case: return 1" : `Waiting: ${fnVal} * f(${fnVal - 1})`}
              isTop={isTop}
              isBase={isBase}
              onClick={() =>
                onSelectNode?.({
                  id: `frame-${fnVal}`,
                  label: `Stack Frame factorial(${fnVal})`,
                  purpose: isBase
                    ? "Stops deeper calls and initiates the return cascade."
                    : "Holds parameter n while waiting for child call to return.",
                  value: isBase ? "1" : `${fnVal} * f(${fnVal - 1})`,
                  code: isBase ? "return 1" : `return ${fnVal} * factorial(${fnVal - 1})`,
                  analogy: "A stacked plate waiting for the plate placed on top of it.",
                })
              }
            />
          );
        })}

        <VariableNode
          x={520}
          y={95}
          label="Stack Depth"
          sublabel={st.phase === "unwind" ? "Unwinding" : "Pushing"}
          value={String(frames.length)}
          active
        />

        <TerminalOutput
          x={500}
          y={220}
          w={250}
          h={92}
          label="Return Value"
          value={
            st.returning
              ? `Returned: ${st.returning.val}`
              : `Target: ${factTable[effectiveN] || 24}`
          }
          active={Boolean(st.returning || step.output)}
        />
      </svg>
    </div>
  );
}

export function ClassesObjectsScene({ step, onSelectNode }: InteractiveSceneProps) {
  const [instances, setInstances] = useState([
    { name: "Prajwal", marks: 90 },
    { name: "Rahul", marks: 85 },
  ]);

  const st = (step.sceneState || {}) as {
    activeObj?: number | null;
    school?: string;
  };
  const activeObj = typeof st.activeObj === "number" ? st.activeObj : 0;

  return (
    <div className="flex h-full w-full flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--panel)]/90 px-3 py-1.5 text-xs">
        <button
          type="button"
          onClick={() => {
            if (instances.length >= 4) return;
            const names = ["Ananya", "Kiran", "Sneha", "Vikram"];
            setInstances((prev) => [...prev, { name: names[prev.length % names.length], marks: 88 }]);
          }}
          className="rounded-md bg-[#2563EB] px-2.5 py-1 font-mono text-[11px] font-semibold text-white"
        >
          + Create Object
        </button>
        {instances.slice(0, 2).map((inst, i) => (
          <label key={i} className="flex items-center gap-1 font-mono text-[11px]">
            <span>s{i + 1}.marks=</span>
            <input
              type="number"
              min={0}
              max={100}
              value={inst.marks}
              onChange={(e) => {
                const v = Number(e.target.value) || 0;
                setInstances((prev) => prev.map((it, idx) => (idx === i ? { ...it, marks: v } : it)));
              }}
              className="w-12 rounded border border-[var(--border)] bg-[var(--surface)] px-1 py-0.5 font-mono text-xs"
            />
          </label>
        ))}
        <span className="ml-auto font-mono text-[11px] text-[var(--text-secondary)]">
          Shared class var: school=&quot;VTU&quot;
        </span>
      </div>

      <svg viewBox="0 0 820 380" className="w-full flex-1 select-none" role="img" aria-label="Classes and objects OOP diagram">
        <ClassBlueprint
          x={290}
          y={20}
          label="class Student"
          sublabel="Blueprint (school='VTU')"
          active={step.index === 0}
          onClick={() =>
            onSelectNode?.({
              id: "class-bp",
              label: "Student Class Blueprint",
              purpose: "Defines constructor __init__, shared class attributes, and methods once for all objects.",
              value: "school = 'VTU'",
              code: "class Student:\n    school = 'VTU'",
              analogy: "Architectural house blueprint used to build multiple independent houses.",
            })
          }
        />

        {instances.map((inst, idx) => {
          const totalW = instances.length * 195;
          const ox = Math.max(24, (820 - totalW) / 2 + idx * 195);
          const isSelf = idx === activeObj;
          return (
            <g key={idx}>
              <InheritanceLink x1={377} y1={104} x2={ox + 75} y2={195} active={isSelf} label={`s${idx + 1}`} />
              <ObjectInstance
                x={ox}
                y={195}
                label={`s${idx + 1} : Student`}
                attrs={[
                  ["name", `"${inst.name}"`],
                  ["marks", String(inst.marks)],
                ]}
                isSelf={isSelf}
                active={isSelf}
                onClick={() =>
                  onSelectNode?.({
                    id: `obj-${idx}`,
                    label: `Object s${idx + 1} (${inst.name})`,
                    purpose: `Independent instance in memory. Modifying s${idx + 1}.marks leaves all other objects untouched.`,
                    value: `name="${inst.name}", marks=${inst.marks}`,
                    code: `s${idx + 1} = Student("${inst.name}", ${inst.marks})`,
                    analogy: `House #${idx + 1} built from the same blueprint, with its own owner and paint color.`,
                  })
                }
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function InheritanceScene({ step }: InteractiveSceneProps) {
  const [mode, setMode] = useState<"single" | "multilevel" | "multiple" | "hierarchical" | "hybrid">("multiple");

  const mroPath =
    mode === "single"
      ? ["Student", "Person", "object"]
      : mode === "multilevel"
      ? ["Manager", "Employee", "Person", "object"]
      : mode === "multiple"
      ? ["SmartPhone", "Phone", "Camera", "object"]
      : mode === "hierarchical"
      ? ["Circle", "Shape", "object"]
      : ["TeachingAssistant", "Student", "Teacher", "Person", "object"];

  return (
    <div className="flex h-full w-full flex-col gap-2">
      <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--panel)]/90 px-3 py-1.5 text-xs">
        {(["single", "multilevel", "multiple", "hierarchical", "hybrid"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`rounded px-2 py-0.5 text-[11px] font-medium capitalize ${
              mode === m ? "bg-[var(--primary)] text-[var(--card)]" : "border border-[var(--border)] bg-[var(--surface)]"
            }`}
          >
            {m}
          </button>
        ))}
        <span className="ml-auto font-mono text-[11px] text-[#1D4ED8] dark:text-[#93C5FD]">
          MRO: {mroPath.join(" -> ")}
        </span>
      </div>

      <svg viewBox="0 0 820 360" className="w-full flex-1 select-none" role="img" aria-label="Inheritance hierarchy and MRO">
        <ClassBlueprint x={165} y={24} label={mroPath[1]} sublabel="Parent Class" active />
        {mode === "multiple" || mode === "hybrid" ? (
          <ClassBlueprint x={445} y={24} label={mroPath[2]} sublabel="Second Parent" active />
        ) : null}

        <InheritanceLink x1={275} y1={134} x2={400} y2={205} active label="super()" />
        {mode === "multiple" || mode === "hybrid" ? (
          <InheritanceLink x1={555} y1={134} x2={420} y2={205} active={step.index % 2 === 1} label="MRO #2" />
        ) : null}

        <ObjectInstance
          x={320}
          y={205}
          label={`${mroPath[0]} instance`}
          attrs={[
            ["mro[0]", mroPath[0]],
            ["next", mroPath[1]],
          ]}
          isSelf
          active
        />
      </svg>
    </div>
  );
}

export function PolyEncapAbsScenes({ kind, step }: InteractiveSceneProps) {
  const [marksVal, setMarksVal] = useState(88);
  const [radius, setRadius] = useState(5);

  if (kind === "encapsulation") {
    const valid = marksVal >= 0 && marksVal <= 100;
    return (
      <div className="flex h-full w-full flex-col gap-2">
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--panel)]/90 px-3 py-1.5 text-xs">
          <span className="font-mono font-semibold">Set Student marks:</span>
          <input
            type="number"
            value={marksVal}
            onChange={(e) => setMarksVal(Number(e.target.value) || 0)}
            className="w-16 rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 font-mono text-xs"
          />
          <button
            type="button"
            onClick={() => setMarksVal(-20)}
            className="rounded bg-[#FECACA] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#991B1B]"
          >
            Test Invalid (-20)
          </button>
          <button
            type="button"
            onClick={() => setMarksVal(92)}
            className="rounded bg-[#DCFCE7] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#14532D]"
          >
            Test Valid (92)
          </button>
        </div>

        <svg viewBox="0 0 820 350" className="w-full flex-1 select-none" role="img" aria-label="Encapsulation property gate">
          <ConditionGate
            x={140}
            y={120}
            label="@marks.setter"
            sublabel="0 <= val <= 100"
            result={valid ? "true" : "false"}
            active
          />
          <AnimatedConnector id="enc-pass" d="M 260 160 L 420 160" active={valid} label={valid ? "Accepted" : "Rejected!"} labelX={340} labelY={145} />
          <ObjectInstance
            x={420}
            y={110}
            label="Private Capsule"
            attrs={[
              ["__marks", valid ? String(marksVal) : "Protected!"],
              ["mangled", "_Student__marks"],
            ]}
            isSelf={valid}
            active
          />
        </svg>
      </div>
    );
  }

  if (kind === "abstraction") {
    const circleArea = (Math.PI * radius * radius).toFixed(2);
    const rectArea = (radius * 4).toFixed(2);
    return (
      <div className="flex h-full w-full flex-col gap-2">
        <div className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--panel)]/90 px-3 py-1.5 text-xs">
          <span className="font-mono font-semibold">Size parameter r / w = {radius}:</span>
          <input
            type="range"
            min={1}
            max={10}
            value={radius}
            onChange={(e) => setRadius(Number(e.target.value))}
            className="w-40 accent-[#2563EB]"
          />
        </div>
        <svg viewBox="0 0 820 350" className="w-full flex-1 select-none" role="img" aria-label="Abstraction ABC interface">
          <ClassBlueprint x={295} y={24} label="ABC Shape" sublabel="@abstractmethod area()" active />
          <InheritanceLink x1={375} y1={132} x2={220} y2={205} active label="implements" />
          <InheritanceLink x1={435} y1={132} x2={580} y2={205} active label="implements" />
          <ObjectInstance x={145} y={205} label="Circle" attrs={[["r", String(radius)], ["area()", circleArea]]} active />
          <ObjectInstance x={505} y={205} label="Rectangle" attrs={[["w x h", `${radius} x 4`], ["area()", rectArea]]} active />
        </svg>
      </div>
    );
  }

  // Polymorphism: Dog / Cat / Cow .speak()
  return (
    <svg viewBox="0 0 820 350" className="h-full w-full select-none" role="img" aria-label="Polymorphism dynamic dispatch">
      <VariableNode x={345} y={25} label="animal.speak()" sublabel="Same method call" value="Polymorphic" active />
      <InheritanceLink x1={395} y1={105} x2={160} y2={195} active={step.index % 3 === 0} />
      <InheritanceLink x1={395} y1={105} x2={410} y2={195} active={step.index % 3 === 1} />
      <InheritanceLink x1={395} y1={105} x2={660} y2={195} active={step.index % 3 === 2} />
      <ObjectInstance x={85} y={195} label="Dog()" attrs={[["speak()", '"Woof!"']]} active={step.index % 3 === 0} />
      <ObjectInstance x={335} y={195} label="Cat()" attrs={[["speak()", '"Meow!"']]} active={step.index % 3 === 1} />
      <ObjectInstance x={585} y={195} label="Cow()" attrs={[["speak()", '"Moo!"']]} active={step.index % 3 === 2} />
    </svg>
  );
}
