import { z } from "zod";

// The plan a workout starts from. No weight: it is a percentage of the max for
// the planned reps, worked out from the records each time (LIV-K2).
export const WorkoutPlanShape = z.object({
  sets: z.number().int().min(1).max(10),
  reps: z.number().int().min(1).max(100),
  percent: z.number().int().min(5).max(100),
  restSeconds: z.number().int().min(15).max(600),
});

export type WorkoutPlan = z.infer<typeof WorkoutPlanShape>;
