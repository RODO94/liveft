import { LiftArea } from "../../lifts/liftAreas";
import { Celebration } from "../../lifts/liftMaths";

// A lift being logged. One named while logging has an id but is not saved
// until its first set is logged, together with that set.
export interface LogLift {
  id: string;
  name: string;
  area: LiftArea;
  isCompound: boolean;
  isNew: boolean;
}

export interface LogResult {
  weight: number;
  reps: number;
  recordId: string;
  isNewLift: boolean; // its first set created the lift
  celebration: Celebration | null; // null for an ordinary set (LIV-A5)
  title: string; // "New 5-rep max", "Set logged", "Squat added"
}
