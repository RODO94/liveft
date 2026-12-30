import { Celebration } from "../../lifts/liftMaths";

// One set logged during this workout. Each is a normal record (LIV-K1).
export interface WorkoutSet {
  setNumber: number;
  recordId: string;
  weight: number;
  reps: number;
  celebration: Celebration | null;
}

export interface WorkoutNoticeMessage {
  text: string;
  canUndo: boolean;
}
