import axios from "axios";
import { z } from "zod";
import { Result } from "../types/request";
import { userSchema } from "../types/users";
import { WorkoutPlan, WorkoutPlanShape } from "../types/workoutPlans";
import { apiUrl, errorResponse } from "./utils";

const planUrl = (userId: string, liftId: string) =>
  `${apiUrl}/workout-plans/user/${userId}/lift/${liftId}`;

// A 404 means no workout has been planned for this lift yet.
export const getWorkoutPlan = async (
  userId: string,
  liftId: string
): Result<WorkoutPlan> => {
  try {
    userSchema.pick({ id: true }).parse({ id: userId });
    z.string().parse(liftId);
    const {
      data: { data },
    } = await axios.get(planUrl(userId, liftId));
    return { success: true, data: WorkoutPlanShape.parse(data) };
  } catch (error) {
    return { success: false, error: errorResponse(error) };
  }
};

export const saveWorkoutPlan = async (
  userId: string,
  liftId: string,
  plan: WorkoutPlan
): Result<WorkoutPlan> => {
  try {
    userSchema.pick({ id: true }).parse({ id: userId });
    z.string().parse(liftId);
    WorkoutPlanShape.parse(plan);
    const {
      data: { data },
    } = await axios.put(planUrl(userId, liftId), plan);
    return { success: true, data: WorkoutPlanShape.parse(data) };
  } catch (error) {
    return { success: false, error: errorResponse(error) };
  }
};
