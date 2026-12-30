import { z } from "zod";

// What the client sends and receives. The weight is never stored: it is a
// percentage of the max for these reps, worked out from the records (LIV-K2).
export const workoutPlanSchema = z.object({
  sets: z.number().int().min(1).max(10),
  reps: z.number().int().min(1).max(100),
  percent: z.number().int().min(5).max(100).multipleOf(5),
  restSeconds: z.number().int().min(15).max(600).multipleOf(15),
});

export type WorkoutPlan = z.infer<typeof workoutPlanSchema>;
