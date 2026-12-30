import dayjs, { Dayjs } from "dayjs";
import { LiftRecord, UserLiftTarget } from "../types/lifts";

export const roundToQuarterKg = (weight: number): number =>
  Math.round(weight * 4) / 4;

export const isQuarterKgStep = (weight: number): boolean =>
  Number.isFinite(weight) && (weight * 4) % 1 === 0;

// Returns the error to show, or null when the text is a valid weight (LIV-W1, LIV-W3).
export const findWeightError = (text: string): string | null => {
  const weight = parseFloat(text);
  if (!(weight > 0)) return "Enter a weight above 0, like 82.5";
  if (!isQuarterKgStep(weight)) {
    return "Enter a weight in steps of 0.25, like 82.25 or 82.5";
  }
  return null;
};

// Reps are required when logging (LIV-M4).
export const findRepsError = (text: string): string | null => {
  const reps = Number(text);
  return Number.isInteger(reps) && reps > 0
    ? null
    : "Enter how many reps you did, like 5";
};

export const formatReps = (reps: number): string =>
  `${reps} ${reps === 1 ? "rep" : "reps"}`;

export const weightForPercent = (max: number, percent: number): number =>
  roundToQuarterKg((max * percent) / 100);

export const newestFirst = (records: LiftRecord[]): LiftRecord[] =>
  records.slice().sort((a, b) => dayjs(b.date).valueOf() - dayjs(a.date).valueOf());

export interface RepMax {
  reps: number;
  record: LiftRecord;
}

// One max per number of reps. A set counts towards its own reps and every
// lower number (LIV-M1, LIV-M2). Records without reps never count (LIV-M4).
// On a tie the newest record wins.
export const findRepMaxes = (records: LiftRecord[]): RepMax[] => {
  const withReps = newestFirst(records).filter((record) => (record.reps ?? 0) > 0);
  const repCounts = [...new Set(withReps.map((record) => record.reps as number))];

  return repCounts
    .sort((a, b) => a - b)
    .map((reps) => {
      const best = withReps
        .filter((record) => (record.reps as number) >= reps)
        .reduce((top, record) => (record.weight > top.weight ? record : top));
      return { reps, record: best };
    });
};

export const isRepMax = (record: LiftRecord, repMaxes: RepMax[]): boolean =>
  repMaxes.some((repMax) => repMax.record.id === record.id && repMax.reps === record.reps);

export interface MonthlyBest {
  month: string; // YYYY-MM
  weight: number;
}

// The heaviest set each month that counts towards the chosen reps (LIV-M2).
export const findMonthlyBests = (
  records: LiftRecord[],
  reps: number
): MonthlyBest[] => {
  const bestByMonth = new Map<string, number>();
  records
    .filter((record) => (record.reps ?? 0) >= reps)
    .forEach((record) => {
      const month = dayjs(record.date).format("YYYY-MM");
      bestByMonth.set(month, Math.max(bestByMonth.get(month) ?? 0, record.weight));
    });
  return [...bestByMonth.entries()]
    .map(([month, weight]) => ({ month, weight }))
    .sort((a, b) => a.month.localeCompare(b.month));
};

// The rep counts a new set would set a max for (LIV-M5): its own reps and any
// lower number where nothing logged so far is as heavy.
export const findBeatenMaxes = (
  records: LiftRecord[],
  reps: number,
  weight: number
): number[] => {
  const repCounts = new Set(
    records.map((record) => record.reps ?? 0).filter((count) => count > 0)
  );
  repCounts.add(reps);
  return [...repCounts]
    .sort((a, b) => a - b)
    .filter(
      (count) =>
        count <= reps &&
        !records.some(
          (record) => (record.reps ?? 0) >= count && record.weight >= weight
        )
    );
};

// "1 rep", "1 and 5 reps", "1, 3 and 5 reps". The plural follows the highest count.
export const formatBeatenReps = (beaten: number[]): string => {
  const highest = beaten[beaten.length - 1];
  const list =
    beaten.length > 1
      ? `${beaten.slice(0, -1).join(", ")} and ${highest}`
      : String(highest);
  return `${list} ${highest === 1 ? "rep" : "reps"}`;
};

export interface MaxHint {
  text: string;
  isNewMax: boolean;
}

// What to say about a set before it is logged (LIV-M5). A set counts towards
// its own reps and every lower number (LIV-M2).
export const describeMaxHint = (
  records: LiftRecord[],
  liftName: string,
  weightText: string,
  repsText: string
): MaxHint => {
  if (records.length === 0) {
    return { text: `This will be your first ${liftName.toLowerCase()}`, isNewMax: false };
  }
  const reps = Number(repsText);
  const weight = parseFloat(weightText);
  if (!Number.isInteger(reps) || reps < 1) {
    return { text: "Enter your reps to see your max", isNewMax: false };
  }
  const best = Math.max(
    0,
    ...records
      .filter((record) => (record.reps ?? 0) >= reps)
      .map((record) => record.weight)
  );
  if (isQuarterKgStep(weight) && weight > best) {
    const gain = best ? `, up ${roundToQuarterKg(weight - best)} kg` : "";
    return { text: `New ${reps}-rep max${gain}`, isNewMax: true };
  }
  return {
    text: best ? `Your ${reps}-rep max is ${best} kg` : `No ${reps}-rep max yet`,
    isNewMax: false,
  };
};

// A set worth marking (LIV-A2, LIV-A4). An ordinary set is `null`, so it gets
// no border at all and gold keeps its meaning (LIV-A5).
export type Celebration =
  | { kind: "max"; reps: number; gain: number | null } // gain: kg over the last best
  | { kind: "new"; reps: number }; // the first set of a new lift

export const findCelebration = (
  records: LiftRecord[],
  weight: number,
  reps: number
): Celebration | null => {
  if (records.length === 0) return { kind: "new", reps };
  const best = Math.max(
    0,
    ...records
      .filter((record) => (record.reps ?? 0) >= reps)
      .map((record) => record.weight)
  );
  if (!(weight > best)) return null;
  return { kind: "max", reps, gain: best ? roundToQuarterKg(weight - best) : null };
};

// The words that go with the border, so the celebration does not rely on
// motion or colour alone (MOT-19, CORE-02).
export const describeCelebration = (celebration: Celebration): string => {
  if (celebration.kind === "new") return "This is your starting point.";
  return celebration.gain === null
    ? `Your first ${celebration.reps}-rep max.`
    : `Up ${celebration.gain} kg on your last best.`;
};

// A target date has passed once its day is over (LIV-T1). Targets without a
// date never pass.
export const hasTargetDatePassed = (
  target: Pick<UserLiftTarget, "date">,
  now: Dayjs = dayjs()
): boolean => Boolean(target.date) && dayjs(target.date).isBefore(now, "day");
