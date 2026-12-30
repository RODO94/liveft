// "Bench press" -> "bench presses", "Squat" -> "squats".
export const pluraliseLiftName = (liftName: string): string => {
  const lowerCaseName = liftName.toLowerCase();
  const takesEs = /(s|x|z|ch|sh)$/.test(lowerCaseName);
  return `${lowerCaseName}${takesEs ? "es" : "s"}`;
};
