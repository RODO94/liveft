import express, { Router } from "express";
import {
  addNewLift,
  addNewLiftWithRecord,
  deleteLiftIfUnused,
  deleteLiftWithEverything,
  getUserLifts,
} from "../controllers/lifts.js";

const router = express.Router();

// Every lift belongs to one person, so every route names the person.
router.route("/user/:userId").get(getUserLifts).post(addNewLift);
router.post("/with-record/user/:userId", addNewLiftWithRecord);
// Undo on a new lift's first set: removes the lift only if it has no records.
router.delete("/:liftId/user/:userId/if-unused", deleteLiftIfUnused);
// "Delete lift": removes the lift with all its records and targets.
router.delete("/:liftId/user/:userId", deleteLiftWithEverything);

export const liftRoutes: Router = router;
