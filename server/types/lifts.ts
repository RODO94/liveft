import { z } from "zod";

// LIV-F1: every lift has one main area.
export const LIFT_AREAS = ["chest", "back", "shoulders", "arms", "legs", "core"] as const;
export type LiftArea = (typeof LIFT_AREAS)[number];

// The API shape. The database calls isCompound `is_compound` (LIV-F2).
export const liftSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1),
  slug: z.string().min(1),
  area: z.enum(LIFT_AREAS),
  isCompound: z.boolean(),
});

export type LiftType = z.infer<typeof liftSchema>;
