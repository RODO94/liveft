import express, { Router } from "express";
import {
  addNewLift,
  addNewLiftWithRecord,
  deleteLift,
  getAllLifts,
} from "../controllers/lifts.js";

const router = express.Router();

router.route("/").get(getAllLifts).post(addNewLift);
router.post("/with-record/user/:userId", addNewLiftWithRecord);
router.delete("/:liftId", deleteLift);

export const liftRoutes: Router = router;
