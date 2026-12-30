import { describe, expect, it } from "vitest";
import { LiftRecord } from "../types/lifts";
import {
  describeCelebration,
  describeMaxHint,
  findCelebration,
  findBeatenMaxes,
  findMonthlyBests,
  formatBeatenReps,
  findHeaviestMax,
  findRepMaxes,
  findRepsError,
  findWeightError,
  isRepMax,
  roundToQuarterKg,
  weightForPercent,
} from "./liftMaths";

const record = (
  id: string,
  weight: number,
  reps: number | undefined,
  date: string
): LiftRecord => ({
  id,
  weight,
  reps,
  date,
  liftId: "squat",
  liftName: "Squat",
  liftSlug: "squat",
  userId: "u1",
  isMax: false,
});

describe("rounding (LIV-W2)", () => {
  it("rounds to the nearest 0.25 kg", () => {
    expect(roundToQuarterKg(82.1)).toBe(82);
    expect(roundToQuarterKg(82.13)).toBe(82.25);
    expect(roundToQuarterKg(82.4)).toBe(82.5);
  });

  it("rounds a percentage of a max", () => {
    expect(weightForPercent(145, 80)).toBe(116);
    expect(weightForPercent(112.5, 85)).toBe(95.75);
    expect(weightForPercent(100, 0)).toBe(0);
  });
});

describe("weight input (LIV-W1, LIV-W3)", () => {
  it("accepts quarter steps", () => {
    ["82", "82.25", "82.5", "82.75"].forEach((text) =>
      expect(findWeightError(text)).toBeNull()
    );
  });

  it("rejects other values instead of rounding them", () => {
    expect(findWeightError("82.3")).toContain("steps of 0.25");
    expect(findWeightError("0")).toContain("above 0");
    expect(findWeightError("")).toContain("above 0");
  });
});

describe("reps input (LIV-M4)", () => {
  it("requires a whole number above 0", () => {
    expect(findRepsError("5")).toBeNull();
    expect(findRepsError("")).not.toBeNull();
    expect(findRepsError("0")).not.toBeNull();
    expect(findRepsError("2.5")).not.toBeNull();
  });
});

describe("findHeaviestMax", () => {
  it("picks the heaviest weight, and the most reps on a tie", () => {
    const repMaxes = findRepMaxes([
      record("a", 145, 5, "2026-10-30"),
      record("b", 130, 3, "2026-12-22"),
      record("c", 150, 1, "2026-09-20"),
      record("e", 150, 2, "2026-08-01"),
    ]);
    const heaviest = findHeaviestMax(repMaxes);
    expect(heaviest?.reps).toBe(2);
    expect(heaviest?.record.weight).toBe(150);
  });

  it("is undefined when no set has reps", () => {
    expect(findHeaviestMax([])).toBeUndefined();
  });
});

describe("findRepMaxes (LIV-M1, LIV-M2, LIV-M4)", () => {
  const records = [
    record("a", 145, 5, "2026-10-30"),
    record("b", 130, 3, "2026-10-22"),
    record("c", 150, 1, "2026-12-20"),
    record("d", 100, undefined, "2026-12-25"),
  ];

  it("keeps one max per number of reps, lowest reps first", () => {
    expect(findRepMaxes(records).map((max) => max.reps)).toEqual([1, 3, 5]);
  });

  it("counts a set towards its own reps and every lower number", () => {
    const byReps = Object.fromEntries(
      findRepMaxes(records).map((max) => [max.reps, max.record.weight])
    );
    expect(byReps).toEqual({ 1: 150, 3: 145, 5: 145 });
  });

  it("ignores records without reps", () => {
    expect(findRepMaxes([record("d", 100, undefined, "2026-12-25")])).toEqual([]);
  });

  it("marks only a record's own reps max", () => {
    const maxes = findRepMaxes(records);
    expect(isRepMax(records[0], maxes)).toBe(true);
    expect(isRepMax(records[1], maxes)).toBe(false);
  });

  it("prefers the newest record on a tie", () => {
    const tied = [record("old", 100, 5, "2026-01-01"), record("new", 100, 5, "2026-02-01")];
    expect(findRepMaxes(tied)[0].record.id).toBe("new");
  });
});

describe("findMonthlyBests", () => {
  it("takes the heaviest qualifying set each month", () => {
    const records = [
      record("a", 120, 5, "2026-11-05"),
      record("b", 130, 3, "2026-11-20"),
      record("c", 110, 5, "2026-12-02"),
    ];
    expect(findMonthlyBests(records, 5)).toEqual([
      { month: "2026-11", weight: 120 },
      { month: "2026-12", weight: 110 },
    ]);
    expect(findMonthlyBests(records, 3)[0]).toEqual({ month: "2026-11", weight: 130 });
  });
});

describe("findBeatenMaxes (LIV-M5)", () => {
  const records = [record("a", 145, 5, "2026-10-30"), record("b", 150, 1, "2026-12-20")];

  it("lists the rep counts a heavier set would take", () => {
    expect(findBeatenMaxes(records, 5, 147.5)).toEqual([5]);
  });

  it("is empty when nothing is beaten", () => {
    expect(findBeatenMaxes(records, 5, 140)).toEqual([]);
  });

  it("counts a first set at new reps", () => {
    expect(findBeatenMaxes(records, 8, 100)).toEqual([8]);
  });

  it("formats one count by its own number", () => {
    expect(formatBeatenReps([1])).toBe("1 rep");
    expect(formatBeatenReps([5])).toBe("5 reps");
  });

  it("joins several counts", () => {
    expect(formatBeatenReps([1, 5])).toBe("1 and 5 reps");
    expect(formatBeatenReps([1, 3, 5])).toBe("1, 3 and 5 reps");
  });
});

describe("describeMaxHint (LIV-M5)", () => {
  const records = [record("a", 145, 5, "2026-10-30"), record("b", 150, 1, "2026-12-20")];

  it("says when it is the first set", () => {
    expect(describeMaxHint([], "Squat", "100", "5").text).toBe("This will be your first squat");
  });

  it("asks for reps first", () => {
    expect(describeMaxHint(records, "Squat", "100", "").text).toBe("Enter your reps to see your max");
  });

  it("says when a set is a new max, and by how much", () => {
    expect(describeMaxHint(records, "Squat", "147.5", "5")).toEqual({
      text: "New 5-rep max, up 2.5 kg",
      isNewMax: true,
    });
  });

  it("states the current max otherwise", () => {
    expect(describeMaxHint(records, "Squat", "100", "5").text).toBe("Your 5-rep max is 145 kg");
    expect(describeMaxHint(records, "Squat", "", "8").text).toBe("No 8-rep max yet");
    expect(describeMaxHint(records, "Squat", "100", "8").text).toBe("New 8-rep max");
  });

  it("does not call an unusable weight a max", () => {
    expect(describeMaxHint(records, "Squat", "200.3", "5").isNewMax).toBe(false);
  });
});

describe("findCelebration (LIV-A2, LIV-A4, LIV-A5)", () => {
  const records = [record("a", 145, 5, "2026-10-30"), record("b", 150, 1, "2026-12-20")];

  it("marks the first set of a new lift", () => {
    expect(findCelebration([], 100, 5)).toEqual({ kind: "new", reps: 5 });
  });

  it("marks a new max with how far it went up", () => {
    expect(findCelebration(records, 147.5, 5)).toEqual({ kind: "max", reps: 5, gains: [{ reps: 5, gain: 2.5 }] });
  });

  it("marks a first max at new reps without a gain", () => {
    expect(findCelebration(records, 100, 8)).toEqual({ kind: "max", reps: 8, gains: [{ reps: 8, gain: null }] });
  });

  it("names the gain for every rep count it beats (LIV-M2)", () => {
    const three = [...records, record("c", 140, 3, "2026-11-10")];
    expect(findCelebration(three, 152.5, 5)).toEqual({
      kind: "max",
      reps: 5,
      gains: [
        { reps: 5, gain: 7.5 },
        { reps: 3, gain: 7.5 },
        { reps: 1, gain: 2.5 },
      ],
    });
  });

  it("gives an ordinary set nothing", () => {
    expect(findCelebration(records, 140, 5)).toBeNull();
    expect(findCelebration(records, 145, 5)).toBeNull();
  });

  it("counts a heavier set at lower reps against higher reps (LIV-M2)", () => {
    expect(findCelebration(records, 148, 3)).toEqual({ kind: "max", reps: 3, gains: [{ reps: 3, gain: 3 }] });
  });
});

describe("describeCelebration", () => {
  it("says how much a max went up", () => {
    expect(describeCelebration({ kind: "max", reps: 5, gains: [{ reps: 5, gain: 2.5 }] })).toBe("Up 2.5 kg on your last best.");
  });

  it("says a new lift is a starting point", () => {
    expect(describeCelebration({ kind: "new", reps: 5 })).toBe("This is your starting point.");
  });

  it("gives each rep count its own gain", () => {
    const gains = [
      { reps: 5, gain: 32.5 },
      { reps: 3, gain: 7.5 },
      { reps: 1, gain: 2.5 },
    ];
    expect(describeCelebration({ kind: "max", reps: 5, gains })).toBe(
      "Up 32.5 kg for 5 reps, 7.5 kg for 3 reps and 2.5 kg for 1 rep."
    );
  });

  it("names first maxes apart from gains", () => {
    const gains = [
      { reps: 8, gain: null },
      { reps: 5, gain: 2.5 },
    ];
    expect(describeCelebration({ kind: "max", reps: 8, gains })).toBe(
      "Your first 8-rep max. Up 2.5 kg for 5 reps."
    );
  });

  it("names a first max at new reps", () => {
    expect(describeCelebration({ kind: "max", reps: 8, gains: [{ reps: 8, gain: null }] })).toBe("Your first 8-rep max.");
  });
});
