import { describe, expect, it } from "vitest";
import { Lift } from "../../types/lifts";
import { checkTypedName, groupChoices } from "./groupChoices";
import { LiftChoice } from "./commonLifts";

const common: LiftChoice[] = [
  { name: "Bench press", area: "chest", isCompound: true },
  { name: "Squat", area: "legs", isCompound: true },
  { name: "Leg curl", area: "legs", isCompound: false },
];
const own: Lift[] = [
  { id: "1", name: "Squat", slug: "squat", area: "legs", isCompound: true },
];

describe("groupChoices", () => {
  const groups = groupChoices(
    common,
    [{ name: "Zercher squat", area: "legs", isCompound: true }],
    own
  );
  const legs = groups.find((group) => group.area === "legs")!;

  it("groups by area, in the fixed area order, typed lifts last", () => {
    expect(groups.map((group) => group.area)).toEqual([
      "chest",
      "back",
      "shoulders",
      "arms",
      "legs",
      "core",
    ]);
    expect(legs.rows.map((row) => row.name)).toEqual(["Squat", "Leg curl", "Zercher squat"]);
  });

  it("marks lifts the person already has, ignoring case (LIV-L3)", () => {
    expect(legs.rows.find((row) => row.name === "Squat")?.isOwned).toBe(true);
    expect(legs.rows.find((row) => row.name === "Leg curl")?.isOwned).toBe(false);
  });

  it("lists a name once", () => {
    const twice = groupChoices(common, [{ name: "bench PRESS", area: "arms", isCompound: false }], []);
    expect(twice.flatMap((group) => group.rows).filter((row) => row.key === "bench press")).toHaveLength(1);
  });
});

describe("checkTypedName", () => {
  const rows = groupChoices(common, [], own).flatMap((group) => group.rows);

  it("refuses a lift the person has, and ticks one already listed", () => {
    expect(checkTypedName(" squat ", rows, own)).toEqual({ result: "owned", name: "Squat" });
    expect(checkTypedName("leg  CURL", rows, own)).toEqual({
      result: "listed",
      key: "leg curl",
      area: "legs",
    });
  });

  it("tidies a new name", () => {
    expect(checkTypedName("  good   mornings", rows, own)).toEqual({
      result: "new",
      name: "Good mornings",
    });
    expect(checkTypedName("   ", rows, own)).toEqual({ result: "empty" });
  });
});
