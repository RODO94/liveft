import dayjs, { Dayjs } from "dayjs";
import { hasTargetDatePassed, roundToQuarterKg } from "../../lifts/liftMaths";
import { LiftRecord, UserLiftTarget } from "../../types/lifts";

export interface LiftSummary {
  liftId: string;
  liftName: string;
  heaviestWeight: number;
  heaviestReps?: number;
  change: string; // LIV-V3: the change in words, no chart
  latestDate: number;
}

const describeChange = (records: LiftRecord[], now: Dayjs): string => {
  const oldestFirst = records
    .slice()
    .sort((a, b) => dayjs(a.date).valueOf() - dayjs(b.date).valueOf());
  const first = dayjs(oldestFirst[0].date);
  const firstMonth = oldestFirst.filter((record) =>
    dayjs(record.date).isSame(first, "month")
  );

  // Everything was logged in one month: there is no change to describe yet.
  if (firstMonth.length === oldestFirst.length) {
    return `First logged ${first.format("D MMM YYYY")}`;
  }

  const startWeight = Math.max(...firstMonth.map((record) => record.weight));
  const heaviest = Math.max(...records.map((record) => record.weight));
  const since = first.format(first.isSame(now, "year") ? "MMMM" : "MMMM YYYY");
  const difference = roundToQuarterKg(heaviest - startWeight);
  return difference > 0
    ? `Up ${difference} kg since ${since}`
    : `No change since ${since}`;
};

// One summary per lift: its heaviest set (newest on a tie), the change since
// the first month, ordered by most recent set first.
export const summariseLifts = (
  records: LiftRecord[],
  now: Dayjs = dayjs()
): LiftSummary[] => {
  const byLift = new Map<string, LiftRecord[]>();
  records.forEach((record) => {
    byLift.set(record.liftId, [...(byLift.get(record.liftId) ?? []), record]);
  });

  return [...byLift.values()]
    .map((liftRecords) => {
      const heaviest = liftRecords.reduce((top, record) => {
        if (record.weight > top.weight) return record;
        const isTie = record.weight === top.weight;
        return isTie && dayjs(record.date).isAfter(dayjs(top.date))
          ? record
          : top;
      });
      return {
        liftId: heaviest.liftId,
        liftName: heaviest.liftName,
        heaviestWeight: heaviest.weight,
        heaviestReps: heaviest.reps || undefined,
        change: describeChange(liftRecords, now),
        latestDate: Math.max(
          ...liftRecords.map((record) => dayjs(record.date).valueOf())
        ),
      };
    })
    .sort((a, b) => b.latestDate - a.latestDate);
};

export interface TargetSummary {
  liftId: string;
  liftName: string;
  progress: string; // "150 of 160 kg"
  fraction: number;
  status: string; // "10 kg to go by 31 Mar 2027"
}

const describeTargetStatus = (toGo: number, target: UserLiftTarget, now: Dayjs): string => {
  if (toGo <= 0) return "You have reached your target";
  const date = dayjs(target.date).format("D MMM YYYY");
  return hasTargetDatePassed(target, now)
    ? `${toGo} kg to go. The date, ${date}, has passed`
    : `${toGo} kg to go by ${date}`;
};

export const summariseTarget = (
  summary: LiftSummary,
  target: UserLiftTarget,
  now: Dayjs = dayjs()
): TargetSummary => {
  const toGo = roundToQuarterKg(target.weight - summary.heaviestWeight);
  return {
    liftId: summary.liftId,
    liftName: summary.liftName,
    progress: `${summary.heaviestWeight} of ${target.weight} kg`,
    fraction: Math.min(1, summary.heaviestWeight / target.weight),
    status: describeTargetStatus(toGo, target, now),
  };
};
