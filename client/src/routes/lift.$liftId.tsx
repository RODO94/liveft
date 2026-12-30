import { createFileRoute } from "@tanstack/react-router";
import Lifts from "../pages/Lifts/Lifts";
import { redirectUnlessSignedIn } from "../session";
import { useLiftStore } from "../store/liftStore";

export const Route = createFileRoute("/lift/$liftId")({
  beforeLoad: redirectUnlessSignedIn,
  loader: ({ params }) => useLiftStore.getState().loadLiftPage(params.liftId),
  component: Lifts,
});
