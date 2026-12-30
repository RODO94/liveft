import { createFileRoute } from "@tanstack/react-router";
import Log from "../pages/Log/Log";
import LogLoading from "../pages/Log/components/LogLoading";
import { readLogSearch } from "../pages/Log/logSteps";
import { redirectUnlessSignedIn } from "../session";
import { useLiftStore } from "../store/liftStore";

export const Route = createFileRoute("/log")({
  beforeLoad: redirectUnlessSignedIn,
  validateSearch: readLogSearch,
  loader: () => useLiftStore.getState().loadLogPage(),
  // Load on arrival only. Moving between steps, or typing a weight, changes
  // the URL but must not fetch everything again.
  shouldReload: ({ cause }) => cause !== "stay",
  // Show loading only if it takes longer than 300 ms (STA-02).
  pendingMs: 300,
  pendingComponent: LogLoading,
  component: Log,
});
