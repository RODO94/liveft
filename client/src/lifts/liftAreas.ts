// LIV-F1: every lift has one main area. Compound is separate (LIV-F2).
export const LIFT_AREAS = ["chest", "back", "shoulders", "arms", "legs", "core"] as const;
export type LiftArea = (typeof LIFT_AREAS)[number];

export const isLiftArea = (value: unknown): value is LiftArea =>
  LIFT_AREAS.some((area) => area === value);

export const formatAreaName = (area: LiftArea) =>
  area[0].toUpperCase() + area.slice(1);
