import { findRepMaxes, formatReps, roundToQuarterKg } from "../../lifts/liftMaths";
import { LiftRecord } from "../../types/lifts";
import { WorkoutPlan } from "../../types/workoutPlans";

// Where a first workout starts (LIV-K1).
export const DEFAULT_PLAN: WorkoutPlan = { sets: 5, reps: 5, percent: 80, restSeconds: 120 };

export const PLAN_LIMITS = {
  sets: { min: 1, max: 10 },
  reps: { min: 1, max: 100 },
  restSeconds: { min: 15, max: 600, step: 15 },
} as const;

export type MaxBasis =
  | { isEstimated: false; reps: number; max: number }
  | { isEstimated: true; reps: number; max: number; fromReps: number; fromWeight: number };

// The max to take a percentage of for these reps (LIV-M3). A set counts towards
// its own reps and every lower number (LIV-M2), so there is a max for any reps
// up to the most ever logged. Above that it is estimated from the highest-rep
// max with the Epley formula, and says so (LIV-K2). Null when no set has reps.
export const findMaxForReps = (records: LiftRecord[], reps: number): MaxBasis | null => {
  const repMaxes = findRepMaxes(records);
  if (repMaxes.length === 0) return null;

  const exact = repMaxes.find((repMax) => repMax.reps >= reps);
  if (exact) {
    const best = Math.max(
      ...records.filter((record) => (record.reps ?? 0) >= reps).map((record) => record.weight)
    );
    return { isEstimated: false, reps, max: best };
  }

  const highest = repMaxes[repMaxes.length - 1];
  const fromWeight = highest.record.weight;
  const oneRepMax = fromWeight * (1 + highest.reps / 30);
  return {
    isEstimated: true,
    reps,
    max: roundToQuarterKg(oneRepMax / (1 + reps / 30)),
    fromReps: highest.reps,
    fromWeight,
  };
};

export const formatSets = (sets: number): string => `${sets} ${sets === 1 ? "set" : "sets"}`;

// "45 s", "2 min", "2 min 30 s".
export const formatRest = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  if (minutes === 0) return `${rest} s`;
  return rest === 0 ? `${minutes} min` : `${minutes} min ${rest} s`;
};

// "1:05"
export const formatClock = (seconds: number): string =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

export const describeBasis = (basis: MaxBasis, percent: number): string =>
  `${percent}% of your ${basis.isEstimated ? "estimated " : ""}${basis.reps}-rep max, ${basis.max} kg`;

export const describeEstimate = (basis: MaxBasis): string | null =>
  basis.isEstimated
    ? `You have not logged ${formatReps(basis.reps)} yet. This is estimated from your ${basis.fromReps}-rep max of ${basis.fromWeight} kg.`
    : null;

// "5 sets of 5 at 80% of your 5-rep max, with 2 min rest."
export const describePlan = (plan: WorkoutPlan): string =>
  `${formatSets(plan.sets)} of ${plan.reps} at ${plan.percent}% of your ${plan.reps}-rep max, with ${formatRest(plan.restSeconds)} rest.`;
