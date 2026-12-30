import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { planSplit, PlanLift, PlanRecord, PlanTarget } from "./splitPlan.js";

const lift = (id: string, userId: string | null = null): PlanLift => ({
  id,
  name: id,
  slug: id.toLowerCase(),
  userId,
});
const record = (id: string, liftId: string, userId: string, date: string): PlanRecord => ({
  id,
  liftId,
  userId,
  date,
});
const target = (id: string, liftId: string, userId: string, createdAt: string): PlanTarget => ({
  id,
  liftId,
  userId,
  createdAt,
});

const idsFrom = () => {
  let next = 0;
  return () => `new-${++next}`;
};

describe("planSplit", () => {
  it("gives a lift used by one person to that person and creates nothing", () => {
    const plan = planSplit(
      {
        lifts: [lift("Deadlift")],
        records: [record("r1", "Deadlift", "rory", "2025-01-01")],
        targets: [],
      },
      idsFrom()
    );
    assert.deepEqual(plan.ownerAssignments, [
      { liftId: "Deadlift", userId: "rory", name: "Deadlift" },
    ]);
    assert.deepEqual(plan.newLifts, []);
    assert.deepEqual(plan.recordMoves, []);
  });

  it("keeps the lift for the earliest record and copies it for the other person", () => {
    const plan = planSplit(
      {
        lifts: [lift("Squat")],
        records: [
          record("r1", "Squat", "salla", "2025-03-01"),
          record("r2", "Squat", "rory", "2025-01-01"),
          record("r3", "Squat", "salla", "2025-04-01"),
        ],
        targets: [target("t1", "Squat", "salla", "2025-02-01")],
      },
      idsFrom()
    );
    assert.equal(plan.ownerAssignments[0].userId, "rory");
    assert.deepEqual(plan.newLifts, [
      { id: "new-1", userId: "salla", name: "Squat", slug: "squat", copiedFromLiftId: "Squat" },
    ]);
    assert.deepEqual(plan.recordMoves, [
      { recordId: "r1", toLiftId: "new-1" },
      { recordId: "r3", toLiftId: "new-1" },
    ]);
    assert.deepEqual(plan.targetMoves, [{ targetId: "t1", toLiftId: "new-1" }]);
  });

  it("reads dates stored as dayjs text and as milliseconds", () => {
    const plan = planSplit(
      {
        lifts: [lift("Squat")],
        records: [
          record("r1", "Squat", "rory", "Tue, 30 Dec 2025 10:00:00 GMT"),
          record("r2", "Squat", "salla", String(Date.parse("2025-06-01"))),
        ],
        targets: [],
      },
      idsFrom()
    );
    assert.equal(plan.ownerAssignments[0].userId, "salla");
  });

  it("puts a date it cannot read last, then breaks ties by user id", () => {
    const plan = planSplit(
      {
        lifts: [lift("Squat")],
        records: [
          record("r1", "Squat", "rory", "not a date"),
          record("r2", "Squat", "salla", "also not a date"),
        ],
        targets: [],
      },
      idsFrom()
    );
    assert.equal(plan.ownerAssignments[0].userId, "rory");
  });

  it("ranks a person with only a target after people with records", () => {
    const plan = planSplit(
      {
        lifts: [lift("Squat")],
        records: [record("r1", "Squat", "salla", "2026-01-01")],
        targets: [target("t1", "Squat", "rory", "2020-01-01")],
      },
      idsFrom()
    );
    assert.equal(plan.ownerAssignments[0].userId, "salla");
    assert.deepEqual(plan.targetMoves, [{ targetId: "t1", toLiftId: "new-1" }]);
  });

  it("skips lifts that already have an owner", () => {
    const plan = planSplit(
      {
        lifts: [lift("Squat", "rory")],
        records: [record("r1", "Squat", "rory", "2025-01-01")],
        targets: [],
      },
      idsFrom()
    );
    assert.deepEqual(plan, {
      ownerAssignments: [],
      newLifts: [],
      recordMoves: [],
      targetMoves: [],
    });
  });

  it("moves every record and target exactly once", () => {
    const records = [
      record("r1", "Squat", "rory", "2025-01-01"),
      record("r2", "Squat", "salla", "2025-01-02"),
      record("r3", "Bench", "salla", "2025-01-03"),
      record("r4", "Bench", "rory", "2025-01-04"),
    ];
    const plan = planSplit(
      { lifts: [lift("Squat"), lift("Bench")], records, targets: [] },
      idsFrom()
    );
    const moved = plan.recordMoves.map((move) => move.recordId);
    assert.deepEqual(moved.sort(), ["r2", "r4"]);
    assert.equal(plan.newLifts.length, 2);
  });

  it("throws for a lift nobody uses", () => {
    assert.throws(
      () => planSplit({ lifts: [lift("Unused")], records: [], targets: [] }, idsFrom()),
      /no owner/
    );
  });

  it("throws when the other person already has a lift with that slug", () => {
    assert.throws(
      () =>
        planSplit(
          {
            lifts: [lift("Squat"), { ...lift("Own squat", "salla"), slug: "squat" }],
            records: [
              record("r1", "Squat", "rory", "2025-01-01"),
              record("r2", "Squat", "salla", "2025-01-02"),
            ],
            targets: [],
          },
          idsFrom()
        ),
      /already has a lift/
    );
  });
});
