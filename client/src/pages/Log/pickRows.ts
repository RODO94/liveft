import dayjs from "dayjs";
import { formatReps, newestFirst } from "../../lifts/liftMaths";
import { Lift, LiftRecord } from "../../types/lifts";

export interface PickRow {
  lift: Lift;
  last: string;
}

// The person's own lifts. Those they have logged come first, most recent set
// first, then lifts they have not logged yet, by name.
export const buildPickRows = (
  ownLifts: Lift[],
  usersLifts: LiftRecord[]
): PickRow[] => {
  const latestByLift = new Map<string, LiftRecord>();
  newestFirst(usersLifts).forEach((record) => {
    if (!latestByLift.has(record.liftId)) latestByLift.set(record.liftId, record);
  });

  const describe = (lift: Lift): PickRow => {
    const latest = latestByLift.get(lift.id);
    if (!latest) return { lift, last: "Not logged yet" };
    const sets = latest.reps
      ? `${latest.weight} kg for ${formatReps(latest.reps)}`
      : `${latest.weight} kg`;
    return { lift, last: `Last: ${sets}, ${dayjs(latest.date).format("D MMM")}` };
  };

  const logged = ownLifts
    .filter((lift) => latestByLift.has(lift.id))
    .sort(
      (a, b) =>
        dayjs(latestByLift.get(b.id)!.date).valueOf() -
        dayjs(latestByLift.get(a.id)!.date).valueOf()
    );
  const unlogged = ownLifts
    .filter((lift) => !latestByLift.has(lift.id))
    .sort((a, b) => a.name.localeCompare(b.name));
  return [...logged, ...unlogged].map(describe);
};

// LIV-L6: a search box once there are 8 or more lifts.
export const SEARCH_FROM_LIFT_COUNT = 8;

export const filterPickRows = (rows: PickRow[], query: string): PickRow[] => {
  const words = query.trim().toLowerCase();
  return words
    ? rows.filter((row) => row.lift.name.toLowerCase().includes(words))
    : rows;
};
