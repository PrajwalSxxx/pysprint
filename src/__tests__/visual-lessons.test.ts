import { describe, expect, it } from "vitest";
import { ALL_LESSONS } from "../lib/curriculum";
import {
  getAllVisualLessonConfigs,
  getVisualLessonConfig,
  resolveLessonByTopicOrSlug,
  buildVariablesSteps,
  buildIntroSteps,
  guidedCode,
  buildConditionsSteps,
  buildForLoopSteps,
  buildRecursionSteps,
  buildFunctionsSteps,
  buildListsSteps,
  buildClassesObjectsSteps,
  computePythonRange,
} from "../lib/visual-lessons";

describe("Visual Lesson Engine & Diagram State Transitions", () => {
  it("generates complete visual configurations for all 60 curriculum lessons", () => {
    const configs = getAllVisualLessonConfigs();
    expect(configs).toHaveLength(60);
    expect(ALL_LESSONS).toHaveLength(60);

    for (const cfg of configs) {
      expect(cfg.steps.length).toBeGreaterThanOrEqual(4);
      expect(cfg.objectivesChecklist.length).toBeGreaterThanOrEqual(1);
      cfg.steps.forEach((step, idx) => {
        expect(step.index).toBe(idx);
        expect(step.title.length).toBeGreaterThan(2);
        expect(step.explanation.length).toBeGreaterThan(5);
        expect(step.knExplanation.length).toBeGreaterThan(5);
        expect(step.hudMetrics.length).toBeGreaterThan(0);
      });
    }
  });

  it("resolves direct shareable URLs and flagship lesson paths cleanly", () => {
    const routes = [
      { topic: "variables", step: 1 },
      { topic: "for-loops", step: 3 },
      { topic: "recursion", step: 5 },
      { topic: "classes-and-objects", step: 2 },
    ];
    for (const r of routes) {
      const lesson = resolveLessonByTopicOrSlug(r.topic);
      expect(lesson).not.toBeNull();
      const cfg = getVisualLessonConfig(r.topic);
      expect(cfg).not.toBeNull();
      expect(cfg!.steps.length).toBeGreaterThanOrEqual(r.step);
    }
  });

  it("maintains direct-jump consistency (state at step k is deterministic)", () => {
    const cfgA = getVisualLessonConfig("for-loops")!;
    const cfgB = getVisualLessonConfig("d1-for-loops-range")!;
    expect(cfgA.steps[2]).toEqual(cfgB.steps[2]);
    expect(cfgA.steps[cfgA.steps.length - 1].output).toBe("15");
  });

  it("handles For Loop ascending, negative step, empty range, and zero-step ValueError", () => {
    expect(computePythonRange(1, 6, 1)).toEqual({ values: [1, 2, 3, 4, 5], error: null });
    expect(computePythonRange(5, 0, -1)).toEqual({ values: [5, 4, 3, 2, 1], error: null });
    expect(computePythonRange(5, 1, 1)).toEqual({ values: [], error: null });
    expect(computePythonRange(1, 6, 0).error).toContain("ValueError");

    const countdownSteps = buildForLoopSteps(5, 0, -1);
    expect(countdownSteps[countdownSteps.length - 1].output).toBe("15");

    const errSteps = buildForLoopSteps(1, 6, 0);
    expect(errSteps[errSteps.length - 1].conceptBadge).toBe("EXCEPTION");
  });

  it("simulates interactive sliders and user parameters accurately", () => {
    const vSteps = buildVariablesSteps(7, 13);
    expect(vSteps[vSteps.length - 1].output).toBe("20");

    expect(buildConditionsSteps(95).at(-1)!.output).toBe("A");
    expect(buildConditionsSteps(75).at(-1)!.output).toBe("B");
    expect(buildConditionsSteps(40).at(-1)!.output).toBe("C");

    const fSteps = buildFunctionsSteps(12, 8);
    expect(fSteps[fSteps.length - 1].output).toBe("20");

    const rSteps = buildRecursionSteps(4);
    expect(rSteps[rSteps.length - 1].output).toBe("24");

    const lSteps = buildListsSteps([5, 10, 20]);
    expect(lSteps.length).toBe(4);

    const oopSteps = buildClassesObjectsSteps([
      { name: "Prajwal", marks: 91 },
      { name: "Rahul", marks: 84 },
    ]);
    expect(oopSteps[oopSteps.length - 1].output).toContain("Prajwal 91");
  });
});

describe("Guided lesson workspace", () => {
  it("round trips every sidebar alias to its own lesson", () => {
    for (const lesson of getAllVisualLessonConfigs()) {
      expect(resolveLessonByTopicOrSlug(lesson.topicAlias)?.slug).toBe(lesson.slug);
    }
  });

  it("keeps the custom greeting, prediction and executable code in sync", () => {
    const greeting = 'She said "Hello!"';
    const steps = buildIntroSteps(greeting);
    const question = steps[2].prediction!;
    expect(question.options[question.correctIndex]).toBe(greeting);
    expect(steps[2].output).toBe("");
    expect(steps.at(-1)?.output).toBe(greeting);
    expect(guidedCode(getVisualLessonConfig("intro")!, steps)).toBe(`print(${JSON.stringify(greeting)})`);
  });

  it("uses complete examples and the selected inputs for live tracing", () => {
    const loops = getVisualLessonConfig("for-loops")!;
    expect(guidedCode(loops, buildForLoopSteps(5, 0, -1))).toContain("for i in range(5, 0, -1):");
    expect(guidedCode(loops)).toContain("print(total)");
    expect(guidedCode(loops, buildForLoopSteps(1, 4, 0))).toContain("range(1, 4, 0)");
    expect(guidedCode(getVisualLessonConfig("recursion")!, buildRecursionSteps(3))).toContain("print(factorial(3))");
    const steps = buildFunctionsSteps(4, 7, false);
    expect(steps.at(-1)?.output).toBe("11\nNone");
    expect(guidedCode(getVisualLessonConfig("functions")!, steps)).toContain("print(a + b)");
    expect(guidedCode(getVisualLessonConfig("conditions")!, buildConditionsSteps(92))).toContain("marks = 92");
  });
});
