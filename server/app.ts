import express from "express";
import cors from "cors";
import { liftRoutes } from "./routes/lifts.js";
import { liftRecordsRoutes } from "./routes/lift-records.js";
import { liftTargetRoutes } from "./routes/lift-targets.js";
import { userRoutes } from "./routes/users.js";
import { workoutPlanRoutes } from "./routes/workout-plans.js";

const app = express();

app.use(express.json());
app.use(cors({
  origin: [
    "https://liveft.netlify.app",
    "http://localhost:5173",
  ],
}));

app.get("/", (_req, res) => {
  res.send("Hello World");
});

app.use("/lifts", liftRoutes);
app.use("/lift-records", liftRecordsRoutes);
app.use("/lift-targets", liftTargetRoutes);
app.use("/users", userRoutes);
app.use("/workout-plans", workoutPlanRoutes);

export default app;
