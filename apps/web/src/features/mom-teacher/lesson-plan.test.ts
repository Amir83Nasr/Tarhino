import { describe, expect, it } from "bun:test";

import {
  DEFAULT_DURATION_MINUTES,
  distributeMinutes,
  DURATION_OPTIONS,
  generateLessonPlan,
  getLessonSteps,
  getSubjectName,
  getSubjectTopics,
  LESSON_SEGMENTS,
} from "./lesson-plan";
import { SUBJECTS } from "./types";

function sumMinutes(minutes: Record<string, number>): number {
  return Object.values(minutes).reduce((sum, value) => sum + value, 0);
}

describe("distributeMinutes", () => {
  it("splits a 15-minute lesson into the authored weights", () => {
    expect(distributeMinutes(15)).toEqual({
      opening: 3,
      presentation: 5,
      activity: 4,
      closing: 2,
      assessment: 1,
    });
  });

  it("always sums to the total with at least one minute per step", () => {
    for (const total of [...DURATION_OPTIONS, 5, 12, 45, 120]) {
      const minutes = distributeMinutes(total);
      expect(sumMinutes(minutes)).toBe(total);
      for (const segment of LESSON_SEGMENTS) {
        expect(minutes[segment.id]).toBeGreaterThanOrEqual(1);
      }
    }
  });

  it("clamps invalid durations to a safe range", () => {
    expect(sumMinutes(distributeMinutes(Number.NaN))).toBe(DEFAULT_DURATION_MINUTES);
    expect(sumMinutes(distributeMinutes(1))).toBe(5);
    expect(sumMinutes(distributeMinutes(999))).toBe(120);
  });
});

describe("generateLessonPlan", () => {
  it("produces a complete 15-minute draft for every subject", () => {
    for (const subject of SUBJECTS) {
      const plan = generateLessonPlan({ subjectId: subject.id, topic: "کسرها" });
      expect(plan.subjectId).toBe(subject.id);
      expect(plan.topic).toBe("کسرها");
      expect(plan.durationMinutes).toBe(15);
      expect(plan.objectives).toContain("کسرها");
      expect(plan.materials.length).toBeGreaterThan(0);
      expect(plan.opening).toContain("کسرها");
      expect(plan.presentation).toContain("کسرها");
      expect(plan.activity).toContain("کسرها");
      expect(plan.closing).toContain("کسرها");
      expect(plan.assessment).toContain("کسرها");

      const steps = getLessonSteps(plan);
      expect(steps).toHaveLength(LESSON_SEGMENTS.length);
      expect(steps.reduce((sum, step) => sum + step.minutes, 0)).toBe(15);
    }
  });

  it("normalizes topics, falls back to a suggestion, and honors duration", () => {
    const fallback = generateLessonPlan({ subjectId: "farsi", topic: "   " });
    expect(fallback.topic).toBe(getSubjectTopics("farsi")[0] ?? "");
    expect(generateLessonPlan({ subjectId: "math", topic: "  محیط   و مساحت " }).topic).toBe(
      "محیط و مساحت",
    );
    expect(
      generateLessonPlan({ subjectId: "science", topic: "نور", durationMinutes: 20 })
        .durationMinutes,
    ).toBe(20);
    expect(
      generateLessonPlan({ subjectId: "science", topic: "نور", durationMinutes: 2 })
        .durationMinutes,
    ).toBe(5);
  });

  it("has suggestions and display names for every subject", () => {
    for (const subject of SUBJECTS) {
      expect(getSubjectTopics(subject.id).length).toBeGreaterThan(0);
      expect(getSubjectName(subject.id)).toBe(subject.name);
    }
  });
});
