import { describe, expect, it } from "vitest";
import {
  ALL_LESSONS,
  ALL_PROBLEMS,
  MCQS,
  OUTPUT_QUESTIONS,
  DEBUGGING_CHALLENGES,
  ASSESSMENTS,
  PROJECTS,
  INTERVIEW_QAS,
  VISUAL_MODULES,
} from "@/lib/curriculum";
import { normalizeOutput, generateInviteCode } from "@/lib/utils";
import { generateTutorReply } from "@/lib/ai-tutor-engine";

describe("PySprint curriculum completeness", () => {
  it("contains exactly 60 complete lessons (12 per day)", () => {
    expect(ALL_LESSONS.length).toBe(60);
    for (let day = 1; day <= 5; day++) {
      expect(ALL_LESSONS.filter((l) => l.day === day).length).toBe(12);
    }
    const slugs = new Set(ALL_LESSONS.map((l) => l.slug));
    expect(slugs.size).toBe(60);
  });

  it("contains exactly 150 unique programming problems (30 per day)", () => {
    expect(ALL_PROBLEMS.length).toBe(150);
    for (let day = 1; day <= 5; day++) {
      expect(ALL_PROBLEMS.filter((p) => p.day === day).length).toBe(30);
    }
    const slugs = new Set(ALL_PROBLEMS.map((p) => p.slug));
    expect(slugs.size).toBe(150);
    for (const p of ALL_PROBLEMS) {
      expect(p.tests.length).toBeGreaterThanOrEqual(3);
      expect(p.hints.length).toBe(4);
    }
  });

  it("contains 100 MCQs, 50 output questions, 30 debugging bugs, 8 assessments, 10 projects, 100 interview Q&As, 24 visual modules", () => {
    expect(MCQS.length).toBe(100);
    expect(OUTPUT_QUESTIONS.length).toBe(50);
    expect(DEBUGGING_CHALLENGES.length).toBe(30);
    expect(ASSESSMENTS.length).toBe(8);
    expect(PROJECTS.filter((p) => p.kind === "guided").length).toBe(5);
    expect(PROJECTS.filter((p) => p.kind === "optional").length).toBe(5);
    expect(INTERVIEW_QAS.length).toBe(100);
    expect(VISUAL_MODULES.length).toBe(24);
  });

  it("references valid IDs across every assessment", () => {
    const mcqIds = new Set(MCQS.map((m) => m.id));
    const outIds = new Set(OUTPUT_QUESTIONS.map((o) => o.id));
    const dbgSlugs = new Set(DEBUGGING_CHALLENGES.map((d) => d.slug));
    const probSlugs = new Set(ALL_PROBLEMS.map((p) => p.slug));

    for (const a of ASSESSMENTS) {
      a.mcqIds.forEach((id) => expect(mcqIds.has(id)).toBe(true));
      a.outputIds.forEach((id) => expect(outIds.has(id)).toBe(true));
      a.debugSlugs.forEach((s) => expect(dbgSlugs.has(s)).toBe(true));
      a.problemSlugs.forEach((s) => expect(probSlugs.has(s)).toBe(true));
    }
  });
});

describe("Core utilities & offline AI tutor", () => {
  it("normalizes CRLF and trailing whitespace accurately", () => {
    expect(normalizeOutput("hello  \r\nworld \n\n")).toBe("hello\nworld");
  });

  it("generates PY- prefixed invite codes", () => {
    expect(generateInviteCode()).toMatch(/^PY-[A-Z0-9]{6}$/);
  });

  it("explains common Python errors via offline tutor fallback", async () => {
    const res = await generateTutorReply(
      [{ role: "user", content: "Why am I getting KeyError?" }],
      { error: "KeyError: 'name'" }
    );
    expect(res.provider).toBe("local");
    expect(res.reply).toContain("KeyError");
  });
});
