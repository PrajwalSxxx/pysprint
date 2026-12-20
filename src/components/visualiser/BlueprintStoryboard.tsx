"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Play, Pause, RotateCcw, Sparkles } from "lucide-react";

export type StoryboardKey =
  | "lifecycle"
  | "variables"
  | "types"
  | "operators"
  | "conditions"
  | "for-loop"
  | "while-loop"
  | "nested-loop"
  | "numbers"
  | "string"
  | "list"
  | "tuple"
  | "set"
  | "dict"
  | "function"
  | "recursion"
  | "class"
  | "inheritance"
  | "polymorphism"
  | "encapsulation"
  | "abstraction"
  | "exception"
  | "file"
  | "search"
  | "sort";

interface StoryStep {
  stepTitle: string;
  explanation: string;
  takeaway: string;
  codeLine: number;
  activeNode: number;
  badge?: string;
}

interface StoryConfig {
  id: string;
  label: string;
  title: string;
  subtitle: string;
  code: string[];
  nodes: Array<{ id: number; x: number; y: number; w: number; h: number; label: string; sub: string; fill: string }>;
  edges: Array<{ from: number; to: number; label?: string; curve?: string }>;
  steps: StoryStep[];
}

function getStoryConfig(key: StoryboardKey): StoryConfig {
  // 1. Python Program Lifecycle (Signature Request-Lifecycle style!)
  if (key === "lifecycle") {
    return {
      id: "lifecycle",
      label: "PYTHON LIFECYCLE",
      title: "How Python runs one line of code",
      subtitle: "Click any box on the blueprint or press → to trace your program from source file to screen output.",
      code: [
        "name = 'Aarav'",
        "marks = 85 + 7",
        "print(name, marks)",
      ],
      nodes: [
        { id: 0, x: 42, y: 120, w: 128, h: 78, label: "Source (.py)", sub: "Human text", fill: "#DBEAFE" },
        { id: 1, x: 222, y: 120, w: 128, h: 78, label: "Parser & AST", sub: "Syntax check", fill: "#BAE6FD" },
        { id: 2, x: 402, y: 120, w: 128, h: 78, label: "Bytecode", sub: "Low-level ops", fill: "#C7D2FE" },
        { id: 3, x: 402, y: 245, w: 128, h: 78, label: "Python VM", sub: "Runs line by line", fill: "#A5F3FC" },
        { id: 4, x: 222, y: 245, w: 128, h: 78, label: "Memory Heap", sub: "name, marks=92", fill: "#FDE68A" },
        { id: 5, x: 42, y: 245, w: 128, h: 78, label: "Console", sub: "Aarav 92", fill: "#BBF7D0" },
      ],
      edges: [
        { from: 0, to: 1, label: "read text" },
        { from: 1, to: 2, label: "compile" },
        { from: 2, to: 3, label: "execute" },
        { from: 3, to: 4, label: "store vars" },
        { from: 4, to: 5, label: "print()" },
      ],
      steps: [
        {
          stepTitle: "You write readable Python",
          explanation: "Your code starts as plain English-like text saved in a .py file (or typed inside PySprint's editor).",
          takeaway: "Python skips boilerplate like main() — write your logic right away.",
          codeLine: 1,
          activeNode: 0,
          badge: "INPUT",
        },
        {
          stepTitle: "Parser checks grammar (SyntaxError?)",
          explanation: "Python checks colons, quotes, brackets, and indentation BEFORE running a single line. Any mistake stops here.",
          takeaway: "SyntaxErrors happen before execution; Runtime Errors happen later.",
          codeLine: 1,
          activeNode: 1,
          badge: "CHECK",
        },
        {
          stepTitle: "Compiled silently to Bytecode",
          explanation: "CPython converts your checked code into compact instructions called bytecode (.pyc) automatically behind the scenes.",
          takeaway: "Python is actually compiled to bytecode, then interpreted!",
          codeLine: 2,
          activeNode: 2,
          badge: "COMPILE",
        },
        {
          stepTitle: "Python Virtual Machine steps through",
          explanation: "The PVM executes one instruction at a time, computing 85 + 7 = 92 right when it reaches line 2.",
          takeaway: "Every step in PySprint's Visual Lab captures this exact VM state.",
          codeLine: 2,
          activeNode: 3,
          badge: "EXECUTE",
        },
        {
          stepTitle: "Objects live in Memory",
          explanation: "Variables aren't fixed C-boxes — they are sticky labels pointing to typed objects ('Aarav' str, 92 int) on the heap.",
          takeaway: "Dynamic typing lets a label move to a new type anytime.",
          codeLine: 2,
          activeNode: 4,
          badge: "MEMORY",
        },
        {
          stepTitle: "Output appears on screen",
          explanation: "print() looks up the objects behind name and marks, converts them to text, and writes 'Aarav 92' to your console.",
          takeaway: "Same pipeline powers real Python apps AND Pyodide in your browser!",
          codeLine: 3,
          activeNode: 5,
          badge: "DONE",
        },
      ],
    };
  }

  // 2. Branching & Conditions
  if (key === "conditions") {
    return {
      id: "conditions",
      label: "CONTROL FLOW",
      title: "How if / elif / else picks one path",
      subtitle: "Only the FIRST True branch runs — the rest are skipped completely.",
      code: [
        "marks = 82",
        "if marks >= 90:",
        "    grade = 'A+'",
        "elif marks >= 75:",
        "    grade = 'A'",
        "print(grade)",
      ],
      nodes: [
        { id: 0, x: 222, y: 40, w: 136, h: 66, label: "marks = 82", sub: "Input value", fill: "#DBEAFE" },
        { id: 1, x: 222, y: 140, w: 136, h: 72, label: "marks >= 90?", sub: "FALSE (82 < 90)", fill: "#FECACA" },
        { id: 2, x: 42, y: 140, w: 126, h: 66, label: "grade = 'A+'", sub: "Skipped!", fill: "#E2E8F0" },
        { id: 3, x: 222, y: 248, w: 136, h: 72, label: "marks >= 75?", sub: "TRUE (82 ≥ 75)", fill: "#BBF7D0" },
        { id: 4, x: 412, y: 248, w: 126, h: 68, label: "grade = 'A'", sub: "Branch taken!", fill: "#A5F3FC" },
      ],
      edges: [
        { from: 0, to: 1, label: "enter" },
        { from: 1, to: 2, label: "True" },
        { from: 1, to: 3, label: "False" },
        { from: 3, to: 4, label: "True" },
      ],
      steps: [
        { stepTitle: "Store marks = 82", explanation: "Before any check, Python holds 82 in memory.", takeaway: "Always trace with one concrete example value.", codeLine: 1, activeNode: 0, badge: "START" },
        { stepTitle: "Test first condition: 82 >= 90?", explanation: "This is False, so Python refuses to enter the 'A+' branch.", takeaway: "Indented lines only run when their header is True.", codeLine: 2, activeNode: 1, badge: "FALSE" },
        { stepTitle: "Move straight to elif: 82 >= 75?", explanation: "Because the first if failed, Python checks the next elif.", takeaway: "Order conditions from strictest/highest to lowest.", codeLine: 4, activeNode: 3, badge: "TRUE" },
        { stepTitle: "Assign grade = 'A' and exit!", explanation: "Python assigns 'A' and skips every remaining elif/else branch.", takeaway: "At most ONE branch ever runs in an if/elif/else chain.", codeLine: 5, activeNode: 4, badge: "MATCH" },
      ],
    };
  }

  // 3. Loops & Accumulators
  if (key === "for-loop" || key === "while-loop" || key === "nested-loop" || key === "numbers") {
    return {
      id: "loops",
      label: "LOOP ENGINE",
      title: "Watch a loop update state each turn",
      subtitle: "Three moving parts: counter (i), condition gate, and accumulator (fact).",
      code: [
        "n = 4",
        "fact = 1",
        "for i in range(1, n + 1):",
        "    fact *= i",
        "print(fact)",
      ],
      nodes: [
        { id: 0, x: 42, y: 120, w: 124, h: 74, label: "Initialize", sub: "fact = 1", fill: "#DBEAFE" },
        { id: 1, x: 222, y: 120, w: 136, h: 74, label: "range(1, 5)", sub: "i = 1 → 2 → 3 → 4", fill: "#BAE6FD" },
        { id: 2, x: 414, y: 120, w: 128, h: 74, label: "fact *= i", sub: "Multiply & keep", fill: "#FDE68A" },
        { id: 3, x: 222, y: 245, w: 136, h: 72, label: "Done! print()", sub: "fact = 24", fill: "#BBF7D0" },
      ],
      edges: [
        { from: 0, to: 1, label: "start" },
        { from: 1, to: 2, label: "next i" },
        { from: 2, to: 1, label: "repeat" },
        { from: 1, to: 3, label: "empty" },
      ],
      steps: [
        { stepTitle: "Set accumulator BEFORE loop", explanation: "fact starts at 1 (never 0 for multiplication!).", takeaway: "Putting fact = 1 inside the loop would reset it every turn.", codeLine: 2, activeNode: 0, badge: "INIT" },
        { stepTitle: "range(1, 5) hands out next i", explanation: "Remember: stop value 5 is excluded, so i visits 1, 2, 3, 4.", takeaway: "Use range(1, n + 1) to include n.", codeLine: 3, activeNode: 1, badge: "ITERATE" },
        { stepTitle: "Body runs: fact *= i", explanation: "1×1=1 → 1×2=2 → 2×3=6 → 6×4=24. Then control jumps right back to range().", takeaway: "Each iteration builds directly on the previous fact.", codeLine: 4, activeNode: 2, badge: "UPDATE" },
        { stepTitle: "range exhausted → exit loop", explanation: "No more items remain, so Python drops down and prints 24.", takeaway: "Final state: i=4, fact=24.", codeLine: 5, activeNode: 3, badge: "OUTPUT" },
      ],
    };
  }

  // 4. Recursion Call Stack
  if (key === "recursion" || key === "function") {
    return {
      id: "recursion",
      label: "CALL STACK",
      title: "How function frames stack & unwind",
      subtitle: "Each call pauses on the stack until the smaller sub-problem returns.",
      code: [
        "def fact(n):",
        "    if n <= 1: return 1",
        "    return n * fact(n - 1)",
        "print(fact(3))",
      ],
      nodes: [
        { id: 0, x: 42, y: 245, w: 140, h: 68, label: "fact(3)", sub: "waits for fact(2)", fill: "#DBEAFE" },
        { id: 1, x: 162, y: 158, w: 140, h: 68, label: "fact(2)", sub: "waits for fact(1)", fill: "#BAE6FD" },
        { id: 2, x: 282, y: 72, w: 140, h: 68, label: "fact(1) → 1", sub: "BASE CASE!", fill: "#FDE68A" },
        { id: 3, x: 414, y: 245, w: 132, h: 68, label: "Return: 6", sub: "3 × (2 × 1)", fill: "#BBF7D0" },
      ],
      edges: [
        { from: 0, to: 1, label: "push" },
        { from: 1, to: 2, label: "push" },
        { from: 2, to: 3, label: "unwind" },
      ],
      steps: [
        { stepTitle: "Call fact(3) pushed", explanation: "Python opens a frame with n=3, sees it needs fact(2), and pauses.", takeaway: "Each call owns its own separate local n.", codeLine: 3, activeNode: 0, badge: "PUSH" },
        { stepTitle: "Call fact(2) stacked on top", explanation: "Still not at base case! Pushes fact(2), which immediately calls fact(1).", takeaway: "Stack grows upward (LIFO: Last In, First Out).", codeLine: 3, activeNode: 1, badge: "PUSH" },
        { stepTitle: "Base case hit: fact(1) == 1", explanation: "No more recursive calls! The stop sign triggers and returns 1 downward.", takeaway: "Without a base case, Python raises RecursionError.", codeLine: 2, activeNode: 2, badge: "BASE" },
        { stepTitle: "Frames pop & multiply back", explanation: "fact(2) computes 2×1=2 → fact(3) computes 3×2=6 → prints 6!", takeaway: "Watch this live for any n in the Visual Lab below.", codeLine: 4, activeNode: 3, badge: "RETURN" },
      ],
    };
  }

  // 5. OOP Blueprint -> Objects
  if (key === "class" || key === "inheritance" || key === "polymorphism" || key === "encapsulation" || key === "abstraction") {
    return {
      id: "oop",
      label: "OOP BLUEPRINT",
      title: "One class blueprint stamps independent objects",
      subtitle: "Shared class variables live on the class; self attributes belong to each object.",
      code: [
        "class Student:",
        "    school = 'PySprint'",
        "    def __init__(self, name):",
        "        self.name = name",
        "s1 = Student('Aarav')",
        "s2 = Student('Diya')",
      ],
      nodes: [
        { id: 0, x: 205, y: 40, w: 170, h: 80, label: "class Student", sub: "school = 'PySprint'", fill: "#C7D2FE" },
        { id: 1, x: 60, y: 208, w: 165, h: 84, label: "Object s1", sub: "self.name = 'Aarav'", fill: "#DBEAFE" },
        { id: 2, x: 355, y: 208, w: 165, h: 84, label: "Object s2", sub: "self.name = 'Diya'", fill: "#BAE6FD" },
      ],
      edges: [
        { from: 0, to: 1, label: "new()" },
        { from: 0, to: 2, label: "new()" },
      ],
      steps: [
        { stepTitle: "Define blueprint once", explanation: "class Student holds shared data (school) and methods, using minimal memory.", takeaway: "A class is a blueprint, not a student itself.", codeLine: 1, activeNode: 0, badge: "CLASS" },
        { stepTitle: "Create s1 with __init__", explanation: "Python allocates a new box and points `self` to s1 while setting self.name = 'Aarav'.", takeaway: "self always points to whichever object is being used.", codeLine: 5, activeNode: 1, badge: "INSTANCE 1" },
        { stepTitle: "Create s2 independently", explanation: "s2 gets its own separate box. Changing s2.name will NEVER touch s1.name!", takeaway: "Both share Student.school without duplicating it.", codeLine: 6, activeNode: 2, badge: "INSTANCE 2" },
      ],
    };
  }

  // 6. Exceptions Try / Except / Finally
  if (key === "exception" || key === "file") {
    return {
      id: "exception",
      label: "SAFETY TRACK",
      title: "How try / except / finally routes errors",
      subtitle: "Risky code runs on the main track — errors switch safely to except, cleanup always runs.",
      code: [
        "try:",
        "    res = 100 // int('0')",
        "except ZeroDivisionError:",
        "    res = 'Error!'",
        "finally:",
        "    print('Cleanup done')",
      ],
      nodes: [
        { id: 0, x: 42, y: 120, w: 126, h: 74, label: "try block", sub: "100 // 0", fill: "#DBEAFE" },
        { id: 1, x: 224, y: 48, w: 132, h: 68, label: "except", sub: "Handles error!", fill: "#FECACA" },
        { id: 2, x: 224, y: 196, w: 132, h: 68, label: "else", sub: "Only if no err", fill: "#BBF7D0" },
        { id: 3, x: 414, y: 120, w: 128, h: 74, label: "finally", sub: "ALWAYS runs!", fill: "#FDE68A" },
      ],
      edges: [
        { from: 0, to: 1, label: "error!" },
        { from: 0, to: 2, label: "ok" },
        { from: 1, to: 3, label: "cleanup" },
        { from: 2, to: 3, label: "cleanup" },
      ],
      steps: [
        { stepTitle: "Enter risky try block", explanation: "Python attempts 100 // 0 inside the safety net.", takeaway: "Keep try blocks small and focused.", codeLine: 2, activeNode: 0, badge: "TRY" },
        { stepTitle: "Switch diverts to except!", explanation: "ZeroDivisionError matches our handler, preventing a program crash.", takeaway: "Always catch specific exception classes first.", codeLine: 3, activeNode: 1, badge: "CAUGHT" },
        { stepTitle: "finally runs guaranteed cleanup", explanation: "Whether an error happened or everything succeeded, finally ALWAYS runs.", takeaway: "Use `with open(...)` for automatic file cleanup.", codeLine: 6, activeNode: 3, badge: "FINALLY" },
      ],
    };
  }

  // 7. Search & Sort
  if (key === "search" || key === "sort") {
    return {
      id: "algo",
      label: "ALGORITHM STAGE",
      title: "Cut the search space in half every step",
      subtitle: "Sorted arrays let Binary Search discard 50% of candidates per check — O(log n).",
      code: [
        "arr = [5, 12, 18, 25, 33, 47, 59]",
        "lo, hi = 0, 6",
        "mid = (lo + hi) // 2  # idx 3",
        "if arr[mid] < 33: lo = mid + 1",
        "mid = (4 + 6) // 2    # FOUND!",
      ],
      nodes: [
        { id: 0, x: 42, y: 120, w: 128, h: 74, label: "Window [0..6]", sub: "mid=3 → val 25", fill: "#DBEAFE" },
        { id: 1, x: 222, y: 120, w: 132, h: 74, label: "25 < 33", sub: "Drop left half!", fill: "#FDE68A" },
        { id: 2, x: 406, y: 120, w: 136, h: 74, label: "Window [4..6]", sub: "mid=5 → 47, hi=4", fill: "#BAE6FD" },
        { id: 3, x: 222, y: 242, w: 132, h: 70, label: "Found @ idx 4", sub: "33 == 33!", fill: "#BBF7D0" },
      ],
      edges: [
        { from: 0, to: 1, label: "compare" },
        { from: 1, to: 2, label: "lo = 4" },
        { from: 2, to: 3, label: "match" },
      ],
      steps: [
        { stepTitle: "Start full window [0..6]", explanation: "Check middle index 3 → value is 25.", takeaway: "Binary search ONLY works on sorted data.", codeLine: 3, activeNode: 0, badge: "CHECK" },
        { stepTitle: "Eliminate left half instantly", explanation: "Since 25 < 33, indices 0..3 can NEVER contain 33. Jump lo to 4!", takeaway: "Eliminating half each step gives O(log n) speed.", codeLine: 4, activeNode: 1, badge: "HALVE" },
        { stepTitle: "Narrow window to [4..6]", explanation: "Check mid=5 (47 > 33) → move hi=4. Only one slot left!", takeaway: "Never write lo = mid (can cause an infinite loop).", codeLine: 5, activeNode: 2, badge: "NARROW" },
        { stepTitle: "Target 33 found in 3 checks!", explanation: "On 1,000,000 items, binary search finishes in at most 20 checks.", takeaway: "Switch to Visual Lab below to animate custom arrays!", codeLine: 5, activeNode: 3, badge: "O(log n)" },
      ],
    };
  }

  // 8. Variables, Collections, Strings, Dicts default
  return {
    id: "data",
    label: "MEMORY MAP",
    title: "Labels, references & data structures",
    subtitle: "Think of variables as sticky name-tags attached to boxes in memory.",
    code: [
      "a = [10, 20]",
      "b = a.copy()",
      "a.append(30)",
      "print(a, b)",
    ],
    nodes: [
      { id: 0, x: 48, y: 80, w: 120, h: 68, label: "Label a", sub: "points →", fill: "#DBEAFE" },
      { id: 1, x: 236, y: 74, w: 150, h: 78, label: "[10, 20, 30]", sub: "Memory box #1", fill: "#A5F3FC" },
      { id: 2, x: 48, y: 215, w: 120, h: 68, label: "Label b", sub: "safe copy →", fill: "#C7D2FE" },
      { id: 3, x: 236, y: 210, w: 150, h: 78, label: "[10, 20]", sub: "Memory box #2", fill: "#BBF7D0" },
    ],
    edges: [
      { from: 0, to: 1, label: "ref" },
      { from: 2, to: 3, label: "copy()" },
    ],
    steps: [
      { stepTitle: "Create list object #1", explanation: "a points to a mutable box holding [10, 20].", takeaway: "Lists can grow and change in place.", codeLine: 1, activeNode: 0, badge: "CREATE" },
      { stepTitle: "Make an independent copy", explanation: "b = a.copy() builds a second box so future edits stay isolated.", takeaway: "Plain `b = a` shares the SAME box!", codeLine: 2, activeNode: 2, badge: "COPY" },
      { stepTitle: "Mutate box #1 only", explanation: "a.append(30) updates box #1 to [10, 20, 30] while b safely stays [10, 20].", takeaway: "Always copy before mutating shared lists.", codeLine: 3, activeNode: 1, badge: "SAFE" },
    ],
  };
}

export function BlueprintStoryboard({
  diagramKey = "lifecycle",
  compact = false,
}: {
  diagramKey?: StoryboardKey;
  compact?: boolean;
}) {
  const story = getStoryConfig(diagramKey);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setStep(0);
    setPlaying(false);
  }, [diagramKey]);

  useEffect(() => {
    if (!playing) return;
    if (step >= story.steps.length - 1) {
      setPlaying(false);
      return;
    }
    const t = setTimeout(() => setStep((s) => Math.min(story.steps.length - 1, s + 1)), 1900);
    return () => clearTimeout(t);
  }, [playing, step, story.steps.length]);

  const activeStep = story.steps[step] || story.steps[0];

  const getCenter = (id: number) => {
    const n = story.nodes.find((nd) => nd.id === id) || story.nodes[0];
    return { x: n.x + n.w / 2, y: n.y + n.h / 2 };
  };

  return (
    <div
      className="space-y-3"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") {
          setPlaying(false);
          setStep((s) => Math.min(story.steps.length - 1, s + 1));
        } else if (e.key === "ArrowLeft") {
          setPlaying(false);
          setStep((s) => Math.max(0, s - 1));
        } else if (e.key === " ") {
          e.preventDefault();
          setPlaying((p) => !p);
        }
      }}
    >
      <div className={`grid gap-4 ${compact ? "grid-cols-1 lg:grid-cols-12" : "grid-cols-1 lg:grid-cols-12"}`}>
        {/* Left Narrative Rail (exact Designed-to-Scale feel) */}
        <div className="lg:col-span-5 surface-tactile flex flex-col justify-between p-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[var(--border-strong)] bg-[var(--soft-bg)] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--primary)]">
                <Sparkles className="h-3 w-3" /> {story.label}
              </span>
              <span className="font-code text-[11px] font-bold text-[var(--text-secondary)]">
                STEP {step + 1} / {story.steps.length}
              </span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={`${diagramKey}-${step}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="mt-4"
              >
                <div className="flex items-center gap-2">
                  {activeStep.badge && (
                    <span className="rounded-md border border-[var(--border-strong)] bg-[var(--amber-pastel)] px-1.5 py-0.5 text-[10px] font-bold text-[#0F2447] dark:text-[#F0F6FF]">
                      {activeStep.badge}
                    </span>
                  )}
                  <h3 className="font-editorial text-xl font-semibold leading-snug text-[var(--text)]">
                    {activeStep.stepTitle}
                  </h3>
                </div>

                <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {activeStep.explanation}
                </p>

                <div className="mt-3.5 rounded-xl border-2 border-[var(--border)] bg-[var(--soft-bg)]/60 px-3 py-2 text-xs text-[var(--text)]">
                  <strong className="text-[var(--primary)]">Key idea:</strong> {activeStep.takeaway}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Synchronized mini code */}
          <div className="font-code mt-4 overflow-hidden rounded-xl border-2 border-[var(--border-strong)] bg-[var(--code-bg)] p-3 text-[12px] leading-6 text-[#CBD5E1]">
            {story.code.map((ln, idx) => {
              const isAct = activeStep.codeLine === idx + 1;
              return (
                <div
                  key={idx}
                  className={`flex rounded px-1.5 transition-colors ${
                    isAct ? "bg-[#2563EB]/45 text-white font-semibold" : ""
                  }`}
                >
                  <span className="w-5 shrink-0 select-none text-blue-300/60">{idx + 1}</span>
                  <span className="whitespace-pre">{ln}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Interactive Blueprint Stage */}
        <div className="lg:col-span-7 surface-stage relative flex flex-col justify-between overflow-hidden p-3 sm:p-4">
          <div className="flex items-center justify-between px-2 pb-1">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
              Click any node to jump straight to that step
            </span>
            <span className="font-code hidden text-[10px] text-[var(--text-secondary)] sm:inline">
              Keys: ← → Step · Space Play
            </span>
          </div>

          <svg
            viewBox="0 0 580 355"
            className="h-auto w-full select-none"
            role="img"
            aria-label={story.title}
          >
            <defs>
              <marker
                id={`arrow-${story.id}`}
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6.5"
                markerHeight="6.5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--border-strong)" />
              </marker>
            </defs>

            {/* Connectors */}
            {story.edges.map((edge, idx) => {
              const a = getCenter(edge.from);
              const b = getCenter(edge.to);
              const isHot = edge.from === activeStep.activeNode || edge.to === activeStep.activeNode;
              const mx = (a.x + b.x) / 2;
              const my = (a.y + b.y) / 2 - (edge.from === 2 && edge.to === 1 ? 42 : 0);
              const pathD =
                edge.from === 2 && edge.to === 1
                  ? `M ${a.x} ${a.y - 34} Q ${mx} ${my - 40} ${b.x} ${b.y - 34}`
                  : `M ${a.x} ${a.y} L ${b.x} ${b.y}`;

              return (
                <g key={idx}>
                  <path
                    d={pathD}
                    fill="none"
                    stroke={isHot ? "var(--primary)" : "var(--border)"}
                    strokeWidth={isHot ? 3 : 2.2}
                    strokeLinecap="round"
                    markerEnd={`url(#arrow-${story.id})`}
                    className={isHot ? "svg-flow" : ""}
                  />
                  {edge.label && (
                    <g transform={`translate(${mx}, ${edge.from === 2 && edge.to === 1 ? my - 50 : my - 10})`}>
                      <rect
                        x={-28}
                        y={-10}
                        width={56}
                        height={18}
                        rx={6}
                        fill="var(--card)"
                        stroke={isHot ? "var(--primary)" : "var(--border)"}
                        strokeWidth="1.4"
                      />
                      <text
                        textAnchor="middle"
                        y="2.5"
                        fontSize="9.5"
                        fontWeight="700"
                        fill={isHot ? "var(--primary)" : "var(--text-secondary)"}
                      >
                        {edge.label}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}

            {/* Tactile Blueprint Nodes */}
            {story.nodes.map((node) => {
              const isActive = node.id === activeStep.activeNode;
              const targetStepIdx = story.steps.findIndex((s) => s.activeNode === node.id);

              return (
                <g
                  key={node.id}
                  onClick={() => {
                    if (targetStepIdx >= 0) {
                      setPlaying(false);
                      setStep(targetStepIdx);
                    }
                  }}
                  style={{ cursor: targetStepIdx >= 0 ? "pointer" : "default" }}
                  className={isActive ? "svg-float" : ""}
                >
                  {/* Hard tactile offset shadow */}
                  <rect
                    x={node.x + 4}
                    y={node.y + 4}
                    width={node.w}
                    height={node.h}
                    rx={14}
                    fill={isActive ? "#2563EB" : "var(--border-strong)"}
                    opacity={isActive ? 0.35 : 0.16}
                  />

                  {/* Pulse ring on active node */}
                  {isActive && (
                    <rect
                      x={node.x - 4}
                      y={node.y - 4}
                      width={node.w + 8}
                      height={node.h + 8}
                      rx={17}
                      fill="none"
                      stroke="var(--primary)"
                      strokeWidth="2.5"
                      className="svg-pulse-ring"
                    />
                  )}

                  {/* Main card */}
                  <rect
                    x={node.x}
                    y={node.y}
                    width={node.w}
                    height={node.h}
                    rx={14}
                    fill={node.fill}
                    stroke={isActive ? "var(--primary)" : "var(--border-strong)"}
                    strokeWidth={isActive ? 3 : 2}
                  />

                  {/* Top subtle highlight tab */}
                  <text
                    x={node.x + node.w / 2}
                    y={node.y + node.h / 2 - 4}
                    textAnchor="middle"
                    fontSize="13"
                    fontWeight="700"
                    fill="#0F2447"
                  >
                    {node.label}
                  </text>
                  <text
                    x={node.x + node.w / 2}
                    y={node.y + node.h / 2 + 16}
                    textAnchor="middle"
                    fontSize="10.5"
                    fontWeight="500"
                    fill="#334155"
                  >
                    {node.sub}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Floating Tactile Bottom Step Controller */}
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-[var(--border-strong)] bg-[var(--card)] px-3 py-2 shadow-[2px_2px_0px_var(--border-strong)]">
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => { setPlaying(false); setStep(0); }}
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text)] cursor-pointer"
                title="Restart"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                disabled={step === 0}
                onClick={() => { setPlaying(false); setStep((s) => Math.max(0, s - 1)); }}
                className="flex h-8 items-center gap-1 rounded-xl border-2 border-[var(--border)] px-2.5 text-xs font-semibold hover:border-[var(--border-strong)] disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5" /> Prev
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              {story.steps.map((_, i) => (
                <button
                  key={i}
                  onClick={() => { setPlaying(false); setStep(i); }}
                  className={`flex h-7 w-7 items-center justify-center rounded-lg border text-xs font-bold transition-all cursor-pointer ${
                    i === step
                      ? "border-[var(--border-strong)] bg-[var(--primary)] text-white scale-105 shadow-[1.5px_1.5px_0px_var(--border-strong)] dark:text-[#081326]"
                      : i < step
                      ? "border-[var(--primary)] bg-[var(--soft-bg)] text-[var(--primary)]"
                      : "border-[var(--border)] bg-[var(--bg)] text-[var(--text-secondary)]"
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => {
                  if (step >= story.steps.length - 1) setStep(0);
                  setPlaying((p) => !p);
                }}
                className="flex h-8 items-center gap-1 rounded-xl border-2 border-[var(--border-strong)] bg-[var(--soft-bg)] px-2.5 text-xs font-bold text-[var(--primary)] hover:bg-[var(--soft)] cursor-pointer"
              >
                {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {playing ? "Pause" : "Auto"}
              </button>
              <button
                disabled={step >= story.steps.length - 1}
                onClick={() => { setPlaying(false); setStep((s) => Math.min(story.steps.length - 1, s + 1)); }}
                className="flex h-8 items-center gap-1 rounded-xl border-2 border-[var(--border-strong)] bg-[var(--primary)] px-3 text-xs font-bold text-white shadow-[1.5px_1.5px_0px_var(--border-strong)] disabled:opacity-40 cursor-pointer dark:text-[#081326]"
              >
                Next <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
