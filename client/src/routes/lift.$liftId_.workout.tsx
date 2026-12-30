import { createFileRoute } from "@tanstack/react-router";
import Workout from "../pages/Workout/Workout";
import { readWorkoutSearch } from "../pages/Workout/workoutResume";
import { redirectUnlessSignedIn } from "../session";
import { useLiftStore } from "../store/liftStore";

// Not nested in the lift page: a workout is a screen of its own.
export const Route = createFileRoute("/lift/$liftId_/workout")({
  beforeLoad: redirectUnlessSignedIn,
  validateSearch: readWorkoutSearch,
  loader: ({ params }) => useLiftStore.getState().loadLiftPage(params.liftId),
  component: Workout,
});
