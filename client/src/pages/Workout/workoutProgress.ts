import { parseWorkoutProgress, WorkoutProgress } from "./workoutResume";

// The side effects of resuming a workout: this is the only file that touches
// storage. It is localStorage, so progress survives a reload and a page the
// phone discarded. Every call is wrapped because storage can be blocked or full,
// and the workout must run without it.

const keyFor = (userId: string, liftId: string): string => `liveft:workout:${userId}:${liftId}`;

const findUserId = (): string | null => {
  try {
    return window.sessionStorage.getItem("userId");
  } catch {
    return null;
  }
};

export const saveWorkoutProgress = (liftId: string, progress: WorkoutProgress): void => {
  const userId = findUserId();
  if (!userId) return;
  try {
    window.localStorage.setItem(keyFor(userId, liftId), JSON.stringify(progress));
  } catch (error) {
    console.error("Could not save workout progress:", error);
  }
};

export const forgetWorkoutProgress = (liftId: string): void => {
  const userId = findUserId();
  if (!userId) return;
  try {
    window.localStorage.removeItem(keyFor(userId, liftId));
  } catch (error) {
    console.error("Could not forget workout progress:", error);
  }
};

// Null when nothing is saved. Anything that does not parse is forgotten.
export const readWorkoutProgress = (liftId: string): WorkoutProgress | null => {
  const userId = findUserId();
  if (!userId) return null;
  try {
    const text = window.localStorage.getItem(keyFor(userId, liftId));
    if (text === null) return null;
    const progress = parseWorkoutProgress(JSON.parse(text));
    if (!progress) forgetWorkoutProgress(liftId);
    return progress;
  } catch {
    forgetWorkoutProgress(liftId);
    return null;
  }
};
