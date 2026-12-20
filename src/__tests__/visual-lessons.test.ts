import { describe, expect, it } from "vitest";
import { ALL_LESSONS } from "../lib/curriculum";
import {
  getAllVisualLessonConfigs,
  getVisualLessonConfig,
  resolveLessonByTopicOrSlug,
  buildVariablesSteps,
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
