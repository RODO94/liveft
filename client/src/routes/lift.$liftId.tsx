import { createFileRoute } from "@tanstack/react-router";
import Lifts from "../pages/Lifts/Lifts";
import LiftLoading from "../pages/Lifts/components/LiftLoading";
import { redirectUnlessSignedIn } from "../session";
import { useLiftStore } from "../store/liftStore";

export const Route = createFileRoute("/lift/$liftId")({
  beforeLoad: redirectUnlessSignedIn,
  loader: ({ params }) => useLiftStore.getState().loadLiftPage(params.liftId),
  // Show loading only if it takes longer than 300 ms (STA-02).
  pendingMs: 300,
  pendingComponent: LiftLoading,
  component: Lifts,
});
