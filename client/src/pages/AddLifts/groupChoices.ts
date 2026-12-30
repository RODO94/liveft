import { findLiftMatches } from "../../lifts/findLiftMatches";
import { LIFT_AREAS, LiftArea } from "../../lifts/liftAreas";
import { Lift } from "../../types/lifts";
import { LiftChoice } from "./commonLifts";

export interface ChoiceRow extends LiftChoice {
  key: string; // the name, ignoring case: one row per name
  isOwned: boolean; // already one of the person's lifts (LIV-L3)
}

export interface ChoiceGroup {
  area: LiftArea;
  rows: ChoiceRow[];
}

export const toChoiceKey = (name: string) => name.trim().toLowerCase().replace(/\s+/g, " ");

const isOwnedBy = (ownLifts: Lift[], name: string) =>
  Boolean(findLiftMatches(name, ownLifts).exact);

// The list to tick from, grouped by area (LIV-F10): the common lifts, then
// any typed in. Lifts the person already has stay in the list, marked, so
// they can see they have them.
export const groupChoices = (
  common: LiftChoice[],
  typed: LiftChoice[],
  ownLifts: Lift[]
): ChoiceGroup[] => {
  const seen = new Set<string>();
  const rows: ChoiceRow[] = [];
  [...common, ...typed].forEach((choice) => {
    const key = toChoiceKey(choice.name);
    if (seen.has(key)) return;
    seen.add(key);
    rows.push({ ...choice, key, isOwned: isOwnedBy(ownLifts, choice.name) });
  });
  return LIFT_AREAS.map((area) => ({
    area,
    rows: rows.filter((row) => row.area === area),
  }));
};

export type TypedNameCheck =
  | { result: "empty" }
  | { result: "owned"; name: string }
  | { result: "listed"; key: string; area: LiftArea }
  | { result: "new"; name: string };

// A typed name is new, already in the list (so it is ticked instead), or
// one of the person's lifts (LIV-L3).
export const checkTypedName = (
  typed: string,
  rows: ChoiceRow[],
  ownLifts: Lift[]
): TypedNameCheck => {
  const name = typed.trim().replace(/\s+/g, " ");
  if (!name) return { result: "empty" };
  const owned = findLiftMatches(name, ownLifts).exact;
  if (owned) return { result: "owned", name: owned.name };
  const listed = rows.find((row) => row.key === toChoiceKey(name));
  if (listed) return { result: "listed", key: listed.key, area: listed.area };
  return { result: "new", name: name[0].toUpperCase() + name.slice(1) };
};
