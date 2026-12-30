import express, { Router } from "express";
import { getWorkoutPlan, saveWorkoutPlan } from "../controllers/workout-plans.js";

const router = express.Router();

router
  .route("/user/:userId/lift/:liftId")
  .get(getWorkoutPlan)
  .put(saveWorkoutPlan);

export const workoutPlanRoutes: Router = router;
