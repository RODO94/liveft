import { describe, expect, it } from "vitest";
import { Lift } from "../types/lifts";
import { findLiftMatches } from "./findLiftMatches";

const lift = (name: string): Lift => ({
  id: name,
  name,
  slug: name.toLowerCase().replace(/ /g, "-"),
  area: "legs",
  isCompound: true,
});
const lifts = [lift("Squat"), lift("Bench press"), lift("Front squat")];

describe("findLiftMatches (LIV-L3)", () => {
  it("only knows the lifts it is given: a name someone else has is new", () => {
    const myLifts = [lift("Squat")];
    expect(findLiftMatches("Bench press", myLifts)).toEqual({ exact: null, similar: [] });
    expect(findLiftMatches("squat", myLifts).exact?.id).toBe("Squat");
  });

  it("finds an exact match ignoring case and spacing", () => {
    expect(findLiftMatches("  bench PRESS ", lifts).exact?.name).toBe("Bench press");
  });

  it("offers similar names from three letters", () => {
    expect(findLiftMatches("squ", lifts).similar.map((l) => l.name)).toEqual([
      "Squat",
      "Front squat",
    ]);
    expect(findLiftMatches("sq", lifts).similar).toEqual([]);
  });

  it("matches when the typed name contains a known name", () => {
    expect(findLiftMatches("Pause squat", lifts).similar.map((l) => l.name)).toEqual(["Squat"]);
  });

  it("finds nothing for a new name", () => {
    expect(findLiftMatches("Deadlift", lifts)).toEqual({ exact: null, similar: [] });
  });
});
