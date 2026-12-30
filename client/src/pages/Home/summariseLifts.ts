import dayjs, { Dayjs } from "dayjs";
import { roundToQuarterKg } from "../../lifts/liftMaths";
import { LiftArea } from "../../lifts/liftAreas";
import { Lift, LiftRecord, UserLiftTarget } from "../../types/lifts";

// One row on "All lifts" (LIV-F9): name, area, date, heaviest set, and the
// target in words if there is one (LIV-V3).
export interface LiftSummary {
  liftId: string;
  liftName: string;
  area: LiftArea;
  isCompound: boolean;
  dateText: string; // "20 Dec", or "Not logged yet" (LIV-L4)
  heaviestWeight?: number;
  heaviestReps?: number;
  targetText?: string; // "10 kg to your 160 kg target"
  latestDate?: number;
}

const formatDate = (date: Dayjs, now: Dayjs) =>
  date.format(date.isSame(now, "year") ? "D MMM" : "D MMM YYYY");

// The newest set wins a tie, so the row shows the latest time it was lifted.
const findHeaviest = (records: LiftRecord[]) =>
  records.reduce((top, record) => {
    if (record.weight > top.weight) return record;
    const isTie = record.weight === top.weight;
    return isTie && dayjs(record.date).isAfter(dayjs(top.date)) ? record : top;
  });

export const describeTarget = (target: UserLiftTarget, heaviestWeight?: number) => {
  if (heaviestWeight === undefined) return `Your target is ${target.weight} kg`;
  const toGo = roundToQuarterKg(target.weight - heaviestWeight);
  return toGo > 0
    ? `${toGo} kg to your ${target.weight} kg target`
    : `You reached your ${target.weight} kg target`;
};

const summariseOne = (
  lift: Lift,
  records: LiftRecord[],
  target: UserLiftTarget | undefined,
  now: Dayjs
): LiftSummary => {
  const base = { liftId: lift.id, liftName: lift.name, area: lift.area, isCompound: lift.isCompound };
  if (!records.length) {
    return {
      ...base,
      dateText: "Not logged yet",
      targetText: target && describeTarget(target),
    };
  }
  const heaviest = findHeaviest(records);
  const latestDate = Math.max(...records.map((record) => dayjs(record.date).valueOf()));
  return {
    ...base,
    dateText: formatDate(dayjs(latestDate), now),
    heaviestWeight: heaviest.weight,
    heaviestReps: heaviest.reps || undefined,
    targetText: target && describeTarget(target, heaviest.weight),
    latestDate,
  };
};

// Every lift the person has, most recent set first, then lifts not logged
// yet by name (LIV-F9).
export const summariseLifts = (
  lifts: Lift[],
  records: LiftRecord[],
  targetsByLiftId: Record<string, UserLiftTarget>,
  now: Dayjs = dayjs()
): LiftSummary[] => {
  const summaries = lifts.map((lift) =>
    summariseOne(
      lift,
      records.filter((record) => record.liftId === lift.id),
      targetsByLiftId[lift.id],
      now
    )
  );
  const logged = summaries
    .filter((summary) => summary.latestDate !== undefined)
    .sort((a, b) => b.latestDate! - a.latestDate!);
  const notLogged = summaries
    .filter((summary) => summary.latestDate === undefined)
    .sort((a, b) => a.liftName.localeCompare(b.liftName));
  return [...logged, ...notLogged];
};
