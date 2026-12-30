import { RequestHandler } from "express";
import { z } from "zod";
import { prisma } from "../database.js";
import { WorkoutPlans } from "../generated/prisma/client.js";
import { WorkoutPlan, workoutPlanSchema } from "../types/workoutPlans.js";
import { findOwnLift } from "./utils.js";

const mapPlanForClient = (plan: WorkoutPlans): WorkoutPlan => ({
  sets: plan.sets,
  reps: plan.reps,
  percent: plan.percent,
  restSeconds: plan.rest_seconds,
});

const readIds = (params: Record<string, unknown>) => ({
  userId: z.string().parse(params.userId),
  liftId: z.string().parse(params.liftId),
});

// The last plan for one lift (LIV-K1). No plan yet is a 404, which the client
// treats as "start from the defaults".
export const getWorkoutPlan: RequestHandler = async (req, res) => {
  try {
    const { userId, liftId } = readIds(req.params);
    const plan = await prisma.workoutPlans.findUnique({
      where: { user_id_lift_id: { user_id: userId, lift_id: liftId } },
    });
    if (!plan) {
      res.status(404).send({ message: "No workout plan yet" });
      return;
    }
    res.status(200).send({ message: "Workout plan retrieved", data: mapPlanForClient(plan) });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).send(error.message);
    } else if (error instanceof Error) {
      console.error(error.message);
      res.status(500).send("Server Error");
    }
  }
};

// Saves the plan a workout started with, replacing the last one. Only on a
// lift its person owns (LIV-L8).
export const saveWorkoutPlan: RequestHandler = async (req, res) => {
  try {
    const { userId, liftId } = readIds(req.params);
    const plan = workoutPlanSchema.parse(req.body);
    if (!(await findOwnLift(userId, liftId))) {
      res.status(404).send("Lift not found");
      return;
    }

    const columns = {
      sets: plan.sets,
      reps: plan.reps,
      percent: plan.percent,
      rest_seconds: plan.restSeconds,
      updated_at: new Date().toISOString(),
    };
    const saved = await prisma.workoutPlans.upsert({
      where: { user_id_lift_id: { user_id: userId, lift_id: liftId } },
      update: columns,
      create: { ...columns, id: crypto.randomUUID(), user_id: userId, lift_id: liftId },
    });

    res.status(200).send({ message: "Workout plan saved", data: mapPlanForClient(saved) });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).send(error.message);
    } else if (error instanceof Error) {
      console.error(error.message);
      res.status(500).send("Server Error");
    }
  }
};
