import { createFileRoute } from "@tanstack/react-router";
import Log from "../pages/Log/Log";
import { redirectUnlessSignedIn } from "../session";
import { useLiftStore } from "../store/liftStore";

export const Route = createFileRoute("/log")({
  beforeLoad: redirectUnlessSignedIn,
  loader: () => useLiftStore.getState().loadLogPage(),
  component: Log,
});
