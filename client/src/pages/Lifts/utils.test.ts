import { describe, expect, it } from "vitest";
import { describeLiftDeletion, pluraliseLiftName } from "./utils";

describe("pluraliseLiftName", () => {
  it("adds es to names ending in s", () => {
    expect(pluraliseLiftName("Bench press")).toBe("bench presses");
  });

  it("adds s to other names", () => {
    expect(pluraliseLiftName("Squat")).toBe("squats");
    expect(pluraliseLiftName("Deadlift")).toBe("deadlifts");
  });
});

describe("describeLiftDeletion (MSG-04)", () => {
  it("names the sets and the target, and says it cannot be undone", () => {
    expect(describeLiftDeletion("Squat", 3, true)).toEqual({
      title: "Delete squat?",
      message: "Its 3 sets and your target will be deleted. You cannot undo this.",
    });
  });

  it("leaves out the target when there is none", () => {
    expect(describeLiftDeletion("Squat", 3, false).message).toBe(
      "Its 3 sets will be deleted. You cannot undo this."
    );
  });

  it("says 1 set, not 1 sets", () => {
    expect(describeLiftDeletion("Squat", 1, false).message).toBe(
      "Its 1 set will be deleted. You cannot undo this."
    );
  });

  it("names only the target when every set is gone", () => {
    expect(describeLiftDeletion("Squat", 0, true).message).toBe(
      "Your target for it will be deleted. You cannot undo this."
    );
  });

  it("still warns when nothing is logged", () => {
    expect(describeLiftDeletion("Squat", 0, false).message).toBe(
      "Nothing is logged for it. You cannot undo this."
    );
  });
});
