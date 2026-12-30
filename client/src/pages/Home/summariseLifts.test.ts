import dayjs from "dayjs";
import { describe, expect, it } from "vitest";
import { LiftArea } from "../../lifts/liftAreas";
import { Lift, LiftRecord, UserLiftTarget } from "../../types/lifts";
import { summariseLifts } from "./summariseLifts";

const lift = (name: string, area: LiftArea = "legs"): Lift => ({
  id: name.toLowerCase(),
  name,
  slug: name.toLowerCase(),
  area,
  isCompound: true,
});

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

const target = (liftId: string, weight: number): UserLiftTarget => ({
  id: `t-${liftId}`,
  liftId,
  userId: "u1",
  weight,
  date: "2027-03-31",
  createdAt: "2026-10-01",
});

const now = dayjs("2026-12-30");

describe("summariseLifts", () => {
  const lifts = [
    lift("Squat"),
    lift("Overhead press", "shoulders"),
    lift("Deadlift"),
    lift("Row", "back"),
    lift("Curl", "arms"),
  ];
  const records = [
    record("1", "Squat", 145, 1, "2026-10-30"),
    record("2", "Squat", 150, 1, "2026-12-20"),
    record("3", "Squat", 120, 5, "2026-12-05"),
    record("4", "Overhead press", 55, 5, "2026-12-02"),
    record("5", "Deadlift", 180, 3, "2025-10-10"),
  ];
  const summaries = summariseLifts(lifts, records, { squat: target("squat", 160) }, now);
  const byName = Object.fromEntries(summaries.map((s) => [s.liftName, s]));

  it("puts the most recent first and lifts not logged yet last, by name (LIV-F9)", () => {
    expect(summaries.map((s) => s.liftName)).toEqual([
      "Squat",
      "Overhead press",
      "Deadlift",
      "Curl",
      "Row",
    ]);
  });

  it("shows the area, the latest date and the heaviest set", () => {
    expect(byName.Squat).toMatchObject({
      area: "legs",
      dateText: "20 Dec",
      heaviestWeight: 150,
      heaviestReps: 1,
    });
    expect(byName.Deadlift.dateText).toBe("10 Oct 2025");
  });

  it("says a lift has not been logged yet (LIV-L4)", () => {
    expect(byName.Row.dateText).toBe("Not logged yet");
    expect(byName.Row.heaviestWeight).toBeUndefined();
  });

  it("says the target in words (LIV-V3)", () => {
    expect(byName.Squat.targetText).toBe("10 kg to your 160 kg target");
    expect(byName.Deadlift.targetText).toBeUndefined();
  });

  it("says when the target is reached, or not started", () => {
    const reached = summariseLifts([lift("Squat")], records, { squat: target("squat", 145) }, now);
    expect(reached[0].targetText).toBe("You reached your 145 kg target");
    const fresh = summariseLifts([lift("Row", "back")], [], { row: target("row", 80) }, now);
    expect(fresh[0].targetText).toBe("Your target is 80 kg");
  });

  it("prefers the newest set on a tie", () => {
    const tied = [
      record("a", "Squat", 100, 5, "2026-10-01"),
      record("b", "Squat", 100, 3, "2026-11-01"),
    ];
    expect(summariseLifts([lift("Squat")], tied, {}, now)[0].heaviestReps).toBe(3);
  });
});
