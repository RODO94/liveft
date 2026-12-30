import { isLiftArea, LiftArea } from "../../lifts/liftAreas";
import {
  LiftFilterSearch,
  readLiftFilter,
  writeLiftFilter,
} from "../../lifts/LiftFilters/filterLifts";
import { LogResult } from "./logTypes";

// Each log step has its own URL, so the phone's Back and Forward buttons move
// one step and a reload stays on the same step (NAV-08, NAV-13).
//   /log                                   Which lift?
//   /log?step=new&name=Fro                 Add a new lift, with the typed name
//   /log?step=set&lift=<id>&weight&reps    Weight and reps for one of your lifts
//   /log?step=set&name=Front squat&area=legs&isCompound=true&…
//                                          Weight and reps for a new lift
//   /log?step=done&lift=<id>               Logged. The result is in history state.
// Every step also keeps the filters from "All lifts" (LIV-F8): areas, compoundOnly.
export type LogStepName = "pick" | "new" | "set" | "done";

export interface LogSearch extends LiftFilterSearch {
  step?: Exclude<LogStepName, "pick">;
  lift?: string;
  name?: string;
  // A new lift's main area and compound (LIV-F1, LIV-F2).
  area?: LiftArea;
  isCompound?: boolean;
  weight?: string;
  reps?: string;
}

const STEPS_IN_URL = ["new", "set", "done"] as const;

const readText = (value: unknown): string | undefined =>
  typeof value === "string" || typeof value === "number" ? String(value) : undefined;

// Keeps only the fields a log URL can have. Anything else is dropped.
export const readLogSearch = (search: Record<string, unknown>): LogSearch => {
  const step = STEPS_IN_URL.find((name) => name === search.step);
  return {
    step,
    lift: readText(search.lift),
    name: readText(search.name),
    area: isLiftArea(search.area) ? search.area : undefined,
    isCompound: search.isCompound === true || search.isCompound === "true" || undefined,
    weight: readText(search.weight),
    reps: readText(search.reps),
    ...writeLiftFilter(readLiftFilter(search)),
  };
};

// Later steps are deeper, so moving to an earlier one slides back (LIV-A1).
const STEP_DEPTH: Record<LogStepName, number> = { pick: 0, new: 1, set: 2, done: 3 };

export const findLogStepDepth = (search: unknown): number => {
  const step = readLogSearch((search ?? {}) as Record<string, unknown>).step;
  return STEP_DEPTH[step ?? "pick"];
};

// Kept with each history entry rather than in the URL: the result of logging,
// and which step the entry before this one is, so an in-app Back button can
// go back through history instead of adding to it.
declare module "@tanstack/react-router" {
  interface HistoryState {
    logged?: LogResult;
    stepBefore?: LogStepName;
  }
}
