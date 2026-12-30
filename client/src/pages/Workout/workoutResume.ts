import { z } from "zod";
import { formatReps } from "../../lifts/liftMaths";
import { LiftRecord } from "../../types/lifts";
import { WorkoutPlanShape } from "../../types/workoutPlans";
import { formatSets } from "./workoutMaths";
import { WorkoutSet } from "./workoutTypes";

// The pure half of resuming a workout (CORE-04): what is saved, whether it is
// still worth offering, and where it picks up. Nothing here touches storage;
// that lives in workoutProgress.ts.

export const PROGRESS_VERSION = 1;

// A session in the gym is an hour or two, and a long break between sets can
// stretch it. After 6 hours since the last change it is a different day's
// workout: the max, and so the planned weight, may have moved. It is dropped.
export const STALE_AFTER_MS = 6 * 60 * 60 * 1000;

// Absolute times, never "seconds left", so the rest is right after any time away (LIV-K3).
const SavedRestShape = z.discriminatedUnion("state", [
  z.object({ state: z.literal("running"), endsAt: z.number(), totalMs: z.number().min(0) }),
  z.object({ state: z.literal("paused"), pausedLeftMs: z.number().min(0), totalMs: z.number().min(0) }),
]);

const SavedSetShape = z.object({
  setNumber: z.number().int().min(1),
  recordId: z.string().min(1),
  weight: z.number(),
  reps: z.number().int(),
});

export const WorkoutProgressShape = z.object({
  version: z.literal(PROGRESS_VERSION),
  plan: WorkoutPlanShape,
  // The set to do next. After a rest this is the set the rest leads into.
  setNumber: z.number().int().min(1),
  loggedSets: z.array(SavedSetShape).min(1),
  nextSet: z.object({ weight: z.string(), reps: z.string() }),
  // Null when the person was on a set rather than resting.
  rest: SavedRestShape.nullable(),
  savedAt: z.number(),
});

export type WorkoutProgress = z.infer<typeof WorkoutProgressShape>;
export type SavedRest = z.infer<typeof SavedRestShape>;

// What the timer holds, as the timer keeps it.
export interface RestState {
  endsAt: number | null;
  pausedLeftMs: number | null;
  totalMs: number;
}

export type WorkoutScreenName = "plan" | "set" | "rest" | "over" | "done";

export const buildSavedRest = (rest: RestState): SavedRest | null => {
  if (rest.pausedLeftMs !== null) {
    return { state: "paused", pausedLeftMs: rest.pausedLeftMs, totalMs: rest.totalMs };
  }
  if (rest.endsAt !== null) return { state: "running", endsAt: rest.endsAt, totalMs: rest.totalMs };
  return null;
};

interface WorkoutSnapshot {
  screen: WorkoutScreenName;
  plan: WorkoutProgress["plan"];
  setNumber: number;
  loggedSets: WorkoutSet[];
  nextSet: WorkoutProgress["nextSet"];
  rest: RestState;
  now: number;
}

// The progress worth keeping, or null when there is nothing to carry on from:
// not started, no set logged yet, or finished.
export const buildWorkoutProgress = (snapshot: WorkoutSnapshot): WorkoutProgress | null => {
  const isInWorkout = snapshot.screen === "set" || snapshot.screen === "rest" || snapshot.screen === "over";
  if (!isInWorkout || snapshot.loggedSets.length === 0) return null;
  return {
    version: PROGRESS_VERSION,
    plan: snapshot.plan,
    setNumber: snapshot.setNumber,
    loggedSets: snapshot.loggedSets.map(({ setNumber, recordId, weight, reps }) => ({
      setNumber,
      recordId,
      weight,
      reps,
    })),
    nextSet: snapshot.nextSet,
    rest: buildSavedRest(snapshot.rest),
    savedAt: snapshot.now,
  };
};

// Anything that does not fit the saved shape is unusable, so it is null.
export const parseWorkoutProgress = (value: unknown): WorkoutProgress | null => {
  const result = WorkoutProgressShape.safeParse(value);
  return result.success ? result.data : null;
};

export const isProgressStale = (progress: WorkoutProgress, now: number): boolean => {
  const age = now - progress.savedAt;
  // A saved time in the future means the clock moved, so it cannot be trusted.
  return age < 0 || age > STALE_AFTER_MS;
};

export type RestResume =
  | { kind: "none" }
  | { kind: "running"; endsAt: number; totalMs: number }
  | { kind: "paused"; pausedLeftMs: number; totalMs: number };

// A rest that ended while away is not brought back: the next set is waiting (LIV-K3).
export const restoreRest = (rest: SavedRest | null, now: number): RestResume => {
  if (!rest) return { kind: "none" };
  if (rest.state === "paused") {
    return { kind: "paused", pausedLeftMs: rest.pausedLeftMs, totalMs: rest.totalMs };
  }
  return rest.endsAt > now ? { kind: "running", endsAt: rest.endsAt, totalMs: rest.totalMs } : { kind: "none" };
};

export interface ResumeOffer {
  plan: WorkoutProgress["plan"];
  setNumber: number;
  loggedSets: WorkoutSet[];
  nextSet: WorkoutProgress["nextSet"];
  rest: RestResume;
}

// Keeps the sets whose records still exist and counts again from there. If a
// record was deleted elsewhere the sets are renumbered, and the rest is dropped
// when it belonged to a set that is gone.
export const findResumeOffer = (
  progress: WorkoutProgress | null,
  records: LiftRecord[],
  now: number
): ResumeOffer | null => {
  if (!progress || isProgressStale(progress, now)) return null;

  const existingIds = new Set(records.map((record) => record.id));
  const kept = progress.loggedSets.filter((set) => existingIds.has(set.recordId));
  if (kept.length === 0) return null;

  const hasLostSets = kept.length !== progress.loggedSets.length;
  const loggedSets: WorkoutSet[] = kept.map((set, index) => ({
    ...set,
    setNumber: index + 1,
    celebration: null,
  }));
  const setNumber = hasLostSets ? kept.length + 1 : progress.setNumber;
  if (setNumber > progress.plan.sets) return null;

  const last = loggedSets[loggedSets.length - 1];
  return {
    plan: progress.plan,
    setNumber,
    loggedSets,
    nextSet: hasLostSets ? { weight: String(last.weight), reps: String(last.reps) } : progress.nextSet,
    rest: hasLostSets ? { kind: "none" } : restoreRest(progress.rest, now),
  };
};

// "2 of 4 sets logged, 82.5 kg for 5 reps"
export const describeResumeOffer = (offer: ResumeOffer): string => {
  const last = offer.loggedSets[offer.loggedSets.length - 1];
  return `${offer.loggedSets.length} of ${formatSets(offer.plan.sets)} logged, ${last.weight} kg for ${formatReps(last.reps)}`;
};

export interface WorkoutSearch {
  carryOn?: true;
}

// Set by the lift page's "Carry on" link, so that person is not asked twice.
// Anything but exactly true is ignored.
export const readWorkoutSearch = (search: Record<string, unknown>): WorkoutSearch =>
  search.carryOn === true || search.carryOn === "true" ? { carryOn: true } : {};
