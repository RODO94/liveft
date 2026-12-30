import { describe, expect, it } from "vitest";
import {
  countActiveFilters,
  describeNoMatch,
  filterLifts,
  readLiftFilter,
  toggleArea,
  writeLiftFilter,
} from "./filterLifts";

const lifts = [
  { name: "Squat", area: "legs", isCompound: true },
  { name: "Leg curl", area: "legs", isCompound: false },
  { name: "Bench press", area: "chest", isCompound: true },
  { name: "Curl", area: "arms", isCompound: false },
] as const;
const names = (filter: Parameters<typeof filterLifts>[1]) =>
  filterLifts([...lifts], filter).map((lift) => lift.name);

describe("filterLifts", () => {
  it("shows everything with no filter", () => {
    expect(names({ areas: [], isCompoundOnly: false })).toHaveLength(4);
  });

  it("adds areas together (LIV-F5)", () => {
    expect(names({ areas: ["chest", "arms"], isCompoundOnly: false })).toEqual([
      "Bench press",
      "Curl",
    ]);
  });

  it("narrows the areas to compound lifts", () => {
    expect(names({ areas: ["legs", "arms"], isCompoundOnly: true })).toEqual(["Squat"]);
    expect(names({ areas: [], isCompoundOnly: true })).toEqual(["Squat", "Bench press"]);
  });
});

describe("the filter in the URL (LIV-F8)", () => {
  it("reads only known areas, in a fixed order", () => {
    expect(readLiftFilter({ areas: "arms,nonsense,chest", compoundOnly: true })).toEqual({
      areas: ["chest", "arms"],
      isCompoundOnly: true,
    });
  });

  it("round-trips, and leaves an empty filter out of the URL", () => {
    const filter = { areas: ["back", "core"] as const, isCompoundOnly: true };
    const written = writeLiftFilter({ ...filter, areas: [...filter.areas] });
    expect(readLiftFilter({ ...written })).toEqual({ ...filter, areas: ["back", "core"] });
    expect(writeLiftFilter({ areas: [], isCompoundOnly: false })).toEqual({
      areas: undefined,
      compoundOnly: undefined,
    });
  });
});

describe("toggleArea and countActiveFilters", () => {
  it("adds and removes an area, counting compound as one more", () => {
    const withArms = toggleArea({ areas: ["legs"], isCompoundOnly: true }, "arms");
    expect(withArms.areas).toEqual(["arms", "legs"]);
    expect(countActiveFilters(withArms)).toBe(3);
    expect(toggleArea(withArms, "legs").areas).toEqual(["arms"]);
  });
});

describe("describeNoMatch (LIV-F7)", () => {
  it("names the filters that ruled everything out", () => {
    expect(describeNoMatch({ areas: ["chest", "back", "arms"], isCompoundOnly: true })).toBe(
      "None of your chest, back or arms lifts are compound."
    );
    expect(describeNoMatch({ areas: ["core"], isCompoundOnly: false })).toBe(
      "You have no core lifts."
    );
  });
});
