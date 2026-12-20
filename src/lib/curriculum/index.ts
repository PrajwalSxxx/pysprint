import { DAY1_LESSONS } from "./day1-lessons";
import { DAY2_LESSONS } from "./day2-lessons";
import { DAY3_LESSONS } from "./day3-lessons";
import { DAY4_LESSONS } from "./day4-lessons";
import { DAY5_LESSONS } from "./day5-lessons";
import { DAY1_PROBLEMS } from "./problems-day1";
import { DAY2_PROBLEMS } from "./problems-day2";
import { DAY3_PROBLEMS } from "./problems-day3";
import { DAY4_PROBLEMS } from "./problems-day4";
import { DAY5_PROBLEMS } from "./problems-day5";
import { MCQS } from "./mcqs";
import { OUTPUT_QUESTIONS } from "./output-questions";
import { DEBUGGING_CHALLENGES } from "./debugging";
import { ASSESSMENTS } from "./assessments";
import { PROJECTS } from "./projects";
import { INTERVIEW_QAS, CHEAT_SHEETS } from "./interview";
import { VISUAL_MODULES } from "./visual-modules";
import { DAY_METADATA } from "./types";

export * from "./types";
export {
  DAY_METADATA,
  MCQS,
  OUTPUT_QUESTIONS,
  DEBUGGING_CHALLENGES,
  ASSESSMENTS,
  PROJECTS,
  INTERVIEW_QAS,
  CHEAT_SHEETS,
  VISUAL_MODULES,
};

export const ALL_LESSONS = [
  ...DAY1_LESSONS,
  ...DAY2_LESSONS,
  ...DAY3_LESSONS,
  ...DAY4_LESSONS,
  ...DAY5_LESSONS,
];

export const ALL_PROBLEMS = [
  ...DAY1_PROBLEMS,
  ...DAY2_PROBLEMS,
  ...DAY3_PROBLEMS,
  ...DAY4_PROBLEMS,
  ...DAY5_PROBLEMS,
];

export function getLessonBySlug(slug: string) {
  return ALL_LESSONS.find((l) => l.slug === slug) || null;
}

export function getLessonsByDay(day: number) {
  return ALL_LESSONS.filter((l) => l.day === day).sort((a, b) => a.order - b.order);
}

export function getProblemBySlug(slug: string) {
  return ALL_PROBLEMS.find((p) => p.slug === slug) || null;
}

export function getProblemsByDay(day: number) {
  return ALL_PROBLEMS.filter((p) => p.day === day).sort((a, b) => a.order - b.order);
}

export function getDebuggingBySlug(slug: string) {
  return DEBUGGING_CHALLENGES.find((d) => d.slug === slug) || null;
}

export function getAssessmentBySlug(slug: string) {
  return ASSESSMENTS.find((a) => a.slug === slug) || null;
}

export function getProjectBySlug(slug: string) {
  return PROJECTS.find((p) => p.slug === slug) || null;
}

export function getDailyChallengeProblem() {
  const dayIndex = Math.floor(Date.now() / 86400000) % ALL_PROBLEMS.length;
  return ALL_PROBLEMS[dayIndex];
}

export function getMcqById(id: string) {
  return MCQS.find((m) => m.id === id) || null;
}

export function getOutputById(id: string) {
  return OUTPUT_QUESTIONS.find((o) => o.id === id) || null;
}

export const CURRICULUM_STATS = {
  lessons: ALL_LESSONS.length,
  problems: ALL_PROBLEMS.length,
  essentialProblems: ALL_PROBLEMS.filter((p) => p.tier === "essential").length,
  practiceProblems: ALL_PROBLEMS.filter((p) => p.tier === "practice").length,
  challengeProblems: ALL_PROBLEMS.filter((p) => p.tier === "challenge").length,
  mcqs: MCQS.length,
  outputQuestions: OUTPUT_QUESTIONS.length,
  debuggingChallenges: DEBUGGING_CHALLENGES.length,
  assessments: ASSESSMENTS.length,
  guidedProjects: PROJECTS.filter((p) => p.kind === "guided").length,
  optionalProjects: PROJECTS.filter((p) => p.kind === "optional").length,
  interviewQAs: INTERVIEW_QAS.length,
  visualModules: VISUAL_MODULES.length,
};
