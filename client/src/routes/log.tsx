import { createFileRoute } from "@tanstack/react-router";
import Log from "../pages/Log/Log";
import { useLiftStore } from "../store/liftStore";

export const Route = createFileRoute("/log")({
  loader: () => useLiftStore.getState().loadLogPage(),
  component: Log,
});
