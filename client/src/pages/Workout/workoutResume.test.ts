import { describe, expect, it } from "vitest";
import { LiftRecord } from "../../types/lifts";
import {
  buildWorkoutProgress,
  describeResumeOffer,
  findResumeOffer,
  isProgressStale,
  parseWorkoutProgress,
  readWorkoutSearch,
  restoreRest,
  STALE_AFTER_MS,
  WorkoutProgress,
} from "./workoutResume";

const NOW = 1_000_000_000_000;
const plan = { sets: 4, reps: 5, percent: 80, restSeconds: 120 };

const record = (id: string): LiftRecord => ({
  id,
  liftId: "squat",
  liftName: "Squat",
  liftSlug: "squat",
  userId: "me",
  weight: 82.5,
  reps: 5,
  date: "2026-12-01",
  isMax: false,
});

const saved = (setNumber: number) => ({
  setNumber,
  recordId: `r${setNumber}`,
  weight: 80 + setNumber,
  reps: 5,
});
const logged = (setNumber: number) => ({ ...saved(setNumber), celebration: null });

const progress = (overrides: Partial<WorkoutProgress> = {}): WorkoutProgress => ({
  version: 1,
  plan,
  setNumber: 3,
  loggedSets: [saved(1), saved(2)],
  nextSet: { weight: "82", reps: "5" },
  rest: { state: "running", endsAt: NOW + 60_000, totalMs: 120_000 },
  savedAt: NOW,
  ...overrides,
});

const idle = { endsAt: null, pausedLeftMs: null, totalMs: 0 };

describe("buildWorkoutProgress", () => {
  const snapshot = {
    screen: "rest" as const,
    plan,
    setNumber: 3,
    loggedSets: [logged(1), logged(2)],
    nextSet: { weight: "82", reps: "5" },
    rest: { endsAt: NOW + 60_000, pausedLeftMs: null, totalMs: 120_000 },
    now: NOW,
  };

  it("saves a rest as its end time and drops celebrations", () => {
    const built = buildWorkoutProgress(snapshot);
    expect(built?.rest).toEqual({ state: "running", endsAt: NOW + 60_000, totalMs: 120_000 });
    expect(built?.loggedSets[0]).not.toHaveProperty("celebration");
    expect(parseWorkoutProgress(JSON.parse(JSON.stringify(built)))).toEqual(built);
  });

  it("saves a paused rest as the time left", () => {
    const built = buildWorkoutProgress({
      ...snapshot,
      rest: { endsAt: null, pausedLeftMs: 40_000, totalMs: 120_000 },
    });
    expect(built?.rest).toEqual({ state: "paused", pausedLeftMs: 40_000, totalMs: 120_000 });
  });

  it("saves nothing before a set is logged, on the plan, or when done", () => {
    expect(buildWorkoutProgress({ ...snapshot, loggedSets: [] })).toBeNull();
    expect(buildWorkoutProgress({ ...snapshot, screen: "plan" })).toBeNull();
    expect(buildWorkoutProgress({ ...snapshot, screen: "done" })).toBeNull();
  });

  it("saves no rest while on a set", () => {
    expect(buildWorkoutProgress({ ...snapshot, screen: "set", rest: idle })?.rest).toBeNull();
  });
});

describe("parseWorkoutProgress", () => {
  it("accepts what was saved", () => {
    expect(parseWorkoutProgress(progress())).toEqual(progress());
  });

  it("rejects another version, missing fields and junk", () => {
    expect(parseWorkoutProgress({ ...progress(), version: 2 })).toBeNull();
    expect(parseWorkoutProgress({ ...progress(), plan: { sets: 0 } })).toBeNull();
    expect(parseWorkoutProgress({ ...progress(), loggedSets: [] })).toBeNull();
    expect(parseWorkoutProgress("nope")).toBeNull();
    expect(parseWorkoutProgress(null)).toBeNull();
  });
});

describe("isProgressStale", () => {
  it("is fresh up to the limit and stale after it", () => {
    expect(isProgressStale(progress(), NOW + STALE_AFTER_MS)).toBe(false);
    expect(isProgressStale(progress(), NOW + STALE_AFTER_MS + 1)).toBe(true);
  });

  it("is stale when saved in the future", () => {
    expect(isProgressStale(progress({ savedAt: NOW + 1000 }), NOW)).toBe(true);
  });
});

describe("restoreRest", () => {
  it("keeps a running rest on its real end time", () => {
    expect(restoreRest({ state: "running", endsAt: NOW + 5000, totalMs: 120_000 }, NOW)).toEqual({
      kind: "running",
      endsAt: NOW + 5000,
      totalMs: 120_000,
    });
  });

  it("does not bring back a rest that ended while away", () => {
    expect(restoreRest({ state: "running", endsAt: NOW - 1, totalMs: 120_000 }, NOW)).toEqual({ kind: "none" });
  });

  it("keeps a paused rest paused, however long ago", () => {
    expect(restoreRest({ state: "paused", pausedLeftMs: 40_000, totalMs: 120_000 }, NOW + 3_600_000)).toEqual({
      kind: "paused",
      pausedLeftMs: 40_000,
      totalMs: 120_000,
    });
  });

  it("has no rest to restore when none was saved", () => {
    expect(restoreRest(null, NOW)).toEqual({ kind: "none" });
  });
});

describe("findResumeOffer", () => {
  const records = [record("r1"), record("r2")];

  it("offers the next set with its rest", () => {
    const offer = findResumeOffer(progress(), records, NOW + 10_000);
    expect(offer?.setNumber).toBe(3);
    expect(offer?.rest.kind).toBe("running");
    expect(describeResumeOffer(offer!)).toBe("2 of 4 sets logged, 82 kg for 5 reps");
  });

  it("goes to the next set when the rest ended while away", () => {
    expect(findResumeOffer(progress(), records, NOW + 61_000)?.rest).toEqual({ kind: "none" });
  });

  it("offers nothing when nothing is saved or it is stale", () => {
    expect(findResumeOffer(null, records, NOW)).toBeNull();
    expect(findResumeOffer(progress(), records, NOW + STALE_AFTER_MS + 1)).toBeNull();
  });

  it("drops sets whose record is gone, then recounts and drops the rest", () => {
    const offer = findResumeOffer(progress(), [record("r2")], NOW);
    expect(offer?.loggedSets.map((set) => [set.setNumber, set.recordId])).toEqual([[1, "r2"]]);
    expect(offer?.setNumber).toBe(2);
    expect(offer?.nextSet).toEqual({ weight: "82", reps: "5" });
    expect(offer?.rest).toEqual({ kind: "none" });
  });

  it("offers nothing when every record is gone", () => {
    expect(findResumeOffer(progress(), [], NOW)).toBeNull();
  });
});

describe("readWorkoutSearch", () => {
  it("reads the carry on flag", () => {
    expect(readWorkoutSearch({ carryOn: true })).toEqual({ carryOn: true });
    expect(readWorkoutSearch({ carryOn: "true" })).toEqual({ carryOn: true });
  });

  it("ignores anything else", () => {
    expect(readWorkoutSearch({})).toEqual({});
    expect(readWorkoutSearch({ carryOn: false })).toEqual({});
    expect(readWorkoutSearch({ carryOn: "yes" })).toEqual({});
  });
});
