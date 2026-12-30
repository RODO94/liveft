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

// The progress chart shows at most a year, so its points stay far enough
// apart to read: the latest month and the 11 before it.
export const CHART_MONTH_COUNT = 12;

export const keepChartMonths = <T extends { month: string }>(monthlyBests: T[]): T[] => {
  const latest = monthlyBests[monthlyBests.length - 1];
  if (!latest) return [];
  const [year, month] = latest.month.split("-").map(Number);
  const earliest = new Date(Date.UTC(year, month - CHART_MONTH_COUNT, 1))
    .toISOString()
    .slice(0, 7);
  return monthlyBests.filter((best) => best.month >= earliest);
};

// Labelling every point makes them overlap from about 8 months. Only the
// latest, the highest and the first are labelled, in that order of
// importance, and a label too close to one already chosen is left out.
// Returns the indexes of the points to label.
export const pickLabelledPoints = (
  points: { x: number; weight: number }[],
  minGap: number
): number[] => {
  if (points.length === 0) return [];
  const latest = points.length - 1;
  const highest = points.reduce(
    (best, point, index) => (point.weight > points[best].weight ? index : best),
    0
  );
  const chosen: number[] = [];
  for (const index of [latest, highest, 0]) {
    const isFarEnough = chosen.every(
      (other) => other !== index && Math.abs(points[other].x - points[index].x) >= minGap
    );
    if (isFarEnough) chosen.push(index);
  }
  return chosen.sort((a, b) => a - b);
};
