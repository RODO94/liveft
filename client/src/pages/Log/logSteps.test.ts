import { describe, expect, it } from "vitest";
import { directionBetween } from "../../ui/pageTransition";
import { readLogSearch } from "./logSteps";

describe("readLogSearch", () => {
  it("keeps the step and what was typed", () => {
    expect(readLogSearch({ step: "set", lift: "squat", weight: "107.5", reps: 4 })).toEqual({
      step: "set",
      lift: "squat",
      name: undefined,
      area: undefined,
      isCompound: undefined,
      weight: "107.5",
      reps: "4",
      areas: undefined,
      compoundOnly: undefined,
    });
  });

  it("keeps a new lift's area and the filters from All lifts (LIV-F8)", () => {
    expect(
      readLogSearch({
        step: "set",
        name: "Front squat",
        area: "legs",
        isCompound: true,
        areas: "legs,chest",
        compoundOnly: true,
      })
    ).toMatchObject({
      area: "legs",
      isCompound: true,
      areas: "chest,legs",
      compoundOnly: true,
    });
    expect(readLogSearch({ area: "toes" }).area).toBeUndefined();
  });

  it("treats an unknown step as Which lift?", () => {
    expect(readLogSearch({ step: "pick" }).step).toBeUndefined();
    expect(readLogSearch({ step: "nope" }).step).toBeUndefined();
  });
});

describe("directionBetween log steps (LIV-A1)", () => {
  const log = (step?: string) => ({ pathname: "/log", search: { step } });

  it("slides back to an earlier step and forward to a later one", () => {
    expect(directionBetween(log("set"), log())).toBe("back");
    expect(directionBetween(log(), log("set"))).toBe("forward");
    expect(directionBetween(log("done"), log("set"))).toBe("back");
    expect(directionBetween(log("set"), log("done"))).toBe("forward");
  });

  it("slides back from any step to all lifts", () => {
    expect(directionBetween(log(), { pathname: "/home" })).toBe("back");
  });
});
