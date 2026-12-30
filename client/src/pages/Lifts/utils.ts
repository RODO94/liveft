// "Bench press" -> "bench presses", "Squat" -> "squats".
export const pluraliseLiftName = (liftName: string): string => {
  const lowerCaseName = liftName.toLowerCase();
  const takesEs = /(s|x|z|ch|sh)$/.test(lowerCaseName);
  return `${lowerCaseName}${takesEs ? "es" : "s"}`;
};

// What the delete dialog says is lost (MSG-04). Names only what exists: no
// target is mentioned when there is none.
const describeLoss = (setCount: number, hasTarget: boolean): string => {
  if (setCount > 0) {
    const sets = `${setCount} ${setCount === 1 ? "set" : "sets"}`;
    return `Its ${sets}${hasTarget ? " and your target" : ""} will be deleted.`;
  }
  return hasTarget
    ? "Your target for it will be deleted."
    : "Nothing is logged for it.";
};

export const describeLiftDeletion = (
  liftName: string,
  setCount: number,
  hasTarget: boolean
): { title: string; message: string } => ({
  title: `Delete ${liftName.toLowerCase()}?`,
  message: `${describeLoss(setCount, hasTarget)} You cannot undo this.`,
});
