import { ALL_LESSONS } from "./curriculum";
import type { LessonItem } from "./curriculum/types";

export type VisualSceneKind =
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
  | "modules"
  | "file"
  | "search"
  | "sort";

export type HudAccent = "blue" | "cyan" | "emerald" | "amber" | "violet" | "rose";

export interface HudMetric {
  label: string;
  value: string;
  accent: HudAccent;
}

export interface VariableSnapshot {
  name: string;
  value: string;
  type: string;
  diff?: "add" | "mod" | "del" | "same";
}

export interface StepPrediction {
  question: string;
  options: string[];
  correctIndex: number;
  hint: string;
  explanation: string;
}

export interface VisualStep {
  index: number;
  shortLabel: string;
  conceptBadge: string;
  title: string;
  explanation: string;
  knExplanation: string;
  activeLine: number;
  codeSnippet: string;
  keyIdea: string;
  commonMistake?: string;
  hudMetrics: HudMetric[];
  variables: VariableSnapshot[];
  output: string;
  focusNodes: string[];
  dataToken?: { from: string; to: string; value: string; color?: string };
  prediction?: StepPrediction;
  sceneState?: Record<string, unknown>;
}

export interface VisualLessonConfig {
  slug: string;
  topicAlias: string;
  day: 1 | 2 | 3 | 4 | 5;
  order: number;
  title: string;
  topic: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  estimatedMinutes: number;
  objective: string;
  analogy: string;
  sceneKind: VisualSceneKind;
  exampleCode: string;
  steps: VisualStep[];
  objectivesChecklist: string[];
  quickRevision: string[];
  lesson: LessonItem;
}

/** Friendly URL aliases mapping `/learn/[topic]/[step]` to exact curriculum slugs. */
export const TOPIC_ALIAS_TO_SLUG: Record<string, string> = {
  intro: "d1-intro-python-execution",
  "intro-python": "d1-intro-python-execution",
  variables: "d1-variables-data-types",
  "input-output": "d1-input-output",
  "type-conversion": "d1-type-conversion",
  operators: "d1-arithmetic-operators",
  logic: "d1-comparison-logical-operators",
  conditions: "d1-conditional-statements",
  "for-loops": "d1-for-loops-range",
  "for-loop": "d1-for-loops-range",
  "while-loops": "d1-while-loops",
  "while-loop": "d1-while-loops",
  "break-continue": "d1-break-continue-pass",
  "nested-loops": "d1-nested-loops-patterns",
  numbers: "d1-number-problem-solving",
  strings: "d2-strings",
  "string-slicing": "d2-string-indexing-slicing",
  "string-methods": "d2-string-methods",
  lists: "d2-lists",
  "list-comprehensions": "d2-list-methods-comprehensions",
  tuples: "d2-tuples",
  sets: "d2-sets",
  dictionaries: "d2-dictionaries",
  functions: "d2-functions-return",
  scope: "d2-arguments-scope",
  lambda: "d2-lambda-map-filter",
  recursion: "d2-recursion",
  oop: "d3-intro-oop",
  "classes-and-objects": "d3-classes-objects",
  "classes-objects": "d3-classes-objects",
  self: "d3-attributes-methods-self",
  constructors: "d3-constructors-init",
  "class-variables": "d3-class-instance-variables",
  methods: "d3-instance-class-static-methods",
  inheritance: "d3-single-multilevel-inheritance",
  "multiple-inheritance": "d3-multiple-hierarchical-hybrid",
  mro: "d3-super-mro",
  polymorphism: "d3-polymorphism-overloading",
  encapsulation: "d3-encapsulation-properties",
  abstraction: "d3-abstraction-abc",
  exceptions: "d4-errors-exceptions",
  "try-except": "d4-try-except",
  "multiple-exceptions": "d4-multiple-exceptions",
  "else-finally": "d4-else-finally",
  "custom-exceptions": "d4-raise-custom-exceptions",
  modules: "d4-builtin-modules",
  "custom-modules": "d4-custom-modules",
  "file-handling": "d4-file-handling",
  json: "d4-json-storage",
  searching: "d4-searching-algorithms",
  sorting: "d4-sorting-algorithms",
  complexity: "d4-complexity-patterns",
  "revision-basics": "d5-fundamentals-revision",
  "revision-loops": "d5-loops-patterns-revision",
  "revision-strings": "d5-strings-revision",
  "revision-ds": "d5-data-structures-revision",
  "revision-recursion": "d5-functions-recursion-revision",
  "revision-oop": "d5-oop-revision",
  "revision-exceptions": "d5-exceptions-revision",
  "revision-files": "d5-modules-files-revision",
  "problem-solving": "d5-breaking-down-problems",
  debugging: "d5-debugging-edge-cases",
  optimisation: "d5-code-optimisation",
  interview: "d5-interview-assessment-prep",
};

const SLUG_TO_ALIAS: Record<string, string> = Object.entries(TOPIC_ALIAS_TO_SLUG).reduce(
  (acc, [alias, slug]) => {
    if (!acc[slug] || alias.length > acc[slug].length) {
      acc[slug] = alias;
    }
    return acc;
  },
  {} as Record<string, string>
);

// Override canonical primary aliases for flagship URLs
SLUG_TO_ALIAS["d1-variables-data-types"] = "variables";
SLUG_TO_ALIAS["d1-for-loops-range"] = "for-loops";
SLUG_TO_ALIAS["d1-while-loops"] = "while-loops";
SLUG_TO_ALIAS["d1-nested-loops-patterns"] = "nested-loops";
SLUG_TO_ALIAS["d1-conditional-statements"] = "conditions";
SLUG_TO_ALIAS["d2-strings"] = "strings";
SLUG_TO_ALIAS["d2-lists"] = "lists";
SLUG_TO_ALIAS["d2-dictionaries"] = "dictionaries";
SLUG_TO_ALIAS["d2-functions-return"] = "functions";
SLUG_TO_ALIAS["d2-recursion"] = "recursion";
SLUG_TO_ALIAS["d3-classes-objects"] = "classes-and-objects";
SLUG_TO_ALIAS["d3-single-multilevel-inheritance"] = "inheritance";
SLUG_TO_ALIAS["d4-try-except"] = "try-except";
SLUG_TO_ALIAS["d4-builtin-modules"] = "modules";
SLUG_TO_ALIAS["d4-file-handling"] = "file-handling";
SLUG_TO_ALIAS["d4-searching-algorithms"] = "searching";
SLUG_TO_ALIAS["d4-sorting-algorithms"] = "sorting";

export function getTopicAlias(slug: string): string {
  return SLUG_TO_ALIAS[slug] || slug;
}

export function resolveLessonByTopicOrSlug(topicOrSlug: string): LessonItem | null {
  const normalized = topicOrSlug.trim().toLowerCase();
  const mappedSlug = TOPIC_ALIAS_TO_SLUG[normalized] || normalized;
  return (
    ALL_LESSONS.find((l) => l.slug === mappedSlug) ||
    ALL_LESSONS.find((l) => l.slug === normalized) ||
    null
  );
}

export function resolveSceneKind(lesson: LessonItem): VisualSceneKind {
  if (lesson.slug === "d4-builtin-modules" || lesson.slug === "d4-custom-modules") {
    return "modules";
  }
  return lesson.visualType as VisualSceneKind;
}

export function getDifficultyForDay(day: number): "Beginner" | "Intermediate" | "Advanced" {
  if (day <= 2) return "Beginner";
  if (day <= 4) return "Intermediate";
  return "Advanced";
}

function toKnEnglish(title: string, badge: string): string {
  const map: Record<string, string> = {
    MEMORY: `Illi variable ondu box thara — value memory alli store aagutte mathu label adakke point maadutte (${title}).`,
    CONDITION: `Condition true aadre mathra e block run aagutte, illandre skip aagutte.`,
    ITERATION: `Prathi step alli loop next number thagondu body run maadutte, mugidmele stop aagutte.`,
    CALL_STACK: `Function call aadaaga stack mele frame hosa box thara barutte; return aadaaga pop aagutte.`,
    OBJECT: `Class blueprint inda real object memory alli create aagutte — self andre e object thane.`,
    EXCEPTION: `Error bandre program crash aagalla, straight except block ge jump aagutte.`,
    OUTPUT: `Output terminal alli final result print aagi kanisutte.`,
    ALGORITHM: `Data elements compare maadi step by step correct position ge tharta idivi.`,
  };
  return (
    map[badge] ||
    `Simple aagi helbeku andre: Python ee step (${title}) na line-by-line check maadi state update maadutte.`
  );
}

export const DEFAULT_GREETING = "Hello, Python!";

export function buildIntroSteps(greeting = DEFAULT_GREETING): VisualStep[] {
  const code = `print(${JSON.stringify(greeting)})`;
  const steps = [
    {
      shortLabel: "Source code",
      conceptBadge: "CONCEPT",
      title: "It starts with a file",
      explanation: "A Python program is a set of instructions. We’ve saved our first instruction in a file called main.py.",
      knExplanation: "Python program andre instructions list. Namma modala instruction main.py file alli ide.",
      keyIdea: "The .py extension tells you the file contains Python code. You can open it in any text editor.",
      node: "source",
    },
    {
      shortLabel: "Interpreter",
      conceptBadge: "CONCEPT",
      title: "Meet the interpreter",
      explanation: "When you run main.py, the Python interpreter reads your code, checks the syntax and prepares instructions it can execute.",
      knExplanation: "main.py run maadidaga interpreter code odi syntax check maadutte. Aamele instructions execute maadutte.",
      keyIdea: "In a simple script, Python runs one statement at a time, starting at the top.",
      node: "interpreter",
    },
    {
      shortLabel: "Run print()",
      conceptBadge: "PREDICT",
      title: "What will appear?",
      explanation: "Python calls print() with the text inside the quotes. Predict what you’ll see in the terminal.",
      knExplanation: "Quotes olagina text na print() ge kodtivi. Terminal alli enu barutte anta guess maadi.",
      keyIdea: "Text enclosed in quotes is called a string.",
      prediction: {
        question: "Choose the output",
        options: [JSON.stringify(greeting), greeting, greeting === "None" ? "0" : "None", greeting === "SyntaxError" ? "Error" : "SyntaxError"],
        correctIndex: 1,
        hint: "The quotes mark the start and end of the text.",
        explanation: "print() displays the text without its surrounding quotes.",
      },
      node: "interpreter",
    },
    {
      shortLabel: "Output",
      conceptBadge: "OUTPUT",
      title: "Read the result",
      explanation: "The terminal now shows your message. Python has finished the only instruction in the file.",
      knExplanation: "Terminal alli nimma message ide. File alli iro instruction complete aagide.",
      keyIdea: "By default, print() ends with a new line, so the next message starts underneath.",
      node: "output",
    },
    {
      shortLabel: "Try it",
      conceptBadge: "EXPERIMENT",
      title: "Change the greeting",
      explanation: "Edit the message below and watch the terminal update. Try a greeting in your own language.",
      knExplanation: "Kelagina message change maadi. Terminal alli hosa greeting nodi.",
      keyIdea: "You can change the text while keeping the same print() instruction.",
      node: "source",
    },
    {
      shortLabel: "Recap",
      conceptBadge: "RECAP",
      title: "From code to output",
      explanation: "You wrote an instruction in main.py, followed the interpreter as it ran print(), and saw your message in the terminal.",
      knExplanation: "main.py alli instruction baredvi, interpreter print() run maaditu, terminal alli message bantu.",
      keyIdea: "Next, you’ll give values names so you can reuse them in your program.",
      node: "output",
    },
  ];
  return steps.map(({ node, ...step }, index) => ({
    ...step,
    index,
    activeLine: 1,
    codeSnippet: code,
    hudMetrics: [{ label: "File", value: "main.py", accent: "blue" }],
    variables: [],
    output: index >= 3 ? greeting : "",
    focusNodes: [node],
    sceneState: { greeting },
  }));
}

/** Deterministic simulated steps for Flagship Topic 1: Variables & Memory (editable x, y) */
export function buildVariablesSteps(xVal = 10, yVal = 20): VisualStep[] {
  const sum = xVal + yVal;
  const codeLines = [`x = ${xVal}`, `y = ${yVal}`, `z = x + y`, `print(z)`];
  return [
    {
      index: 0,
      shortLabel: "Start",
      conceptBadge: "START",
      title: "Start with two numbers",
      explanation:
        "This program adds two numbers and prints the result. Change x or y in the diagram to try your own numbers.",
      knExplanation:
        "Program start aaguvaga Python khali memory mathu namespace ready maadutte.",
      activeLine: 1,
      codeSnippet: codeLines.join("\n"),
      keyIdea: "Every Python variable is just a name tag pointing to an object stored in memory.",
      hudMetrics: [
        { label: "Active Line", value: "Line 1", accent: "blue" },
        { label: "Variables", value: "0", accent: "cyan" },
        { label: "Heap Objects", value: "0", accent: "violet" },
        { label: "Output", value: "—", accent: "emerald" },
      ],
      variables: [],
      output: "",
      focusNodes: ["interpreter"],
      sceneState: { x: null, y: null, z: null, phase: "init" },
    },
    {
      index: 1,
      shortLabel: `x = ${xVal}`,
      conceptBadge: "MEMORY",
      title: `Give x the value ${xVal}`,
      explanation: `Python builds an integer object holding ${xVal} in memory and attaches the label x to point at it.`,
      knExplanation: `Memory alli ${xVal} anno object create maadi adakke 'x' label connect maadutte.`,
      activeLine: 1,
      codeSnippet: codeLines[0],
      keyIdea: "Assignment evaluates the right side first, then binds the left-hand name.",
      commonMistake: "Thinking x stores the number directly like a sealed box instead of a reference.",
      hudMetrics: [
        { label: "Active Line", value: "Line 1", accent: "blue" },
        { label: "x", value: String(xVal), accent: "cyan" },
        { label: "Heap Objects", value: "1", accent: "violet" },
        { label: "Output", value: "—", accent: "emerald" },
      ],
      variables: [{ name: "x", value: String(xVal), type: "int", diff: "add" }],
      output: "",
      focusNodes: ["var-x", "mem-x"],
      dataToken: { from: "code", to: "var-x", value: String(xVal) },
      sceneState: { x: xVal, y: null, z: null, phase: "assign-x" },
    },
    {
      index: 2,
      shortLabel: `y = ${yVal}`,
      conceptBadge: "MEMORY",
      title: `Give y the value ${yVal}`,
      explanation: `Now y refers to ${yVal}. The value of x stays at ${xVal}.`,
      knExplanation: `Eega ${yVal} ge hosa memory object maadi 'y' name tag attach aagutte.`,
      activeLine: 2,
      codeSnippet: codeLines[1],
      keyIdea: "Each independent variable name points to its own value unless explicitly aliased.",
      hudMetrics: [
        { label: "Active Line", value: "Line 2", accent: "blue" },
        { label: "x, y", value: `${xVal}, ${yVal}`, accent: "cyan" },
        { label: "Heap Objects", value: "2", accent: "violet" },
        { label: "Output", value: "—", accent: "emerald" },
      ],
      variables: [
        { name: "x", value: String(xVal), type: "int", diff: "same" },
        { name: "y", value: String(yVal), type: "int", diff: "add" },
      ],
      output: "",
      focusNodes: ["var-y", "mem-y"],
      dataToken: { from: "code", to: "var-y", value: String(yVal) },
      prediction: {
        question: `What value will z receive on line 3 (z = x + y) with x = ${xVal} and y = ${yVal}?`,
        options: [String(sum), `"x + y"`, String(sum + 1), "None"],
        correctIndex: 0,
        hint: "Python looks up both referenced integer objects and adds their numeric values.",
        explanation: `Python dereferences x (${xVal}) and y (${yVal}), computes ${xVal} + ${yVal} = ${sum}, and binds z to ${sum}.`,
      },
      sceneState: { x: xVal, y: yVal, z: null, phase: "assign-y" },
    },
    {
      index: 3,
      shortLabel: "Evaluate x+y",
      conceptBadge: "ALU",
      title: `Fetch x (${xVal}) and y (${yVal}) into addition`,
      explanation: `Before assigning z, Python reads the objects behind x and y and computes ${xVal} + ${yVal} = ${sum}.`,
      knExplanation: `x mathu y values memory inda fetch maadi addition machine alli ${sum} calculate maadutte.`,
      activeLine: 3,
      codeSnippet: codeLines[2],
      keyIdea: "Expressions on the right of '=' are always computed completely before any assignment occurs.",
      hudMetrics: [
        { label: "Active Line", value: "Line 3", accent: "blue" },
        { label: "Expression", value: `${xVal} + ${yVal}`, accent: "amber" },
        { label: "Result", value: String(sum), accent: "violet" },
        { label: "Output", value: "—", accent: "emerald" },
      ],
      variables: [
        { name: "x", value: String(xVal), type: "int", diff: "same" },
        { name: "y", value: String(yVal), type: "int", diff: "same" },
      ],
      output: "",
      focusNodes: ["alu", "var-x", "var-y"],
      dataToken: { from: "mem-x", to: "alu", value: `${xVal} + ${yVal}` },
      sceneState: { x: xVal, y: yVal, z: null, aluResult: sum, phase: "evaluate" },
    },
    {
      index: 4,
      shortLabel: `z = ${sum}`,
      conceptBadge: "MEMORY",
      title: `Store result ${sum} and bind 'z'`,
      explanation: `The sum object ${sum} is placed in memory and connected to the new variable name z.`,
      knExplanation: `Result ${sum} memory alli store aagi 'z' variable adakke point maadutte.`,
      activeLine: 3,
      codeSnippet: codeLines[2],
      keyIdea: "Changing x later will NOT automatically change z, because z already points to its own result object.",
      hudMetrics: [
        { label: "Active Line", value: "Line 3", accent: "blue" },
        { label: "z", value: String(sum), accent: "cyan" },
        { label: "Heap Objects", value: "3", accent: "violet" },
        { label: "Output", value: "—", accent: "emerald" },
      ],
      variables: [
        { name: "x", value: String(xVal), type: "int", diff: "same" },
        { name: "y", value: String(yVal), type: "int", diff: "same" },
        { name: "z", value: String(sum), type: "int", diff: "add" },
      ],
      output: "",
      focusNodes: ["var-z", "mem-z"],
      dataToken: { from: "alu", to: "mem-z", value: String(sum) },
      sceneState: { x: xVal, y: yVal, z: sum, phase: "assign-z" },
    },
    {
      index: 5,
      shortLabel: "print(z)",
      conceptBadge: "OUTPUT",
      title: `Send z (${sum}) to standard output`,
      explanation: `print(z) looks up the object referenced by z and writes "${sum}" to the terminal console.`,
      knExplanation: `print(z) function z refer maaduva ${sum} value na screen mele print maadutte.`,
      activeLine: 4,
      codeSnippet: codeLines[3],
      keyIdea: "print() reads a variable's value without deleting or altering it in memory.",
      hudMetrics: [
        { label: "Active Line", value: "Line 4", accent: "blue" },
        { label: "z", value: String(sum), accent: "cyan" },
        { label: "Heap Objects", value: "3", accent: "violet" },
        { label: "Output", value: String(sum), accent: "emerald" },
      ],
      variables: [
        { name: "x", value: String(xVal), type: "int", diff: "same" },
        { name: "y", value: String(yVal), type: "int", diff: "same" },
        { name: "z", value: String(sum), type: "int", diff: "same" },
      ],
      output: String(sum),
      focusNodes: ["var-z", "terminal"],
      dataToken: { from: "mem-z", to: "terminal", value: String(sum) },
      sceneState: { x: xVal, y: yVal, z: sum, phase: "output" },
    },
  ];
}

/** Deterministic simulated steps for Conditional Statements (0-100 marks slider) */
export function buildConditionsSteps(marks = 75): VisualStep[] {
  const safeMarks = Math.max(0, Math.min(100, Math.round(marks)));
  const branch = safeMarks >= 90 ? "A" : safeMarks >= 60 ? "B" : "C";
  const code = `marks = ${safeMarks}\n\nif marks >= 90:\n    print("A")\nelif marks >= 60:\n    print("B")\nelse:\n    print("C")`;

  return [
    {
      index: 0,
      shortLabel: `marks=${safeMarks}`,
      conceptBadge: "MEMORY",
      title: `Store input marks = ${safeMarks}`,
      explanation: `Python starts by saving ${safeMarks} in the variable marks before reaching any decision gate.`,
      knExplanation: `Modlu marks = ${safeMarks} memory alli store aagutte.`,
      activeLine: 1,
      codeSnippet: `marks = ${safeMarks}`,
      keyIdea: "Conditions always inspect the current value stored right before the if statement.",
      hudMetrics: [
        { label: "marks", value: String(safeMarks), accent: "blue" },
        { label: "Gate 1 (>=90)", value: "Pending", accent: "amber" },
        { label: "Branch", value: "—", accent: "violet" },
        { label: "Output", value: "—", accent: "emerald" },
      ],
      variables: [{ name: "marks", value: String(safeMarks), type: "int", diff: "add" }],
      output: "",
      focusNodes: ["marks-input"],
      sceneState: { marks: safeMarks, gate1: null, gate2: null, selected: null },
    },
    {
      index: 1,
      shortLabel: "Check >=90",
      conceptBadge: "CONDITION",
      title: `Test first gate: ${safeMarks} >= 90`,
      explanation:
        safeMarks >= 90
          ? `${safeMarks} >= 90 is True! Execution opens the A grade gate and will skip elif and else.`
          : `${safeMarks} >= 90 is False, so Python skips the A block and drops down to the elif gate.`,
      knExplanation:
        safeMarks >= 90
          ? `${safeMarks} >= 90 True aaythu! A block execute aagutte, kelagina conditions check aagalla.`
          : `${safeMarks} >= 90 False aaythu, adakke Python elif condition check maadakke kelage hogutte.`,
      activeLine: 3,
      codeSnippet: `if marks >= 90:`,
      keyIdea: "As soon as one condition in an if/elif/else chain is True, all remaining branches are skipped.",
      hudMetrics: [
        { label: "marks", value: String(safeMarks), accent: "blue" },
        { label: "Gate 1 (>=90)", value: safeMarks >= 90 ? "True" : "False", accent: safeMarks >= 90 ? "emerald" : "rose" },
        { label: "Branch", value: safeMarks >= 90 ? 'print("A")' : "Checking elif", accent: "amber" },
        { label: "Output", value: "—", accent: "emerald" },
      ],
      variables: [{ name: "marks", value: String(safeMarks), type: "int", diff: "same" }],
      output: "",
      focusNodes: ["gate-90"],
      prediction: {
        question: `With marks = ${safeMarks}, which branch executes next?`,
        options: ['print("A")', 'print("B")', 'print("C")', "All three execute"],
        correctIndex: branch === "A" ? 0 : branch === "B" ? 1 : 2,
        hint: "if / elif / else runs ONLY the first branch whose condition evaluates to True.",
        explanation: `${safeMarks} falls into the ${branch} bracket, so only print("${branch}") runs.`,
      },
      sceneState: {
        marks: safeMarks,
        gate1: safeMarks >= 90,
        gate2: null,
        selected: safeMarks >= 90 ? "A" : null,
      },
    },
    {
      index: 2,
      shortLabel: safeMarks >= 90 ? "Skip elif" : "Check >=60",
      conceptBadge: "CONDITION",
      title:
        safeMarks >= 90
          ? "Skip elif & else (already matched)"
          : `Test second gate: ${safeMarks} >= 60`,
      explanation:
        safeMarks >= 90
          ? "Because the first if condition passed, Python ignores both elif and else completely."
          : safeMarks >= 60
          ? `${safeMarks} >= 60 is True! Python takes the B branch and skips the fallback else block.`
          : `${safeMarks} >= 60 is also False, so Python falls through into the default else block.`,
      knExplanation:
        safeMarks >= 90
          ? `First if match aagirodrinda elif mathu else completely skip aagutte.`
          : safeMarks >= 60
          ? `${safeMarks} >= 60 True aaythu! So B print aagutte, else block skip aagutte.`
          : `${safeMarks} >= 60 kooda False! Adakke automatic aagi else block run aagutte.`,
      activeLine: safeMarks >= 90 ? 4 : safeMarks >= 60 ? 5 : 7,
      codeSnippet: safeMarks >= 90 ? `    print("A")` : safeMarks >= 60 ? `elif marks >= 60:` : `else:`,
      keyIdea: "The else branch acts as a catch-all safety net when every earlier check was False.",
      commonMistake: "Writing two separate 'if' statements instead of 'elif' causes both to execute when marks = 95!",
      hudMetrics: [
        { label: "marks", value: String(safeMarks), accent: "blue" },
        { label: "Gate 1 (>=90)", value: safeMarks >= 90 ? "True" : "False", accent: safeMarks >= 90 ? "emerald" : "rose" },
        {
          label: "Gate 2 (>=60)",
          value: safeMarks >= 90 ? "Skipped" : safeMarks >= 60 ? "True" : "False",
          accent: safeMarks >= 90 ? "amber" : safeMarks >= 60 ? "emerald" : "rose",
        },
        { label: "Selected", value: branch, accent: "violet" },
      ],
      variables: [{ name: "marks", value: String(safeMarks), type: "int", diff: "same" }],
      output: "",
      focusNodes: [safeMarks >= 90 ? "branch-A" : "gate-60"],
      sceneState: {
        marks: safeMarks,
        gate1: safeMarks >= 90,
        gate2: safeMarks >= 90 ? "skipped" : safeMarks >= 60,
        selected: branch,
      },
    },
    {
      index: 3,
      shortLabel: `Print "${branch}"`,
      conceptBadge: "OUTPUT",
      title: `Execute print("${branch}")`,
      explanation: `Python executes only the winning branch (${branch}) and prints "${branch}" to the console. Execution then resumes after the block.`,
      knExplanation: `Winning branch inda "${branch}" terminal alli print aagi if-else block finish aagutte.`,
      activeLine: branch === "A" ? 4 : branch === "B" ? 6 : 8,
      codeSnippet: code,
      keyIdea: "Exactly one mutually exclusive path executes inside an if/elif/else block.",
      hudMetrics: [
        { label: "marks", value: String(safeMarks), accent: "blue" },
        { label: "Selected", value: `Grade ${branch}`, accent: "violet" },
        { label: "Skipped", value: branch === "A" ? "elif, else" : branch === "B" ? "else" : "if, elif", accent: "amber" },
        { label: "Output", value: branch, accent: "emerald" },
      ],
      variables: [{ name: "marks", value: String(safeMarks), type: "int", diff: "same" }],
      output: branch,
      focusNodes: [`branch-${branch}`, "terminal"],
      sceneState: {
        marks: safeMarks,
        gate1: safeMarks >= 90,
        gate2: safeMarks >= 90 ? "skipped" : safeMarks >= 60,
        selected: branch,
        done: true,
      },
    },
  ];
}

/** Compute Python range() sequence with negative step, empty range, and zero-step guard. */
export function computePythonRange(start: number, stop: number, step: number): {
  values: number[];
  error: string | null;
} {
  if (step === 0) {
    return { values: [], error: "ValueError: range() arg 3 must not be zero" };
  }
  const values: number[] = [];
  if (step > 0) {
    for (let v = start; v < stop && values.length < 12; v += step) values.push(v);
  } else {
    for (let v = start; v > stop && values.length < 12; v += step) values.push(v);
  }
  return { values, error: null };
}

/** Deterministic simulated steps for Flagship Topic 2: For Loops & range(start, stop, step) */
export function buildForLoopSteps(start = 1, stop = 6, step = 1): VisualStep[] {
  const { values, error } = computePythonRange(start, stop, step);
  const rangeExpr = step === 1 ? `range(${start}, ${stop})` : `range(${start}, ${stop}, ${step})`;
  const fullCode = `total = 0\n\nfor i in ${rangeExpr}:\n    total += i\n\nprint(total)`;

  if (error) {
    return [
      {
        index: 0,
        shortLabel: "Start",
        conceptBadge: "START",
        title: "Initialise total = 0",
        explanation: "Python initialises total = 0 before checking range().",
        knExplanation: "Modlu total = 0 set aagutte.",
        activeLine: 1,
        codeSnippet: fullCode,
        keyIdea: "range() always requires a non-zero step size.",
        hudMetrics: [
          { label: "Range", value: rangeExpr, accent: "blue" },
          { label: "total", value: "0", accent: "cyan" },
          { label: "Status", value: "Checking", accent: "amber" },
        ],
        variables: [{ name: "total", value: "0", type: "int", diff: "add" }],
        output: "",
        focusNodes: ["var-total"],
        sceneState: { start, stop, step, values: [], activeIdx: -1, total: 0, error: null },
      },
      {
        index: 1,
        shortLabel: "ValueError",
        conceptBadge: "EXCEPTION",
        title: "ValueError: step cannot be 0!",
        explanation:
          "range() raises a ValueError because moving by 0 would never reach stop — Python catches this immediately instead of looping forever.",
        knExplanation: "Step 0 koduvudakke aagalla — Python thakshana ValueError kodutte!",
        activeLine: 3,
        codeSnippet: `for i in ${rangeExpr}:`,
        keyIdea: "step = 0 is illegal in Python range(); use +1 or -1 instead.",
        hudMetrics: [
          { label: "Range", value: rangeExpr, accent: "rose" },
          { label: "Error", value: "ValueError", accent: "rose" },
          { label: "Output", value: "Raised", accent: "rose" },
        ],
        variables: [{ name: "total", value: "0", type: "int", diff: "same" }],
        output: error,
        focusNodes: ["error-box"],
        sceneState: { start, stop, step, values: [], activeIdx: -1, total: 0, error },
      },
    ];
  }

  const steps: VisualStep[] = [
    {
      index: 0,
      shortLabel: "Start",
      conceptBadge: "START",
      title: "Initialise total = 0",
      explanation: `Python creates total = 0 to store our running sum before entering the loop.`,
      knExplanation: `Loop olage hoguvudakke munche accumulator total = 0 set maadthivi.`,
      activeLine: 1,
      codeSnippet: `total = 0`,
      keyIdea: "Always initialise accumulator variables outside the loop, never inside it.",
      commonMistake: "Putting total = 0 inside the loop body resets the sum on every single iteration!",
      hudMetrics: [
        { label: "Iteration", value: `0 / ${values.length}`, accent: "blue" },
        { label: "i", value: "—", accent: "cyan" },
        { label: "total", value: "0", accent: "violet" },
        { label: "Remaining", value: String(values.length), accent: "amber" },
      ],
      variables: [{ name: "total", value: "0", type: "int", diff: "add" }],
      output: "",
      focusNodes: ["var-total"],
      sceneState: { start, stop, step, values, activeIdx: -1, prevTotal: 0, total: 0, phase: "init" },
    },
    {
      index: 1,
      shortLabel: "Create range",
      conceptBadge: "SEQUENCE",
      title: `Build ${rangeExpr} -> [${values.join(", ")}]`,
      explanation:
        values.length === 0
          ? `${rangeExpr} yields an empty sequence because start (${start}) cannot reach stop (${stop}) with step ${step}.`
          : `${rangeExpr} generates ${values.length} number${values.length > 1 ? "s" : ""}: [${values.join(", ")}]. Notice stop (${stop}) is always excluded!`,
      knExplanation:
        values.length === 0
          ? `${rangeExpr} khali sequence kodutte (empty loop), loop body ondu sari kooda run aagalla.`
          : `${rangeExpr} inda [${values.join(", ")}] sequence ready aagutte. Stop (${stop}) include aagalla!`,
      activeLine: 3,
      codeSnippet: `for i in ${rangeExpr}:`,
      keyIdea: "range(start, stop, step) always stops BEFORE reaching stop.",
      hudMetrics: [
        { label: "Sequence", value: `[${values.join(", ")}]`, accent: "blue" },
        { label: "i", value: "—", accent: "cyan" },
        { label: "total", value: "0", accent: "violet" },
        { label: "Remaining", value: String(values.length), accent: "amber" },
      ],
      variables: [{ name: "total", value: "0", type: "int", diff: "same" }],
      output: "",
      focusNodes: ["range-track"],
      sceneState: { start, stop, step, values, activeIdx: -1, prevTotal: 0, total: 0, phase: "range" },
    },
  ];

  let total = 0;
  const maxLoopSteps = values.length;
  for (let idx = 0; idx < maxLoopSteps; idx++) {
    const val = values[idx];
    const prevTotal = total;
    total += val;
    const rem = values.length - (idx + 1);
    const shouldAskPredict = idx === 1 && values.length >= 2;
    steps.push({
      index: steps.length,
      shortLabel: `i=${val} -> ${total}`,
      conceptBadge: "ITERATION",
      title: `Iteration ${idx + 1}: i = ${val}, total = ${prevTotal} + ${val} = ${total}`,
      explanation: `Python picks ${val} from ${rangeExpr}, binds i = ${val}, and executes total += i (${prevTotal} + ${val} = ${total}). ${
        rem > 0 ? `${rem} value${rem > 1 ? "s" : ""} left.` : "That was the final value!"
      }`,
      knExplanation: `Round ${idx + 1}: i ge ${val} barutte, total = ${prevTotal} + ${val} = ${total} update aagutte.`,
      activeLine: 4,
      codeSnippet: `for i in ${rangeExpr}:\n    total += i  # ${prevTotal} + ${val} = ${total}`,
      keyIdea: "Each pass rebinds i to the next number and updates total using its previous value.",
      hudMetrics: [
        { label: "Iteration", value: `${idx + 1} / ${values.length}`, accent: "blue" },
        { label: "i", value: String(val), accent: "cyan" },
        { label: "total", value: `${prevTotal} -> ${total}`, accent: "violet" },
        { label: "Remaining", value: String(rem), accent: "amber" },
      ],
      variables: [
        { name: "total", value: String(total), type: "int", diff: "mod" },
        { name: "i", value: String(val), type: "int", diff: idx === 0 ? "add" : "mod" },
      ],
      output: "",
      focusNodes: [`node-${idx}`, "var-i", "var-total"],
      dataToken: { from: `node-${idx}`, to: "var-total", value: `+${val}` },
      prediction: shouldAskPredict
        ? {
            question:
              rem > 0
                ? `After total becomes ${total} with i = ${val}, what is the NEXT value of i?`
                : `Once i = ${val} finishes, what final value will print(total) display?`,
            options:
              rem > 0
                ? [String(values[idx + 1]), String(val), String(stop), "None"]
                : [String(total), String(prevTotal), String(val), "0"],
            correctIndex: 0,
            hint: rem > 0 ? `Add step (${step}) to current i (${val}).` : "Sum all yielded range elements.",
            explanation:
              rem > 0
                ? `The next item in ${rangeExpr} is ${values[idx + 1]}.`
                : `After adding all numbers, total holds ${total}.`,
          }
        : undefined,
      sceneState: {
        start,
        stop,
        step,
        values,
        activeIdx: idx,
        currentVal: val,
        prevTotal,
        total,
        phase: "iterate",
      },
    });
  }

  steps.push({
    index: steps.length,
    shortLabel: "Stop & Print",
    conceptBadge: "OUTPUT",
    title: `Loop finishes -> print(${total})`,
    explanation: `All values in ${rangeExpr} have been visited. Python exits the loop and prints total (${total}).`,
    knExplanation: `Ella numbers mugidmele loop stop aagi terminal alli ${total} print aagutte.`,
    activeLine: 6,
    codeSnippet: fullCode,
    keyIdea: "After the last iteration finishes, execution moves to the first unindented statement below the loop.",
    hudMetrics: [
      { label: "Iteration", value: "Done", accent: "emerald" },
      { label: "i", value: values.length ? String(values[values.length - 1]) : "—", accent: "cyan" },
      { label: "Final total", value: String(total), accent: "violet" },
      { label: "Output", value: String(total), accent: "emerald" },
    ],
    variables: [
      { name: "total", value: String(total), type: "int", diff: "same" },
      ...(values.length
        ? [{ name: "i", value: String(values[values.length - 1]), type: "int", diff: "same" as const }]
        : []),
    ],
    output: String(total),
    focusNodes: ["terminal"],
    dataToken: { from: "var-total", to: "terminal", value: String(total) },
    sceneState: {
      start,
      stop,
      step,
      values,
      activeIdx: values.length - 1,
      prevTotal: total,
      total,
      phase: "done",
    },
  });

  return steps;
}

/** Deterministic simulated steps for Flagship Topic 3: Lists (custom array + op) */
export function buildListsSteps(initialItems: number[] = [10, 20, 30]): VisualStep[] {
  const arr0 = initialItems.length ? initialItems.slice(0, 6) : [10, 20, 30];
  const arr1 = [...arr0, 40];
  const arr2 = [arr1[0], 15, ...arr1.slice(1)];
  const removed = arr2[arr2.length - 1];
  const arr3 = arr2.slice(0, -1);

  return [
    {
      index: 0,
      shortLabel: "Create List",
      conceptBadge: "MEMORY",
      title: `Create mutable list nums = [${arr0.join(", ")}]`,
      explanation: `Python builds an ordered, zero-indexed array in memory holding ${arr0.length} items.`,
      knExplanation: `Ordered mathu changeable list [${arr0.join(", ")}] create aaythu, index 0 inda shuru aagutte.`,
      activeLine: 1,
      codeSnippet: `nums = [${arr0.join(", ")}]`,
      keyIdea: "Lists are ordered and mutable — you can add, remove, or edit items in place.",
      hudMetrics: [
        { label: "Length", value: String(arr0.length), accent: "blue" },
        { label: "Operation", value: "Create", accent: "cyan" },
        { label: "nums[0]", value: String(arr0[0]), accent: "violet" },
      ],
      variables: [{ name: "nums", value: `[${arr0.join(", ")}]`, type: "list", diff: "add" }],
      output: "",
      focusNodes: ["list-box"],
      sceneState: { items: arr0, highlightIdx: 0, op: "init" },
    },
    {
      index: 1,
      shortLabel: "append(40)",
      conceptBadge: "MEMORY",
      title: "nums.append(40) adds to the end",
      explanation: `append(40) places 40 into the next free slot at index ${arr0.length} without moving earlier elements.`,
      knExplanation: `append(40) list konege index ${arr0.length} alli 40 na add maadutte.`,
      activeLine: 2,
      codeSnippet: `nums.append(40)`,
      keyIdea: "append() attaches one element at the tail in O(1) time.",
      hudMetrics: [
        { label: "Length", value: String(arr1.length), accent: "blue" },
        { label: "Operation", value: "append(40)", accent: "emerald" },
        { label: `nums[${arr1.length - 1}]`, value: "40", accent: "violet" },
      ],
      variables: [{ name: "nums", value: `[${arr1.join(", ")}]`, type: "list", diff: "mod" }],
      output: "",
      focusNodes: [`item-${arr1.length - 1}`],
      sceneState: { items: arr1, highlightIdx: arr1.length - 1, op: "append" },
    },
    {
      index: 2,
      shortLabel: "insert(1, 15)",
      conceptBadge: "SHIFT",
      title: "nums.insert(1, 15) shifts elements right",
      explanation:
        "To fit 15 at index 1, Python shifts all elements from index 1 rightward by one slot, then drops 15 into slot 1.",
      knExplanation: "Index 1 alli 15 haakakke munde iro elements right side ge shift aagutte.",
      activeLine: 3,
      codeSnippet: `nums.insert(1, 15)`,
      keyIdea: "insert(idx, val) shifts trailing items right so every index stays contiguous.",
      prediction: {
        question: `After nums.insert(1, 15) on [${arr1.join(", ")}], what is at index 2?`,
        options: [String(arr1[1]), "15", String(arr1[0]), String(arr1[2] ?? 40)],
        correctIndex: 0,
        hint: "What used to sit at index 1 gets pushed to index 2.",
        explanation: `${arr1[1]} shifted right from index 1 to index 2.`,
      },
      hudMetrics: [
        { label: "Length", value: String(arr2.length), accent: "blue" },
        { label: "Operation", value: "insert(1, 15)", accent: "amber" },
        { label: "nums[1]", value: "15", accent: "violet" },
      ],
      variables: [{ name: "nums", value: `[${arr2.join(", ")}]`, type: "list", diff: "mod" }],
      output: "",
      focusNodes: ["item-1"],
      sceneState: { items: arr2, highlightIdx: 1, op: "insert" },
    },
    {
      index: 3,
      shortLabel: `pop() -> ${removed}`,
      conceptBadge: "OUTPUT",
      title: `last = nums.pop() removes and returns ${removed}`,
      explanation: `pop() removes the final element (${removed}) and returns it so print(nums) displays [${arr3.join(", ")}].`,
      knExplanation: `pop() koneya item ${removed} na thegedu return maadutte.`,
      activeLine: 4,
      codeSnippet: `last = nums.pop()\nprint(nums, last)`,
      keyIdea: "pop() both modifies the list and returns the removed value — unlike remove(), which returns None.",
      hudMetrics: [
        { label: "Length", value: String(arr3.length), accent: "blue" },
        { label: "Popped", value: String(removed), accent: "rose" },
        { label: "Output", value: `[${arr3.join(", ")}]`, accent: "emerald" },
      ],
      variables: [
        { name: "nums", value: `[${arr3.join(", ")}]`, type: "list", diff: "mod" },
        { name: "last", value: String(removed), type: "int", diff: "add" },
      ],
      output: `[${arr3.join(", ")}] ${removed}`,
      focusNodes: ["terminal"],
      sceneState: { items: arr3, popped: removed, op: "pop" },
    },
  ];
}

/** Deterministic simulated steps for Flagship Topic 4: Functions (editable a, b) */
export function buildFunctionsSteps(a = 10, b = 20, returns = true): VisualStep[] {
  const res = a + b;
  const steps: VisualStep[] = [
    {
      index: 0,
      shortLabel: "Define add",
      conceptBadge: "BLUEPRINT",
      title: "Register def add(a, b) in memory",
      explanation:
        "When Python reads 'def add(a, b):', it creates a function machine in memory — the body does NOT run yet until called.",
      knExplanation: "'def add(a, b):' nodidaga Python function machine save maadutte, call maaduva vargu run maadalla.",
      activeLine: 1,
      codeSnippet: `def add(a, b):\n    return a + b`,
      keyIdea: "Defining a function only prepares it; calling it actually executes its lines.",
      hudMetrics: [
        { label: "Stack Depth", value: "1 (global)", accent: "blue" },
        { label: "Active Scope", value: "global", accent: "cyan" },
        { label: "Return", value: "—", accent: "violet" },
      ],
      variables: [{ name: "add", value: "<function>", type: "func", diff: "add" }],
      output: "",
      focusNodes: ["func-machine"],
      sceneState: { a, b, res: null, phase: "define" },
    },
    {
      index: 1,
      shortLabel: `Call (${a}, ${b})`,
      conceptBadge: "CALL_STACK",
      title: `Call add(${a}, ${b}) -> create local frame`,
      explanation: `Execution pauses at line 4, jumps inside add(), and creates a private local frame with parameters a = ${a} and b = ${b}.`,
      knExplanation: `add(${a}, ${b}) call aadaaga a=${a}, b=${b} local frame olage travel aagutte.`,
      activeLine: 4,
      codeSnippet: `result = add(${a}, ${b})`,
      keyIdea: "Arguments passed into a call bind positionally to the function's parameter names.",
      hudMetrics: [
        { label: "Stack Depth", value: "2 (add)", accent: "blue" },
        { label: "a, b", value: `${a}, ${b}`, accent: "cyan" },
        { label: "Scope", value: "add() local", accent: "violet" },
      ],
      variables: [
        { name: "a", value: String(a), type: "int (local)", diff: "add" },
        { name: "b", value: String(b), type: "int (local)", diff: "add" },
      ],
      output: "",
      focusNodes: ["func-machine", "args-in"],
      dataToken: { from: "caller", to: "func-machine", value: `${a}, ${b}` },
      sceneState: { a, b, res: null, phase: "call" },
    },
    {
      index: 2,
      shortLabel: `Compute ${res}`,
      conceptBadge: "RETURN",
      title: `Compute ${a} + ${b} and return ${res}`,
      explanation: `Inside the local machine, a + b evaluates to ${res}. The return statement sends ${res} back out to the caller and destroys the local frame.`,
      knExplanation: `Machine olage ${a} + ${b} = ${res} aagi, return statement value na horage caller ge kalisutte.`,
      activeLine: 2,
      codeSnippet: `    return a + b  # returns ${res}`,
      keyIdea: "return hands a value back to Python code; print() only writes text to the screen and returns None.",
      commonMistake: "Using print() instead of return inside add() makes result equal to None!",
      prediction: {
        question: "If 'return a + b' were replaced with 'print(a + b)', what would result hold?",
        options: ["None", String(res), "0", "Error"],
        correctIndex: 0,
        hint: "A Python function with no return statement implicitly returns None.",
        explanation: "print() outputs text to the terminal and evaluates to None.",
      },
      hudMetrics: [
        { label: "Stack Depth", value: "2 -> 1", accent: "amber" },
        { label: "a + b", value: String(res), accent: "violet" },
        { label: "Return", value: String(res), accent: "emerald" },
      ],
      variables: [
        { name: "a", value: String(a), type: "int (local)", diff: "del" },
        { name: "b", value: String(b), type: "int (local)", diff: "del" },
      ],
      output: "",
      focusNodes: ["func-machine", "return-out"],
      dataToken: { from: "func-machine", to: "caller", value: String(res) },
      sceneState: { a, b, res, phase: "return" },
    },
    {
      index: 3,
      shortLabel: `result = ${res}`,
      conceptBadge: "OUTPUT",
      title: `Bind result = ${res} and print`,
      explanation: `Back in global scope, result receives ${res} and print(result) writes ${res} to the console.`,
      knExplanation: `Global scope alli result = ${res} save aagi screen mele ${res} print aagutte.`,
      activeLine: 5,
      codeSnippet: `result = add(${a}, ${b})\nprint(result)  # ${res}`,
      keyIdea: "Local parameters vanish after return, leaving only the returned value in result.",
      hudMetrics: [
        { label: "Stack Depth", value: "1 (global)", accent: "blue" },
        { label: "result", value: String(res), accent: "cyan" },
        { label: "Output", value: String(res), accent: "emerald" },
      ],
      variables: [{ name: "result", value: String(res), type: "int", diff: "add" }],
      output: String(res),
      focusNodes: ["terminal"],
      sceneState: { a, b, res, phase: "done" },
    },
  ];
  if (!returns) {
    steps[0].codeSnippet = "def add(a, b):\n    print(a + b)";
    steps[2] = {
      ...steps[2],
      shortLabel: "Print sum",
      conceptBadge: "OUTPUT",
      title: `Print ${res} inside add()`,
      explanation: `The function displays ${res}. When it reaches the end without a return statement, Python returns None.`,
      knExplanation: `Function ${res} print maadutte. Return statement illa, adakke None sigutte.`,
      codeSnippet: "    print(a + b)",
      output: String(res),
      hudMetrics: [
        { label: "Printed", value: String(res), accent: "emerald" },
        { label: "Return", value: "None", accent: "violet" },
      ],
      prediction: undefined,
      sceneState: { a, b, res: null, phase: "return" },
    };
    steps[3] = {
      ...steps[3],
      shortLabel: "Print None",
      title: "The caller gets None",
      explanation: "The first line came from add(). The second print displays the value assigned to result, which is None.",
      knExplanation: "add() modalu sum print maadutte. Aamele print(result) None torisutte.",
      codeSnippet: "print(result)  # None",
      output: `${res}\nNone`,
      hudMetrics: [
        { label: "result", value: "None", accent: "violet" },
        { label: "Output", value: `${res}, None`, accent: "emerald" },
      ],
      variables: [{ name: "result", value: "None", type: "NoneType", diff: "add" }],
      sceneState: { a, b, res: null, phase: "done" },
    };
  }
  return steps;
}

/** Deterministic simulated steps for Flagship Topic 5: Recursion (factorial(n) push + unwind) */
export function buildRecursionSteps(nVal = 4): VisualStep[] {
  const n = Math.max(1, Math.min(5, Math.round(nVal)));
  const steps: VisualStep[] = [];
  const fullCode = `def factorial(n):\n    if n <= 1:\n        return 1\n    return n * factorial(n - 1)\n\nprint(factorial(${n}))`;

  // Push frames down to base case 1 (or 0)
  for (let k = n; k >= 1; k--) {
    const stackFrames = Array.from({ length: n - k + 1 }, (_, idx) => n - idx);
    const isBase = k === 1;
    steps.push({
      index: steps.length,
      shortLabel: isBase ? `Base f(1)=1` : `Push f(${k})`,
      conceptBadge: isBase ? "BASE CASE" : "CALL_STACK",
      title: isBase ? `Base case reached: factorial(1) -> 1` : `Push stack frame: factorial(${k})`,
      explanation: isBase
        ? `factorial(1) hits 'if n <= 1: return 1'. Recursion stops calling deeper and begins returning values back up the stack!`
        : `factorial(${k}) cannot multiply yet because it needs factorial(${k - 1}) first — so Python pauses frame f(${k}) on the call stack and calls f(${k - 1}).`,
      knExplanation: isBase
        ? `Base case n <= 1 bandide! Eega 1 return maadi mele wait maadtha iro frames ge value pass maadutte.`
        : `factorial(${k}) innu finish aagilla — adu factorial(${k - 1}) ge wait maadutte, adakke stack mele hosa frame barutte.`,
      activeLine: isBase ? 3 : 4,
      codeSnippet: isBase ? `    if n <= 1:\n        return 1` : `    return ${k} * factorial(${k - 1})`,
      keyIdea: isBase
        ? "Without a reachable base case, recursion exceeds Python's call stack limit (RecursionError)."
        : "Each recursive call gets its own independent copy of parameter n on the call stack.",
      hudMetrics: [
        { label: "Stack Depth", value: `${stackFrames.length}`, accent: "blue" },
        { label: "Active Call", value: `factorial(${k})`, accent: isBase ? "emerald" : "cyan" },
        { label: "Direction", value: isBase ? "Base hit!" : "Pushing down", accent: "amber" },
        { label: "Return", value: isBase ? "1" : "Waiting", accent: "violet" },
      ],
      variables: [{ name: "n", value: String(k), type: `frame f(${k})`, diff: k === n ? "add" : "mod" }],
      output: "",
      focusNodes: [`frame-${k}`],
      prediction:
        k === 2
          ? {
              question: "When factorial(1) returns 1 back into factorial(2), what will factorial(2) return?",
              options: ["2", "1", "3", "6"],
              correctIndex: 0,
              hint: "2 * factorial(1) = 2 * 1",
              explanation: "factorial(2) resumes at 'return 2 * 1', sending 2 up to factorial(3).",
            }
          : undefined,
      sceneState: { n, stack: stackFrames, active: k, returning: isBase ? { from: 1, val: 1 } : null, phase: "push" },
    });
  }

  // Unwind stack back to n
  let acc = 1;
  for (let k = 2; k <= n; k++) {
    const childVal = acc;
    acc = k * childVal;
    const remainingStack = Array.from({ length: n - k + 1 }, (_, idx) => n - idx);
    steps.push({
      index: steps.length,
      shortLabel: `Pop f(${k})->${acc}`,
      conceptBadge: "UNWIND",
      title: `Unwind frame f(${k}): ${k} * ${childVal} = ${acc}`,
      explanation: `factorial(${k}) receives ${childVal} from factorial(${k - 1}), multiplies ${k} * ${childVal} = ${acc}, returns ${acc}, and pops off the stack.`,
      knExplanation: `Wait maadthidda factorial(${k}) ge ${childVal} return sikkithu -> ${k} * ${childVal} = ${acc} return maadi frame pop aagutte.`,
      activeLine: 4,
      codeSnippet: `    return ${k} * ${childVal}  # = ${acc}`,
      keyIdea: "Work happens while unwinding: waiting callers finish their suspended multiplication.",
      hudMetrics: [
        { label: "Stack Depth", value: `${remainingStack.length}`, accent: "violet" },
        { label: "Resumed", value: `factorial(${k})`, accent: "cyan" },
        { label: "Direction", value: "Unwinding up", accent: "emerald" },
        { label: "Returned", value: String(acc), accent: "emerald" },
      ],
      variables: [{ name: "result", value: String(acc), type: `from f(${k})`, diff: "mod" }],
      output: k === n ? String(acc) : "",
      focusNodes: [`frame-${k}`],
      sceneState: { n, stack: remainingStack, active: k, returning: { from: k, val: acc }, phase: "unwind" },
    });
  }

  steps[steps.length - 1].codeSnippet = fullCode;
  steps[steps.length - 1].output = String(acc);
  return steps;
}

/** Deterministic simulated steps for Flagship Topic 6: Classes & Objects (self + multiple instances) */
export function buildClassesObjectsSteps(
  instances: Array<{ name: string; marks: number }> = [
    { name: "Prajwal", marks: 90 },
    { name: "Rahul", marks: 85 },
  ]
): VisualStep[] {
  const s1 = instances[0] || { name: "Prajwal", marks: 90 };
  const s2 = instances[1] || { name: "Rahul", marks: 85 };

  return [
    {
      index: 0,
      shortLabel: "Blueprint",
      conceptBadge: "BLUEPRINT",
      title: "Define class Student blueprint",
      explanation:
        "Defining class Student builds a reusable blueprint in memory. No individual student objects exist yet!",
      knExplanation: "Class andre ondu design blueprint thara. Illivargu yavude real student object create aagilla.",
      activeLine: 1,
      codeSnippet: `class Student:\n    school = "VTU"\n    def __init__(self, name, marks):\n        self.name = name\n        self.marks = marks`,
      keyIdea: "A class is a template; an object (instance) is a concrete copy created from that template.",
      hudMetrics: [
        { label: "Class", value: "Student", accent: "blue" },
        { label: "Objects", value: "0", accent: "cyan" },
        { label: "self ->", value: "—", accent: "violet" },
      ],
      variables: [{ name: "Student", value: "<class>", type: "type", diff: "add" }],
      output: "",
      focusNodes: ["blueprint"],
      sceneState: { objects: [], activeObj: null, school: "VTU" },
    },
    {
      index: 1,
      shortLabel: `Create s1`,
      conceptBadge: "OBJECT",
      title: `s1 = Student("${s1.name}", ${s1.marks}) runs __init__`,
      explanation: `Python constructs a new Student object in memory, sets 'self' to point to s1, and attaches s1.name = "${s1.name}" and s1.marks = ${s1.marks}.`,
      knExplanation: `s1 hosa object create aagi __init__ call aagutte. Eega 'self' andre s1!`,
      activeLine: 4,
      codeSnippet: `s1 = Student("${s1.name}", ${s1.marks})`,
      keyIdea: "'self' is automatically passed by Python to refer to the specific object being built or called.",
      commonMistake: "Forgetting 'self' as the first parameter of an instance method causes a TypeError.",
      hudMetrics: [
        { label: "Class", value: "Student", accent: "blue" },
        { label: "Objects", value: "1", accent: "cyan" },
        { label: "self ->", value: "s1", accent: "emerald" },
      ],
      variables: [{ name: "s1", value: `Student(${s1.name}, ${s1.marks})`, type: "Student", diff: "add" }],
      output: "",
      focusNodes: ["obj-0"],
      dataToken: { from: "blueprint", to: "obj-0", value: "s1" },
      sceneState: { objects: [s1], activeObj: 0, school: "VTU" },
    },
    {
      index: 2,
      shortLabel: `Create s2`,
      conceptBadge: "OBJECT",
      title: `s2 = Student("${s2.name}", ${s2.marks}) gets independent memory`,
      explanation: `Now 'self' refers to s2! Changing s2.marks never overwrites s1.marks because instance attributes belong to each separate object.`,
      knExplanation: `Eega s2 ge bere independent memory barutte, 'self' eega s2 na point maadutte.`,
      activeLine: 5,
      codeSnippet: `s2 = Student("${s2.name}", ${s2.marks})`,
      keyIdea: "Class attributes (like school='VTU') are shared by all instances; self.attrs are private per instance.",
      prediction: {
        question: `If you change s1.marks = 95, what happens to s2.marks (${s2.marks})?`,
        options: [`Stays ${s2.marks}`, "Changes to 95", "Raises AttributeError", "Becomes None"],
        correctIndex: 0,
        hint: "Instance attributes live inside each object's own dictionary.",
        explanation: "s1 and s2 are distinct objects in memory, so updating s1.marks does not affect s2.marks.",
      },
      hudMetrics: [
        { label: "Class", value: "Student", accent: "blue" },
        { label: "Objects", value: `${instances.length}`, accent: "cyan" },
        { label: "self ->", value: "s2", accent: "emerald" },
      ],
      variables: [
        { name: "s1", value: `Student(${s1.name}, ${s1.marks})`, type: "Student", diff: "same" },
        { name: "s2", value: `Student(${s2.name}, ${s2.marks})`, type: "Student", diff: "add" },
      ],
      output: "",
      focusNodes: ["obj-1"],
      dataToken: { from: "blueprint", to: "obj-1", value: "s2" },
      sceneState: { objects: instances, activeObj: 1, school: "VTU" },
    },
    {
      index: 3,
      shortLabel: "Print marks",
      conceptBadge: "OUTPUT",
      title: "Read each student’s marks",
      explanation: "Both objects share one school, but each has its own name and marks. The two print calls show those individual values.",
      knExplanation: "s1 mathu s2 tham-thamma name mattu marks print maadutte.",
      activeLine: 6,
      codeSnippet: `print(s1.name, s1.marks)\nprint(s2.name, s2.marks)`,
      keyIdea: "Python checks instance.__dict__ first, then falls back to the class blueprint if an attribute isn't found on the object.",
      hudMetrics: [
        { label: "Objects", value: `${instances.length}`, accent: "cyan" },
        { label: "Shared", value: 'school="VTU"', accent: "amber" },
        { label: "Output", value: `${s1.name}, ${s2.name}`, accent: "emerald" },
      ],
      variables: [
        { name: "s1.marks", value: String(s1.marks), type: "int", diff: "same" },
        { name: "s2.marks", value: String(s2.marks), type: "int", diff: "same" },
      ],
      output: `${s1.name} ${s1.marks}\n${s2.name} ${s2.marks}`,
      focusNodes: ["obj-0", "obj-1", "terminal"],
      sceneState: { objects: instances, activeObj: null, showAll: true, school: "VTU" },
    },
  ];
}

/** Synthesize 6-10 rich visual steps for ANY curriculum lesson in ALL_LESSONS. */
function buildStepsForLesson(lesson: LessonItem): VisualStep[] {
  const kind = resolveSceneKind(lesson);

  if (lesson.slug === "d1-intro-python-execution") return buildIntroSteps();
  if (lesson.slug === "d1-variables-data-types") return buildVariablesSteps(10, 20);
  if (lesson.slug === "d1-conditional-statements") return buildConditionsSteps(75);
  if (lesson.slug === "d1-for-loops-range") return buildForLoopSteps(1, 6, 1);
  if (lesson.slug === "d2-lists") return buildListsSteps([10, 20, 30]);
  if (lesson.slug === "d2-functions-return") return buildFunctionsSteps(10, 20);
  if (lesson.slug === "d2-recursion") return buildRecursionSteps(4);
  if (lesson.slug === "d3-classes-objects" || lesson.slug === "d3-intro-oop") {
    return buildClassesObjectsSteps([
      { name: "Prajwal", marks: 90 },
      { name: "Rahul", marks: 85 },
    ]);
  }

  const lines = lesson.exampleCode.split("\n");
  const steps: VisualStep[] = [];
  const badgeForKind = (idx: number, total: number): string => {
    if (idx === 0) return "START";
    if (idx === total - 1) return "OUTPUT";
    const kMap: Record<VisualSceneKind, string> = {
      variables: "MEMORY",
      types: "CAST",
      operators: "EVALUATE",
      conditions: "CONDITION",
      "for-loop": "ITERATION",
      "while-loop": "CONDITION",
      "nested-loop": "GRID_STEP",
      numbers: "MATH_STEP",
      string: "SLICE",
      list: "ARRAY_OP",
      tuple: "IMMUTABLE",
      set: "SET_OP",
      dict: "KEY_VALUE",
      function: "CALL_STACK",
      recursion: "CALL_STACK",
      class: "OBJECT",
      inheritance: "MRO_LOOKUP",
      polymorphism: "DISPATCH",
      encapsulation: "VALIDATE",
      abstraction: "INTERFACE",
      exception: "EXCEPTION",
      modules: "IMPORT",
      file: "FILE_IO",
      search: "ALGORITHM",
      sort: "SWAP",
    };
    return kMap[kind] || "MEMORY";
  };

  // Combine lineByLine and dryRun cleanly into at least 6 deterministic steps
  const sourceItems = lesson.lineByLine.length > 0 ? lesson.lineByLine : lines.map((l) => ({ line: l, explanation: lesson.objective }));
  const totalEstimated = Math.max(6, Math.min(10, sourceItems.length + Math.min(3, lesson.dryRun.length) + 1));

  // Step 0: Setup & Problem statement
  steps.push({
    index: 0,
    shortLabel: "Start",
    conceptBadge: "START",
    title: `Explore ${lesson.topic}`,
    explanation: lesson.analogy,
    knExplanation: toKnEnglish(lesson.title, "MEMORY"),
    activeLine: 1,
    codeSnippet: lines.slice(0, Math.min(4, lines.length)).join("\n"),
    keyIdea: lesson.summary[0] || lesson.objective,
    hudMetrics: [
      { label: "Topic", value: lesson.topic, accent: "blue" },
      { label: "Visual", value: kind.toUpperCase(), accent: "cyan" },
      { label: "Lines", value: String(lines.length), accent: "violet" },
    ],
    variables: [],
    output: "",
    focusNodes: ["interpreter"],
    sceneState: { stepProgress: 0, phase: "start", dryRowIdx: -1 },
  });

  // Intermediate execution steps from lineByLine
  let runningOutput = "";
  sourceItems.forEach((item, idx) => {
    const matchedLineIdx = Math.max(
      1,
      lines.findIndex((l) => l.trim() === item.line.trim()) + 1 || Math.min(lines.length, idx + 1)
    );
    const badge = badgeForKind(steps.length, totalEstimated);
    const dry = lesson.dryRun[idx] || lesson.dryRun[lesson.dryRun.length - 1];
    if (dry?.output) {
      runningOutput = dry.output;
    }

    const parsedVars: VariableSnapshot[] = dry?.values
      ? dry.values
          .split(/[,;]/)
          .map((s) => s.trim())
          .filter((s) => s.includes("="))
          .slice(0, 4)
          .map((pair) => {
            const [k, ...rest] = pair.split("=");
            return {
              name: k.trim(),
              value: rest.join("=").trim(),
              type: "val",
              diff: idx === 0 ? "add" : "mod",
            };
          })
      : [];

    const insertPredict = idx === Math.floor(sourceItems.length / 2);

    steps.push({
      index: steps.length,
      shortLabel: item.line.trim().replace(/^def |^class |^for |^if /, "").slice(0, 14) || `Step ${steps.length + 1}`,
      conceptBadge: badge,
      title: `Line ${matchedLineIdx}: ${item.line.trim().slice(0, 46)}`,
      explanation: item.explanation,
      knExplanation: toKnEnglish(item.line.trim().slice(0, 28), badge),
      activeLine: matchedLineIdx,
      codeSnippet: item.line,
      keyIdea: lesson.summary[idx % Math.max(1, lesson.summary.length)] || lesson.objective,
      commonMistake: lesson.commonMistakes[idx % Math.max(1, lesson.commonMistakes.length)],
      hudMetrics: [
        { label: "Active Line", value: `Line ${matchedLineIdx}`, accent: "blue" },
        { label: "Phase", value: dry?.step || `Step ${idx + 1}`, accent: "cyan" },
        { label: dry?.condition ? "Condition" : "State", value: dry?.condition || dry?.values?.slice(0, 22) || "Executing", accent: "violet" },
      ],
      variables: parsedVars,
      output: runningOutput,
      focusNodes: [`stage-${idx}`],
      prediction: insertPredict
        ? {
            question: `Predict-the-output check:\n${lesson.predictOutput.code}`,
            options: lesson.predictOutput.options,
            correctIndex: lesson.predictOutput.correctIndex,
            hint: lesson.summary[0] || "Trace each variable carefully step by step.",
            explanation: lesson.predictOutput.explanation,
          }
        : undefined,
      sceneState: { stepProgress: idx + 1, phase: "trace", dryRowIdx: Math.min(idx, Math.max(0, lesson.dryRun.length - 1)) },
    });
  });

  // Add remaining dry-run trace states until we hit at least 6 rich steps
  let extraIdx = 0;
  while (steps.length < 5 && extraIdx < lesson.dryRun.length) {
    const dry = lesson.dryRun[extraIdx];
    if (dry.output) runningOutput = dry.output;
    steps.push({
      index: steps.length,
      shortLabel: dry.step.slice(0, 14),
      conceptBadge: badgeForKind(steps.length, 6),
      title: `${dry.step}: ${dry.values}`,
      explanation: `Dry-run trace state: ${dry.values}${dry.condition ? ` (check: ${dry.condition})` : ""}.`,
      knExplanation: toKnEnglish(dry.step, badgeForKind(steps.length, 6)),
      activeLine: Math.min(lines.length, extraIdx + 1),
      codeSnippet: lines[Math.min(lines.length - 1, extraIdx)] || lesson.syntax,
      keyIdea: lesson.summary[extraIdx % Math.max(1, lesson.summary.length)] || lesson.objective,
      hudMetrics: [
        { label: "Trace", value: dry.step, accent: "blue" },
        { label: "State", value: dry.values.slice(0, 24), accent: "cyan" },
        { label: "Output", value: dry.output || "—", accent: "emerald" },
      ],
      variables: [],
      output: runningOutput,
      focusNodes: [`dry-${extraIdx}`],
      sceneState: { stepProgress: steps.length, phase: "dry-run", dryRowIdx: extraIdx },
    });
    extraIdx++;
  }

  // Ensure minimum 6 steps if a short snippet had few lines
  if (steps.length < 5) {
    steps.push({
      index: steps.length,
      shortLabel: "Watch Pitfall",
      conceptBadge: "CHECK",
      title: "Avoid the most common beginner mistake",
      explanation: lesson.commonMistakes[0] || `Double check types and edge cases when writing ${lesson.topic}.`,
      knExplanation: `Ee thappu maadabedi: ${lesson.commonMistakes[0] || lesson.topic}`,
      activeLine: Math.max(1, lines.length - 1),
      codeSnippet: lesson.syntax,
      keyIdea: lesson.commonMistakes[0] || lesson.summary[0] || lesson.objective,
      commonMistake: lesson.commonMistakes[0],
      hudMetrics: [
        { label: "Focus", value: "Best Practice", accent: "amber" },
        { label: "Topic", value: lesson.topic, accent: "blue" },
      ],
      variables: [],
      output: runningOutput,
      focusNodes: ["pitfall"],
      sceneState: { stepProgress: steps.length, phase: "check", dryRowIdx: Math.max(0, lesson.dryRun.length - 1) },
    });
  }

  // Final Output / Summary step
  const finalDryOut = lesson.dryRun[lesson.dryRun.length - 1]?.output || runningOutput || "Execution complete";
  steps.push({
    index: steps.length,
    shortLabel: "Result",
    conceptBadge: "OUTPUT",
    title: `Execution finishes with clean output`,
    explanation: `All statements have completed. Summary takeaway: ${lesson.summary[lesson.summary.length - 1] || lesson.objective}`,
    knExplanation: `Program clean aagi finish aagide! Terminal output check maadi next problem try maadi.`,
    activeLine: lines.length,
    codeSnippet: lesson.exampleCode,
    keyIdea: lesson.summary[0] || lesson.objective,
    commonMistake: lesson.commonMistakes[0],
    hudMetrics: [
      { label: "Status", value: "Completed", accent: "emerald" },
      { label: "Steps", value: `${steps.length + 1}`, accent: "blue" },
      { label: "Output", value: finalDryOut.slice(0, 20), accent: "emerald" },
    ],
    variables: [],
    output: finalDryOut,
    focusNodes: ["terminal"],
    sceneState: { stepProgress: steps.length, phase: "done", dryRowIdx: Math.max(0, lesson.dryRun.length - 1) },
  });

  return steps.map((s, idx) => ({ ...s, index: idx }));
}

/** Use the same inputs for the diagram, editor and real Python trace. */
export function guidedCode(config: VisualLessonConfig, steps: VisualStep[] = config.steps): string {
  const last = steps[steps.length - 1];
  switch (config.slug) {
    case "d1-intro-python-execution":
    case "d1-variables-data-types":
      return steps[0].codeSnippet;
    case "d1-for-loops-range":
      return last.conceptBadge === "EXCEPTION" ? steps[0].codeSnippet : last.codeSnippet;
    case "d1-conditional-statements":
    case "d2-recursion":
      return last.codeSnippet;
    case "d2-functions-return":
      return steps[0].codeSnippet + "\n\n" + steps[1].codeSnippet + "\nprint(result)";
    case "d2-lists":
    case "d3-intro-oop":
    case "d3-classes-objects":
      return steps.map(step => step.codeSnippet).join("\n");
    default:
      return config.exampleCode;
  }
}

const VISUAL_LESSON_CACHE = new Map<string, VisualLessonConfig>();

export function getVisualLessonConfig(slugOrTopic: string): VisualLessonConfig | null {
  const lesson = resolveLessonByTopicOrSlug(slugOrTopic);
  if (!lesson) return null;

  const cached = VISUAL_LESSON_CACHE.get(lesson.slug);
  if (cached) return cached;

  const intro = lesson.slug === "d1-intro-python-execution";
  const steps = buildStepsForLesson(lesson);
  const cfg: VisualLessonConfig = {
    slug: lesson.slug,
    topicAlias: getTopicAlias(lesson.slug),
    day: lesson.day,
    order: lesson.order,
    title: intro ? "How Python Runs Your Code" : lesson.title,
    topic: lesson.topic,
    difficulty: getDifficultyForDay(lesson.day),
    estimatedMinutes: lesson.estimatedMinutes,
    objective: intro ? "Follow a single line of Python from a file to the screen." : lesson.objective,
    analogy: lesson.analogy,
    sceneKind: resolveSceneKind(lesson),
    exampleCode: intro || lesson.slug === "d1-variables-data-types" ? steps[0].codeSnippet : lesson.exampleCode,
    steps,
    objectivesChecklist: intro ? [
      "Recognise a Python file",
      "Understand the interpreter",
      "Display text with print()",
      "Write your own greeting",
    ] : [
      lesson.objective,
      ...lesson.summary.slice(0, 3),
    ],
    quickRevision: lesson.summary,
    lesson,
  };

  VISUAL_LESSON_CACHE.set(lesson.slug, cfg);
  return cfg;
}

export function getAllVisualLessonConfigs(): VisualLessonConfig[] {
  return ALL_LESSONS.map((l) => getVisualLessonConfig(l.slug)!);
}
