import { describe, expect, it } from "vitest";
import { pluraliseLiftName } from "./utils";

describe("pluraliseLiftName", () => {
  it("adds es to names ending in s", () => {
    expect(pluraliseLiftName("Bench press")).toBe("bench presses");
  });

  it("adds s to other names", () => {
    expect(pluraliseLiftName("Squat")).toBe("squats");
    expect(pluraliseLiftName("Deadlift")).toBe("deadlifts");
  });
});
