import { describe, expect, it } from "vitest";
import { LiftRecord } from "../../types/lifts";
import {
  describeBasis,
  describeEstimate,
  describePlan,
  findMaxForReps,
  formatClock,
  formatRest,
} from "./workoutMaths";

const record = (id: string, weight: number, reps?: number): LiftRecord => ({
  id,
  liftId: "squat",
  liftName: "Squat",
  liftSlug: "squat",
  userId: "me",
  weight,
  reps,
  date: "2026-12-01",
  isMax: false,
});

const records = [
  record("a", 150, 1),
  record("b", 140, 3),
  record("c", 120, 5),
  record("d", 95, 8),
  record("e", 200), // no reps: never counts (LIV-M4)
];

describe("findMaxForReps", () => {
  it("uses the max for the chosen reps", () => {
    expect(findMaxForReps(records, 5)).toEqual({ isEstimated: false, reps: 5, max: 120 });
  });

  it("counts a set towards every lower number of reps (LIV-M2)", () => {
    expect(findMaxForReps(records, 4)).toEqual({ isEstimated: false, reps: 4, max: 120 });
    expect(findMaxForReps(records, 2)).toEqual({ isEstimated: false, reps: 2, max: 140 });
  });

  it("estimates above the most reps logged, from the highest-rep max", () => {
    expect(findMaxForReps(records, 10)).toEqual({
      isEstimated: true,
      reps: 10,
      max: 90.25,
      fromReps: 8,
      fromWeight: 95,
    });
  });

  it("has no max when no set has reps", () => {
    expect(findMaxForReps([record("x", 100)], 5)).toBeNull();
  });
});

describe("words", () => {
  it("describes the max it used", () => {
    expect(describeBasis({ isEstimated: false, reps: 5, max: 120 }, 80)).toBe(
      "80% of your 5-rep max, 120 kg"
    );
  });

  it("says when the max is estimated", () => {
    const basis = findMaxForReps(records, 10)!;
    expect(describeBasis(basis, 80)).toBe("80% of your estimated 10-rep max, 90.25 kg");
    expect(describeEstimate(basis)).toBe(
      "You have not logged 10 reps yet. This is estimated from your 8-rep max of 95 kg."
    );
  });

  it("formats rest and the clock", () => {
    expect(formatRest(45)).toBe("45 s");
    expect(formatRest(120)).toBe("2 min");
    expect(formatRest(150)).toBe("2 min 30 s");
    expect(formatClock(65)).toBe("1:05");
  });

  it("describes a plan", () => {
    expect(describePlan({ sets: 1, reps: 5, percent: 80, restSeconds: 90 })).toBe(
      "1 set of 5 at 80% of your 5-rep max, with 1 min 30 s rest."
    );
  });
});
