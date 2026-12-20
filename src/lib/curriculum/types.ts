import type { Difficulty, ProblemTier } from "../types";

export interface LessonDryRunRow {
  step: string;
  values: string;
  condition?: string;
  output?: string;
}

export interface LessonItem {
  slug: string;
  day: 1 | 2 | 3 | 4 | 5;
  order: number;
  title: string;
  topic: string;
  estimatedMinutes: number;
  objective: string;
  explanation: string;
  analogy: string;
  syntax: string;
  exampleCode: string;
  exampleInput?: string;
  visualType:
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
  lineByLine: Array<{ line: string; explanation: string }>;
  dryRun: LessonDryRunRow[];
  predictOutput: {
    code: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
  playgroundCode: string;
  commonMistakes: string[];
  interviewQuestion: {
    q: string;
    a: string;
  };
  practiceSlug: string;
  summary: string[];
}

export interface TestCase {
  input: string;
  expected: string;
  hidden?: boolean;
  explanation?: string;
}

export interface ProblemItem {
  slug: string;
  day: 1 | 2 | 3 | 4 | 5;
  order: number;
  title: string;
  topic: string;
  difficulty: Difficulty;
  tier: ProblemTier;
  statement: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string;
  starterCode: string;
  solution: string;
  tests: TestCase[];
  hints: [string, string, string, string];
  editorial: string;
  timeComplexity: string;
  spaceComplexity: string;
  alternativeApproach?: string;
}

export interface McqItem {
  id: string;
  day: 1 | 2 | 3 | 4 | 5;
  topic: string;
  question: string;
  code?: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface OutputQuestionItem {
  id: string;
  day: 1 | 2 | 3 | 4 | 5;
  topic: string;
  code: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface DebuggingItem {
  slug: string;
  day: 1 | 2 | 3 | 4 | 5;
  title: string;
  errorCategory: string;
  description: string;
  expectedBehaviour: string;
  brokenCode: string;
  fixedCode: string;
  stdin: string;
  expectedOutput: string;
  hint: string;
  explanation: string;
}

export interface AssessmentItem {
  slug: string;
  title: string;
  kind: "daily" | "mock";
  day?: 1 | 2 | 3 | 4 | 5;
  description: string;
  durationMinutes: number;
  passingScore: number;
  mcqIds: string[];
  outputIds: string[];
  debugSlugs: string[];
  problemSlugs: string[];
}

export interface ProjectItem {
  slug: string;
  day?: 1 | 2 | 3 | 4 | 5;
  title: string;
  kind: "guided" | "optional";
  difficulty: Difficulty;
  estimatedHours: string;
  problemStatement: string;
  realWorldUseCase: string;
  concepts: string[];
  requirements: string[];
  expectedOutput: string;
  starterCode: string;
  referenceCode: string;
  sampleInput: string;
  milestones: Array<{ id: string; title: string; checkHint: string }>;
  hints: string[];
  challenges: string[];
}

export interface InterviewQA {
  id: string;
  category: string;
  difficulty: Difficulty;
  question: string;
  answer: string;
  codeExample?: string;
}

export interface DayMeta {
  day: 1 | 2 | 3 | 4 | 5;
  title: string;
  shortTitle: string;
  goal: string;
  estimatedHours: string;
  projectSlug: string;
  assessmentSlug: string;
}

export const DAY_METADATA: DayMeta[] = [
  {
    day: 1,
    title: "Python Fundamentals and Logic",
    shortTitle: "Fundamentals & Logic",
    goal: "Understand Python syntax, loops, conditionals, and build strong number-based problem-solving logic.",
    estimatedHours: "4–5 hrs",
    projectSlug: "interactive-calculator",
    assessmentSlug: "day-1-assessment",
  },
  {
    day: 2,
    title: "Strings, Data Structures and Functions",
    shortTitle: "Data Structures & Functions",
    goal: "Organise, manipulate, and process real data using strings, lists, tuples, sets, dicts, functions, and recursion.",
    estimatedHours: "4–5 hrs",
    projectSlug: "student-marks-analyser",
    assessmentSlug: "day-2-assessment",
  },
  {
    day: 3,
    title: "Object-Oriented Programming",
    shortTitle: "OOP Mastery",
    goal: "Model real-world systems using classes, objects, constructors, inheritance, polymorphism, encapsulation, and abstraction.",
    estimatedHours: "4–5 hrs",
    projectSlug: "library-management-system",
    assessmentSlug: "day-3-assessment",
  },
  {
    day: 4,
    title: "Exceptions, Modules and Problem-Solving",
    shortTitle: "Exceptions & Algorithms",
    goal: "Write reliable, reusable programs with exception handling, modules, JSON files, searching, sorting, and patterns.",
    estimatedHours: "4–5 hrs",
    projectSlug: "task-management-system",
    assessmentSlug: "day-4-assessment",
  },
  {
    day: 5,
    title: "Complete Revision and Coding Mastery",
    shortTitle: "Revision & Mastery",
    goal: "Combine every concept to debug, optimise, and solve unfamiliar interview problems independently.",
    estimatedHours: "4–5 hrs",
    projectSlug: "student-management-system",
    assessmentSlug: "day-5-assessment",
  },
];
