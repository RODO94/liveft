import { describe, expect, it } from "vitest";
import { directionBetween } from "../../ui/pageTransition";
import { readLogSearch } from "./logSteps";

describe("readLogSearch", () => {
  it("keeps the step and what was typed", () => {
    expect(readLogSearch({ step: "set", lift: "squat", weight: "107.5", reps: 4 })).toEqual({
      step: "set",
      lift: "squat",
      name: undefined,
      weight: "107.5",
      reps: "4",
    });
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
