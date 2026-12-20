export type ThemeMode = "light" | "dark";
export type Difficulty = "Easy" | "Medium" | "Hard";
export type ProblemTier = "essential" | "practice" | "challenge";

export interface UserProfile {
  id: string;
  email: string | null;
  displayName: string;
  avatar: string;
  avatarColor: string;
  isGuest: boolean;
  pythonLevel: string;
  learningGoal: string;
  dailyStudyHours: number;
  studyMode: string;
  onboardingCompleted: boolean;
  xp: number;
  streakDays: number;
  longestStreak: number;
  lastActiveDate: string | null;
  theme: ThemeMode;
  reducedMotion: boolean;
  createdAt: string;
}

export interface TraceFrame {
  step: number;
  line: number;
  event: "line" | "call" | "return" | "exception";
  funcName: string;
  locals: Record<string, TraceValue>;
  globals: Record<string, TraceValue>;
  callStack: Array<{ func: string; line: number; args: Record<string, TraceValue> }>;
  stdout: string;
  explanation: string;
  exception?: { type: string; message: string } | null;
}

export type TraceValue =
  | { type: "int" | "float" | "bool" | "NoneType"; repr: string; value: unknown }
  | { type: "str"; repr: string; value: string }
  | { type: "list" | "tuple" | "set"; repr: string; items: string[] }
  | { type: "dict"; repr: string; entries: Array<{ key: string; value: string }> }
  | {
      type: "object";
      className: string;
      id: string;
      repr: string;
      attrs: Record<string, string>;
      classAttrs?: Record<string, string>;
      bases?: string[];
    }
  | { type: "class"; className: string; repr: string; classAttrs: Record<string, string>; bases: string[] }
  | { type: "other"; className: string; repr: string };

export interface PythonRunResult {
  stdout: string;
  stderr: string;
  errorType: string | null;
  errorMessage: string | null;
  errorLine: number | null;
  runtimeMs: number;
  timedOut: boolean;
  truncated: boolean;
}

export interface PythonTraceResult extends PythonRunResult {
  frames: TraceFrame[];
  traceTruncated: boolean;
  unsupportedReason?: string | null;
}

export interface TestCaseResult {
  index: number;
  input: string;
  expected: string;
  actual: string;
  passed: boolean;
  hidden?: boolean;
  error?: string | null;
  runtimeMs: number;
}
