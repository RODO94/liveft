import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { planLiftAreas } from "./liftAreaPlan.js";

describe("planLiftAreas", () => {
  it("matches names ignoring case and spacing", () => {
    const plan = planLiftAreas([
      { id: "1", name: "Bench  Press ", userId: "salla" },
      { id: "2", name: "SQUAT", userId: "rory" },
    ]);
    assert.deepEqual(plan.unknownNames, []);
    assert.deepEqual(
      plan.assignments.map(({ id, area, isCompound }) => ({ id, area, isCompound })),
      [
        { id: "1", area: "chest", isCompound: true },
        { id: "2", area: "legs", isCompound: true },
      ]
    );
  });

  it("never guesses a lift it does not know", () => {
    const plan = planLiftAreas([{ id: "3", name: "Zercher carry", userId: "rory" }]);
    assert.deepEqual(plan.assignments, []);
    assert.deepEqual(plan.unknownNames.map((lift) => lift.id), ["3"]);
  });
});
