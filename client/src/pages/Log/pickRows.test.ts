import { describe, expect, it } from "vitest";
import { Lift, LiftRecord } from "../../types/lifts";
import { buildPickRows, filterPickRows } from "./pickRows";

const lift = (id: string, name: string): Lift => ({
  id,
  name,
  slug: id,
  area: "legs",
  isCompound: true,
});
const record = (
  liftId: string,
  weight: number,
  reps: number | undefined,
  date: string
): LiftRecord => ({
  id: `${liftId}-${date}`,
  liftId,
  liftName: liftId,
  liftSlug: liftId,
  weight,
  reps,
  date,
  userId: "u1",
  isMax: false,
});

const lifts = [lift("deadlift", "Deadlift"), lift("squat", "Squat"), lift("bench", "Bench press")];

describe("buildPickRows", () => {
  const rows = buildPickRows(lifts, [
    record("squat", 140, 3, "2026-12-12"),
    record("squat", 150, 1, "2026-12-20"),
    record("bench", 95, 5, "2026-12-18"),
  ]);

  it("puts the user's lifts first, newest set first, then the rest by name", () => {
    expect(rows.map((row) => row.lift.name)).toEqual(["Squat", "Bench press", "Deadlift"]);
  });

  it("describes the latest set", () => {
    expect(rows[0].last).toBe("Last: 150 kg for 1 rep, 20 Dec");
    expect(rows[2].last).toBe("Not logged yet");
  });
});

describe("filterPickRows (LIV-L6)", () => {
  const rows = buildPickRows(lifts, []);

  it("matches anywhere in the name, ignoring case", () => {
    expect(filterPickRows(rows, " PRESS ").map((row) => row.lift.name)).toEqual(["Bench press"]);
  });

  it("returns everything for an empty search", () => {
    expect(filterPickRows(rows, "  ")).toHaveLength(3);
  });
});
