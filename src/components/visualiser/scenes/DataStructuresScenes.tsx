"use client";

import React, { useMemo, useState } from "react";
import {
  StringTile,
  ListContainer,
  TupleContainer,
  DictionaryCabinet,
  SetVennContainer,
  TerminalOutput,
  AnimatedConnector,
} from "@/components/isometric/IsometricPrimitives";
import type { InteractiveSceneProps } from "./CoreBasicsScenes";

export function StringsScene({ step, onSelectNode }: InteractiveSceneProps) {
  const [text, setText] = useState("PYSPRINT");
  const [startStr, setStartStr] = useState("0");
  const [stopStr, setStopStr] = useState("5");
  const [stepNum, setStepNum] = useState(1);
  const [mode, setMode] = useState<"slice" | "palindrome">("slice");

  const chars = text.slice(0, 10).split("");
  const n = chars.length;

  const selectedIndices = useMemo(() => {
    if (n === 0 || stepNum === 0) return [];
    const sStep = stepNum;
    const rawStart = startStr.trim() === "" ? (sStep > 0 ? 0 : n - 1) : Number(startStr);
    const rawStop = stopStr.trim() === "" ? (sStep > 0 ? n : -n - 1) : Number(stopStr);
    const normStart = rawStart < 0 ? Math.max(0, n + rawStart) : Math.min(n, rawStart);
    const normStop = rawStop < 0 ? Math.max(-1, n + rawStop) : Math.min(n, rawStop);

    const out: number[] = [];
    if (sStep > 0) {
      for (let i = normStart; i < normStop; i += sStep) out.push(i);
    } else {
      for (let i = Math.min(n - 1, normStart); i > normStop; i += sStep) out.push(i);
    }
    return out;
  }, [n, startStr, stopStr, stepNum]);

  const resultStr =
    mode === "palindrome"
      ? String(text.toLowerCase() === text.toLowerCase().split("").reverse().join(""))
      : selectedIndices.map((idx) => chars[idx]).join("");

  return (
    <div className="flex h-full w-full flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--panel)]/90 px-3 py-1.5 text-xs">
        <label className="flex items-center gap-1 font-mono">
          <span>s =</span>
          <input
            type="text"
            maxLength={10}
            value={text}
            onChange={(e) => setText(e.target.value || "PYTHON")}
            className="w-24 rounded border border-[var(--border)] bg-[var(--surface)] px-1.5 py-0.5 font-mono text-xs"
          />
        </label>
        <div className="flex items-center gap-1 font-mono">
          <span>s[</span>
          <input
            type="text"
            value={startStr}
            onChange={(e) => setStartStr(e.target.value)}
            placeholder="0"
            className="w-10 rounded border border-[var(--border)] bg-[var(--surface)] px-1 py-0.5 text-center font-mono text-xs"
          />
          <span>:</span>
          <input
            type="text"
            value={stopStr}
            onChange={(e) => setStopStr(e.target.value)}
            placeholder={String(n)}
            className="w-10 rounded border border-[var(--border)] bg-[var(--surface)] px-1 py-0.5 text-center font-mono text-xs"
          />
          <span>:</span>
          <input
            type="number"
            value={stepNum}
            onChange={(e) => setStepNum(Number(e.target.value) || 1)}
            className="w-10 rounded border border-[var(--border)] bg-[var(--surface)] px-1 py-0.5 text-center font-mono text-xs"
          />
          <span>]</span>
        </div>
        <div className="ml-auto flex gap-1">
          <button
            type="button"
            onClick={() => {
              setMode("slice");
              setStartStr("");
              setStopStr("");
              setStepNum(-1);
            }}
            className="rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-[11px] hover:border-[var(--primary)]"
          >
            Reverse [::-1]
          </button>
          <button
            type="button"
            onClick={() => setMode((m) => (m === "palindrome" ? "slice" : "palindrome"))}
            className={`rounded px-2 py-0.5 text-[11px] font-medium ${
              mode === "palindrome"
                ? "bg-[#2563EB] text-white"
                : "border border-[var(--border)] bg-[var(--surface)]"
            }`}
          >
            Palindrome Check
          </button>
        </div>
      </div>

      <svg viewBox="0 0 820 380" className="w-full flex-1 select-none" role="img" aria-label="String indexing and slicing diagram">
        <text
          x={410}
          y={40}
          textAnchor="middle"
          className="fill-[var(--text-secondary)] font-mono text-[11px] font-semibold"
        >
          Positive indices (top) vs Negative indices (bottom) — click any character tile
        </text>

        {chars.map((ch, idx) => {
          const tileX = Math.max(24, (820 - chars.length * 76) / 2 + idx * 76);
          const isPicked = selectedIndices.includes(idx);
          const stepPulse = step.index % Math.max(1, chars.length) === idx;
          return (
            <StringTile
              key={`${ch}-${idx}`}
              x={tileX}
              y={104}
              char={ch}
              posIdx={idx}
              negIdx={idx - n}
              active={isPicked || stepPulse}
              onClick={() =>
                onSelectNode?.({
                  id: `char-${idx}`,
                  label: `Character '${ch}'`,
                  purpose: `Accessible positively via s[${idx}] or negatively via s[${idx - n}].`,
                  value: `'${ch}'`,
                  code: `s[${idx}] == '${ch}' == s[${idx - n}]`,
                  analogy: `Seat #${idx} counting from front, or #${Math.abs(idx - n)} from back.`,
                })
              }
            />
          );
        })}

        <TerminalOutput
          x={260}
          y={255}
          w={300}
          h={82}
          label={mode === "palindrome" ? "Palindrome Result" : `Slice s[${startStr}:${stopStr}:${stepNum}]`}
          value={mode === "palindrome" ? `is_palindrome("${text}") -> ${resultStr}` : `"${resultStr}"`}
          active
        />
      </svg>
    </div>
  );
}

export function ListsScene({ step, onSelectNode }: InteractiveSceneProps) {
  const [items, setItems] = useState<number[]>([10, 20, 30, 40]);
  const [customInput, setCustomInput] = useState("10, 20, 30, 40");
  const [lastOp, setLastOp] = useState("Initial list ready");

  const st = (step.sceneState || {}) as { items?: number[]; highlightIdx?: number; op?: string };
  const displayItems =
    lastOp === "Initial list ready" && Array.isArray(st.items) ? st.items : items;
  const activeIdx = typeof st.highlightIdx === "number" ? st.highlightIdx : -1;

  const applyListText = (raw: string) => {
    setCustomInput(raw);
    const parsed = raw
      .split(",")
      .map((s) => Number(s.trim()))
      .filter((n) => !Number.isNaN(n))
      .slice(0, 7);
    if (parsed.length) {
      setItems(parsed);
      setLastOp(`Loaded custom array [${parsed.join(", ")}]`);
    }
  };

  return (
    <div className="flex h-full w-full flex-col gap-2">
      <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--panel)]/90 px-3 py-1.5 text-xs">
        <input
          type="text"
          value={customInput}
          onChange={(e) => applyListText(e.target.value)}
          aria-label="Custom comma-separated list numbers"
          className="w-36 rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 font-mono text-xs"
        />
        <button
          type="button"
          onClick={() => {
            if (items.length >= 7) return;
            const nextVal = (items[items.length - 1] || 0) + 10;
            const next = [...items, nextVal];
            setItems(next);
            setLastOp(`append(${nextVal})`);
          }}
          className="rounded bg-[#DBEAFE] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#1D4ED8]"
        >
          .append()
        </button>
        <button
          type="button"
          onClick={() => {
            if (items.length >= 7) return;
            const next = [items[0] ?? 5, 15, ...items.slice(1)];
            setItems(next);
            setLastOp("insert(1, 15)");
          }}
          className="rounded bg-[#EDE9FE] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#5B21B6]"
        >
          .insert(1,15)
        </button>
        <button
          type="button"
          onClick={() => {
            if (!items.length) return;
            const popped = items[items.length - 1];
            setItems(items.slice(0, -1));
            setLastOp(`pop() -> removed ${popped}`);
          }}
          className="rounded bg-[#FECACA] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#991B1B]"
        >
          .pop()
        </button>
        <button
          type="button"
          onClick={() => {
            setItems([...items].reverse());
            setLastOp("reverse()");
          }}
          className="rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 font-mono text-[11px]"
        >
          .reverse()
        </button>
        <button
          type="button"
          onClick={() => {
            setItems([...items].sort((a, b) => a - b));
            setLastOp("sort()");
          }}
          className="rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 font-mono text-[11px]"
        >
          .sort()
        </button>
      </div>

      <svg viewBox="0 0 820 360" className="w-full flex-1 select-none" role="img" aria-label="List containers diagram">
        <text
          x={410}
          y={42}
          textAnchor="middle"
          className="fill-[var(--text-secondary)] font-mono text-xs font-semibold"
        >
          {lastOp} — Mutable indexed array containers
        </text>

        {displayItems.map((val, idx) => {
          const bx = Math.max(40, (820 - displayItems.length * 102) / 2 + idx * 102);
          return (
            <ListContainer
              key={`${idx}-${val}`}
              x={bx}
              y={110}
              index={idx}
              value={String(val)}
              active={idx === activeIdx || idx === displayItems.length - 1}
              onClick={() =>
                onSelectNode?.({
                  id: `list-${idx}`,
                  label: `List Element nums[${idx}]`,
                  purpose: `Mutable slot at index ${idx}. Can be reassigned directly with nums[${idx}] = new_val.`,
                  value: String(val),
                  code: `nums[${idx}] -> ${val}`,
                  analogy: "Boxcar attached to a train; you can insert or unhook cars.",
                })
              }
            />
          );
        })}

        <TerminalOutput
          x={245}
          y={245}
          w={330}
          h={80}
          label="Current State"
          value={`nums = [${displayItems.join(", ")}]`}
          active
        />
      </svg>
    </div>
  );
}

export function TupleSetDictScenes({ kind, step, onSelectNode }: InteractiveSceneProps) {
  const [setOp, setSetOp] = useState<"union" | "inter" | "diff" | "sym">("inter");
  const [freqWord, setFreqWord] = useState("banana");
  const [tupleWarn, setTupleWarn] = useState(false);

  const bananaCounts = useMemo(() => {
    const clean = freqWord.slice(0, 12) || "banana";
    const upto = Math.min(clean.length, Math.max(1, step.index + 2));
    const map: Record<string, number> = {};
    for (let i = 0; i < upto; i++) {
      const ch = clean[i];
      map[ch] = (map[ch] || 0) + 1;
    }
    return {
      entries: Object.entries(map).map(([k, v]) => ({ key: `'${k}'`, value: String(v) })),
      activeKey: `'${clean[upto - 1]}'`,
      processed: clean.slice(0, upto),
      remaining: clean.slice(upto),
    };
  }, [freqWord, step.index]);

  if (kind === "tuple") {
    return (
      <div className="flex h-full w-full flex-col gap-2">
        <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--panel)]/90 px-3 py-1.5 text-xs">
          <span className="font-mono text-[var(--text-secondary)]">
            point = (10, 20, 30) — Immutable Tuple (Fixed Positions)
          </span>
          <button
            type="button"
            onClick={() => setTupleWarn((v) => !v)}
            className="rounded border border-[#DC2626] bg-[#FEF2F2] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#991B1B]"
          >
            {tupleWarn ? "Clear Error" : "Try point[0] = 99"}
          </button>
        </div>

        <svg viewBox="0 0 820 360" className="w-full flex-1 select-none" role="img" aria-label="Tuple immutability and unpacking diagram">
          <TupleContainer
            x={210}
            y={56}
            label="point (Locked / Immutable)"
            items={["10", "20", "30"]}
            active={!tupleWarn}
            onClick={() =>
              onSelectNode?.({
                id: "tuple-main",
                label: "Immutable Tuple",
                purpose: "Stores ordered values whose positions are locked permanently once created.",
                value: "(10, 20, 30)",
                code: "x, y, z = point",
                analogy: "Sealed ID card — safe to read, cannot be erased or rewritten.",
              })
            }
          />

          <AnimatedConnector id="u-x" d="M 270 148 L 200 220" active label="x = 10" labelX={208} labelY={185} />
          <AnimatedConnector id="u-y" d="M 400 148 L 400 220" active label="y = 20" labelX={400} labelY={185} />
          <AnimatedConnector id="u-z" d="M 530 148 L 600 220" active label="z = 30" labelX={592} labelY={185} />

          <TerminalOutput
            x={155}
            y={228}
            w={510}
            h={88}
            label={tupleWarn ? "TypeError Raised!" : "Unpacking Output"}
            value={
              tupleWarn
                ? "TypeError: 'tuple' object does not support item assignment"
                : "x = 10, y = 20, z = 30"
            }
            active
          />
        </svg>
      </div>
    );
  }

  if (kind === "set") {
    const a = ["1", "2", "3"];
    const b = ["3", "4", "5"];
    const setResult =
      setOp === "union"
        ? "{1, 2, 3, 4, 5}"
        : setOp === "inter"
        ? "{3}"
        : setOp === "diff"
        ? "{1, 2}"
        : "{1, 2, 4, 5}";
    return (
      <div className="flex h-full w-full flex-col gap-2">
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--panel)]/90 px-3 py-1.5 text-xs">
          <span className="font-mono font-semibold text-[var(--text-secondary)]">
            A={"{1,2,3}"}, B={"{3,4,5}"}
          </span>
          <div className="ml-auto flex flex-wrap gap-1">
            {(
              [
                ["union", "A | B (Union)"],
                ["inter", "A & B (Intersection)"],
                ["diff", "A - B (Difference)"],
                ["sym", "A ^ B (Symmetric)"],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setSetOp(k)}
                className={`rounded px-2 py-0.5 font-mono text-[11px] font-medium ${
                  setOp === k ? "bg-[#2563EB] text-white" : "border border-[var(--border)] bg-[var(--surface)]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <svg viewBox="0 0 820 360" className="w-full flex-1 select-none" role="img" aria-label="Set Venn diagram">
          <SetVennContainer
            x={140}
            y={20}
            labelA="Set A"
            labelB="Set B"
            onlyA={a.slice(0, 2)}
            both={["3"]}
            onlyB={b.slice(1)}
          />
          <TerminalOutput
            x={210}
            y={255}
            w={400}
            h={78}
            label={`Set Operation: ${setOp.toUpperCase()}`}
            value={`Result -> ${setResult}  (Duplicates auto-removed!)`}
            active
          />
        </svg>
      </div>
    );
  }

  // Dictionary frequency counter cabinet ("banana")
  return (
    <div className="flex h-full w-full flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--panel)]/90 px-3 py-1.5 text-xs">
        <label className="flex items-center gap-1.5 font-mono">
          <span>word =</span>
          <input
            type="text"
            maxLength={12}
            value={freqWord}
            onChange={(e) => setFreqWord(e.target.value || "banana")}
            className="w-28 rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 font-mono text-xs"
          />
        </label>
        <span className="font-mono text-[11px] text-[var(--text-secondary)]">
          Scanned: <strong className="text-[#16A34A]">{bananaCounts.processed}</strong>
          <span className="opacity-50">{bananaCounts.remaining}</span>
        </span>
      </div>

      <svg viewBox="0 0 820 360" className="w-full flex-1 select-none" role="img" aria-label="Dictionary key-value cabinet">
        <DictionaryCabinet
          x={180}
          y={45}
          label="freq = {}  (Character Frequency Cabinet)"
          entries={bananaCounts.entries}
          activeKey={bananaCounts.activeKey}
          onClick={() =>
            onSelectNode?.({
              id: "dict-cabinet",
              label: "Dictionary Key-Value Store",
              purpose: "Maps unique keys directly to values in O(1) average lookup time.",
              value: `${bananaCounts.entries.length} keys stored`,
              code: "counts[ch] = counts.get(ch, 0) + 1",
              analogy: "A labeled mailbox cabinet where each letter name opens its exact count.",
            })
          }
        />

        <TerminalOutput
          x={220}
          y={260}
          w={380}
          h={72}
          label="Dictionary State"
          value={`{${bananaCounts.entries.map((e) => `${e.key}: ${e.value}`).join(", ")}}`}
          active
        />
      </svg>
    </div>
  );
}
