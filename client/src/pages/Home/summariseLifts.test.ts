import dayjs from "dayjs";
import { describe, expect, it } from "vitest";
import { LiftRecord, UserLiftTarget } from "../../types/lifts";
import { summariseLifts, summariseTarget } from "./summariseLifts";

const record = (
  id: string,
  liftName: string,
  weight: number,
  reps: number | undefined,
  date: string
): LiftRecord => ({
  id,
  weight,
  reps,
  date,
  liftId: liftName.toLowerCase(),
  liftName,
  liftSlug: liftName.toLowerCase(),
  userId: "u1",
  isMax: false,
});

const now = dayjs("2026-12-30");

describe("summariseLifts", () => {
  const records = [
    record("1", "Squat", 145, 1, "2026-10-30"),
    record("2", "Squat", 150, 1, "2026-12-20"),
    record("3", "Squat", 120, 5, "2026-12-05"),
    record("4", "Overhead press", 55, 5, "2026-12-02"),
    record("5", "Deadlift", 180, 3, "2026-10-10"),
    record("6", "Deadlift", 180, 3, "2026-11-10"),
  ];
  const summaries = summariseLifts(records, now);
  const byName = Object.fromEntries(summaries.map((s) => [s.liftName, s]));

  it("orders lifts by most recent set first", () => {
    expect(summaries.map((s) => s.liftName)).toEqual([
      "Squat",
      "Overhead press",
      "Deadlift",
    ]);
  });

  it("shows the heaviest set of each lift", () => {
    expect(byName.Squat.heaviestWeight).toBe(150);
    expect(byName.Squat.heaviestReps).toBe(1);
  });

  it("says the change in words (LIV-V3)", () => {
    expect(byName.Squat.change).toBe("Up 5 kg since October");
    expect(byName.Deadlift.change).toBe("No change since October");
  });

  it("says when a lift was first logged if there is no history", () => {
    expect(byName["Overhead press"].change).toBe("First logged 2 Dec 2026");
  });

  it("names the year when the first month was in an earlier year", () => {
    const old = [
      record("a", "Squat", 100, 5, "2025-10-01"),
      record("b", "Squat", 110, 5, "2026-11-01"),
    ];
    expect(summariseLifts(old, now)[0].change).toBe("Up 10 kg since October 2025");
  });

  it("prefers the newest set on a tie", () => {
    const tied = [
      record("a", "Squat", 100, 5, "2026-10-01"),
      record("b", "Squat", 100, 3, "2026-11-01"),
    ];
    expect(summariseLifts(tied, now)[0].heaviestReps).toBe(3);
  });
});

describe("summariseTarget", () => {
  const summary = summariseLifts([record("1", "Squat", 150, 1, "2026-12-20")], now)[0];
  const target = (weight: number): UserLiftTarget => ({
    id: "t",
    liftId: "squat",
    userId: "u1",
    weight,
    date: "2027-03-31",
    createdAt: "2026-10-01",
  });

  it("says how far there is to go", () => {
    expect(summariseTarget(summary, target(160), now)).toMatchObject({
      progress: "150 of 160 kg",
      status: "10 kg to go by 31 Mar 2027",
    });
  });

  it("says when the date has passed", () => {
    const late = summariseTarget(summary, { ...target(170), date: "2026-12-01" }, now);
    expect(late.status).toBe("20 kg to go. The date, 1 Dec 2026, has passed");
  });

  it("still counts today as before the date", () => {
    const today = summariseTarget(summary, { ...target(170), date: "2026-12-30" }, now);
    expect(today.status).toBe("20 kg to go by 30 Dec 2026");
  });

  it("says when the target is reached", () => {
    const reached = summariseTarget(summary, target(145));
    expect(reached.status).toBe("You have reached your target");
    expect(reached.fraction).toBe(1);
  });
});
