import express, { Router } from "express";
import {
  addNewTarget,
  getTargetById,
  getUserTargets,
  updateTarget,
} from "../controllers/lift-targets.js";

const router = express.Router();

router.get("/user/:userId", getUserTargets);

router
  .route("/user/:userId/lift/:liftId")
  .get(getTargetById)
  .post(addNewTarget);

router.put("/target/:targetId", updateTarget);
export const liftTargetRoutes: Router = router;
