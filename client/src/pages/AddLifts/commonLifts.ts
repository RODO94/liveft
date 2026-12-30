import { LiftArea } from "../../lifts/liftAreas";

export interface LiftChoice {
  name: string;
  area: LiftArea;
  isCompound: boolean;
}

// The lifts offered to tick on "Add lifts" (LIV-F10), by main area. Anything
// else is typed in. Order within an area: the most common first.
export const COMMON_LIFTS: LiftChoice[] = [
  { name: "Bench press", area: "chest", isCompound: true },
  { name: "Incline bench press", area: "chest", isCompound: true },
  { name: "Dumbbell bench press", area: "chest", isCompound: true },
  { name: "Dip", area: "chest", isCompound: true },
  { name: "Chest fly", area: "chest", isCompound: false },

  { name: "Barbell row", area: "back", isCompound: true },
  { name: "Pull-up", area: "back", isCompound: true },
  { name: "Chin-up", area: "back", isCompound: true },
  { name: "Lat pulldown", area: "back", isCompound: true },
  { name: "Seated cable row", area: "back", isCompound: true },

  { name: "Overhead press", area: "shoulders", isCompound: true },
  { name: "Push press", area: "shoulders", isCompound: true },
  { name: "Dumbbell shoulder press", area: "shoulders", isCompound: true },
  { name: "Lateral raise", area: "shoulders", isCompound: false },
  { name: "Face pull", area: "shoulders", isCompound: false },

  { name: "Barbell curl", area: "arms", isCompound: false },
  { name: "Hammer curl", area: "arms", isCompound: false },
  { name: "Triceps pushdown", area: "arms", isCompound: false },
  { name: "Skull crusher", area: "arms", isCompound: false },
  { name: "Close-grip bench press", area: "arms", isCompound: true },

  { name: "Squat", area: "legs", isCompound: true },
  { name: "Front squat", area: "legs", isCompound: true },
  { name: "Deadlift", area: "legs", isCompound: true },
  { name: "Romanian deadlift", area: "legs", isCompound: true },
  { name: "Leg press", area: "legs", isCompound: true },
  { name: "Lunge", area: "legs", isCompound: true },
  { name: "Hip thrust", area: "legs", isCompound: true },
  { name: "Power clean", area: "legs", isCompound: true },
  { name: "Leg curl", area: "legs", isCompound: false },
  { name: "Leg extension", area: "legs", isCompound: false },
  { name: "Calf raise", area: "legs", isCompound: false },

  { name: "Plank", area: "core", isCompound: false },
  { name: "Hanging leg raise", area: "core", isCompound: false },
  { name: "Ab wheel rollout", area: "core", isCompound: false },
  { name: "Cable crunch", area: "core", isCompound: false },
];
