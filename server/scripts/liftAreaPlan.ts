// The area and compound flag each existing lift gets (LIV-F1, LIV-F2).
// Pure, so the plan can be checked without a database (liftAreaPlan.test.ts).
// Names are matched ignoring case and spacing, as LIV-L3 matches names.
import { LiftArea } from "../types/lifts.js";

export interface AreaChoice {
  area: LiftArea;
  isCompound: boolean;
}

// Reviewed by the owner before it is applied. A lift whose name is not here
// stops the script, so nothing is ever guessed.
export const AREA_BY_NAME: Record<string, AreaChoice> = {
  squat: { area: "legs", isCompound: true },
  deadlift: { area: "legs", isCompound: true },
  "bench press": { area: "chest", isCompound: true },
  "power clean": { area: "legs", isCompound: true },
  thrusters: { area: "legs", isCompound: true },
};

export interface PlanLift {
  id: string;
  name: string;
  userId: string;
}

export interface AreaPlan {
  assignments: (PlanLift & AreaChoice)[];
  unknownNames: PlanLift[];
}

export const normaliseLiftName = (name: string) =>
  name.trim().toLowerCase().replace(/\s+/g, " ");

export const planLiftAreas = (
  lifts: PlanLift[],
  areaByName: Record<string, AreaChoice> = AREA_BY_NAME
): AreaPlan => {
  const assignments: AreaPlan["assignments"] = [];
  const unknownNames: PlanLift[] = [];
  lifts.forEach((lift) => {
    const choice = areaByName[normaliseLiftName(lift.name)];
    if (choice) assignments.push({ ...lift, ...choice });
    else unknownNames.push(lift);
  });
  return { assignments, unknownNames };
};
