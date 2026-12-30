import { createFileRoute } from "@tanstack/react-router";
import { readLiftFilter, writeLiftFilter } from "../lifts/LiftFilters/filterLifts";
import AddLifts from "../pages/AddLifts/AddLifts";
import LogLoading from "../pages/Log/components/LogLoading";
import { redirectUnlessSignedIn } from "../session";
import { useLiftStore } from "../store/liftStore";

export const Route = createFileRoute("/add-lifts")({
  beforeLoad: redirectUnlessSignedIn,
  // Keeps the filters from "All lifts", so Back returns to them (LIV-F8).
  validateSearch: (search: Record<string, unknown>) =>
    writeLiftFilter(readLiftFilter(search)),
  // True when the person's lifts loaded, so names can be checked (LIV-L3).
  loader: () => useLiftStore.getState().loadOwnLifts(),
  shouldReload: ({ cause }) => cause !== "stay",
  pendingMs: 300,
  pendingComponent: LogLoading,
  component: AddLifts,
});
