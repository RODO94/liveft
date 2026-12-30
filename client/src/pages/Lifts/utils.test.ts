import { describe, expect, it } from "vitest";
import {
  describeLiftDeletion,
  keepChartMonths,
  pickLabelledPoints,
  pluraliseLiftName,
} from "./utils";

describe("pluraliseLiftName", () => {
  it("adds es to names ending in s", () => {
    expect(pluraliseLiftName("Bench press")).toBe("bench presses");
  });

  it("adds s to other names", () => {
    expect(pluraliseLiftName("Squat")).toBe("squats");
    expect(pluraliseLiftName("Deadlift")).toBe("deadlifts");
  });
});

describe("describeLiftDeletion (MSG-04)", () => {
  it("names the sets and the target, and says it cannot be undone", () => {
    expect(describeLiftDeletion("Squat", 3, true)).toEqual({
      title: "Delete squat?",
      message: "Its 3 sets and your target will be deleted. You cannot undo this.",
    });
  });

  it("leaves out the target when there is none", () => {
    expect(describeLiftDeletion("Squat", 3, false).message).toBe(
      "Its 3 sets will be deleted. You cannot undo this."
    );
  });

  it("says 1 set, not 1 sets", () => {
    expect(describeLiftDeletion("Squat", 1, false).message).toBe(
      "Its 1 set will be deleted. You cannot undo this."
    );
  });

  it("names only the target when every set is gone", () => {
    expect(describeLiftDeletion("Squat", 0, true).message).toBe(
      "Your target for it will be deleted. You cannot undo this."
    );
  });

  it("still warns when nothing is logged", () => {
    expect(describeLiftDeletion("Squat", 0, false).message).toBe(
      "Nothing is logged for it. You cannot undo this."
    );
  });
});

describe("keepChartMonths", () => {
  const months = (list: string[]) => list.map((month) => ({ month, weight: 100 }));

  it("keeps the latest month and the 11 before it", () => {
    const kept = keepChartMonths(
      months(["2025-11", "2025-12", "2026-01", "2026-06", "2026-12"])
    );
    expect(kept.map((best) => best.month)).toEqual(["2026-01", "2026-06", "2026-12"]);
  });

  it("keeps everything inside a year", () => {
    expect(keepChartMonths(months(["2026-10", "2026-11"]))).toHaveLength(2);
  });
});

describe("pickLabelledPoints", () => {
  const spaced = (weights: number[]) =>
    weights.map((weight, index) => ({ x: index * 40, weight }));

  it("labels the first, highest and latest points", () => {
    expect(pickLabelledPoints(spaced([100, 110, 140, 120, 115, 118, 125, 130]), 60)).toEqual([0, 2, 7]);
  });

  it("labels a point once when it is both highest and latest", () => {
    expect(pickLabelledPoints(spaced([100, 110, 120, 130]), 60)).toEqual([0, 3]);
  });

  it("leaves out a label that would crowd the latest", () => {
    expect(pickLabelledPoints(spaced([100, 105, 110, 115, 140, 120]), 60)).toEqual([0, 5]);
  });
});
