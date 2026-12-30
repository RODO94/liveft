import { Celebration } from "../../lifts/liftMaths";

// A lift being logged. A new one has an id but is not saved until its first
// set is logged (LIV-L4).
export interface LogLift {
  id: string;
  name: string;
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
