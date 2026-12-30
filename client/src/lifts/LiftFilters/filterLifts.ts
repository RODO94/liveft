import { LIFT_AREAS, LiftArea } from "../liftAreas";

// What "All lifts" and "Which lift?" are filtered by (LIV-F5). Areas add
// together; compound only then narrows the result.
export interface LiftFilter {
  areas: LiftArea[];
  isCompoundOnly: boolean;
}

// How a filter is kept in the URL (LIV-F8, FLT-09): ?areas=chest,arms&compoundOnly=true
export interface LiftFilterSearch {
  areas?: string;
  compoundOnly?: boolean;
}

export const NO_LIFT_FILTER: LiftFilter = { areas: [], isCompoundOnly: false };

// LIV-F3: the Filters button appears from 8 lifts.
export const FILTERS_FROM_LIFT_COUNT = 8;

// Unknown areas are dropped, and areas keep the order of LIFT_AREAS, so the
// same filter always has the same URL.
export const readLiftFilter = (search: Record<string, unknown>): LiftFilter => {
  const typed = typeof search.areas === "string" ? search.areas.split(",") : [];
  return {
    areas: LIFT_AREAS.filter((area) => typed.includes(area)),
    isCompoundOnly: search.compoundOnly === true || search.compoundOnly === "true",
  };
};

// Leaves out what is not set, so an unfiltered list has a clean URL.
export const writeLiftFilter = (filter: LiftFilter): LiftFilterSearch => ({
  areas: filter.areas.length ? filter.areas.join(",") : undefined,
  compoundOnly: filter.isCompoundOnly || undefined,
});

export const filterLifts = <T extends { area: LiftArea; isCompound: boolean }>(
  lifts: T[],
  filter: LiftFilter
): T[] =>
  lifts.filter(
    (lift) =>
      (filter.areas.length === 0 || filter.areas.includes(lift.area)) &&
      (!filter.isCompoundOnly || lift.isCompound)
  );

export const countActiveFilters = (filter: LiftFilter) =>
  filter.areas.length + (filter.isCompoundOnly ? 1 : 0);

export const toggleArea = (filter: LiftFilter, area: LiftArea): LiftFilter => ({
  ...filter,
  areas: filter.areas.includes(area)
    ? filter.areas.filter((chosen) => chosen !== area)
    : LIFT_AREAS.filter((known) => known === area || filter.areas.includes(known)),
});

const joinWithOr = (words: string[]) =>
  words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} or ${words.at(-1)}`;

// LIV-F7: says why nothing matches. "None of your chest or arms lifts are compound."
export const describeNoMatch = (filter: LiftFilter): string => {
  const areas = joinWithOr(filter.areas);
  if (filter.isCompoundOnly && areas) return `None of your ${areas} lifts are compound.`;
  if (filter.isCompoundOnly) return "None of your lifts are compound.";
  return `You have no ${areas} lifts.`;
};

// "9 of 20 lifts"
export const describeShown = (shown: number, total: number) =>
  `${shown} of ${total} ${total === 1 ? "lift" : "lifts"}`;
