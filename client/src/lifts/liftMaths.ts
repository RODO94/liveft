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

// The max with the heaviest weight, which the lift page opens on. On a tie
// it is the most reps, so 145 kg for 5 shows as 5 reps, not 3.
export const findHeaviestMax = (repMaxes: RepMax[]): RepMax | undefined =>
  repMaxes.reduce<RepMax | undefined>(
    (top, repMax) => (!top || repMax.record.weight >= top.record.weight ? repMax : top),
    undefined
  );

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
// How far one rep count's max went up. gain is null when that count had no
// max before.
export interface RepGain {
  reps: number;
  gain: number | null;
}

export type Celebration =
  // gains: every rep count the set is a new max for, highest reps first (LIV-M2)
  | { kind: "max"; reps: number; gains: RepGain[] }
  | { kind: "new"; reps: number }; // the first set of a new lift

// The heaviest weight logged for this many reps or more, or 0 for none.
const findBestFor = (records: LiftRecord[], reps: number): number =>
  Math.max(
    0,
    ...records
      .filter((record) => (record.reps ?? 0) >= reps)
      .map((record) => record.weight)
  );

export const findCelebration = (
  records: LiftRecord[],
  weight: number,
  reps: number
): Celebration | null => {
  if (records.length === 0) return { kind: "new", reps };
  const beaten = findBeatenMaxes(records, reps, weight);
  if (!beaten.includes(reps)) return null;
  const gains = beaten
    .slice()
    .reverse()
    .map((count) => {
      const best = findBestFor(records, count);
      return { reps: count, gain: best ? roundToQuarterKg(weight - best) : null };
    });
  return { kind: "max", reps, gains };
};

// "32.5 kg for 5 reps, 7.5 kg for 3 reps and 2.5 kg for 1 rep"
const listGains = (gains: RepGain[]): string => {
  const parts = gains.map(({ reps, gain }) => `${gain} kg for ${formatReps(reps)}`);
  return parts.length > 1
    ? `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`
    : parts[0];
};

// The words that go with the border, so the celebration does not rely on
// motion or colour alone (MOT-19, CORE-02). Each gain is named with its own
// rep count, so the message is true for every count it covers.
export const describeCelebration = (celebration: Celebration): string => {
  if (celebration.kind === "new") return "This is your starting point.";
  const firsts = celebration.gains.filter(({ gain }) => gain === null);
  const ups = celebration.gains.filter(({ gain }) => gain !== null);
  const sentences: string[] = [];
  if (firsts.length === 1) sentences.push(`Your first ${firsts[0].reps}-rep max.`);
  if (firsts.length > 1) {
    const counts = firsts.map(({ reps }) => reps).reverse();
    sentences.push(`Your first max for ${formatBeatenReps(counts)}.`);
  }
  const isOnlyGain = ups.length === 1 && firsts.length === 0;
  if (isOnlyGain) sentences.push(`Up ${ups[0].gain} kg on your last best.`);
  else if (ups.length > 0) sentences.push(`Up ${listGains(ups)}.`);
  return sentences.join(" ");
};

// A target date has passed once its day is over (LIV-T1). Targets without a
// date never pass.
export const hasTargetDatePassed = (
  target: Pick<UserLiftTarget, "date">,
  now: Dayjs = dayjs()
): boolean => Boolean(target.date) && dayjs(target.date).isBefore(now, "day");
