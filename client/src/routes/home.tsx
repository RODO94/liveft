import { createFileRoute } from "@tanstack/react-router";
import { readLiftFilter, writeLiftFilter } from "../lifts/LiftFilters/filterLifts";
import { Home } from "../pages/Home/Home";
import HomeLoading from "../pages/Home/components/HomeLoading";
import { redirectUnlessSignedIn } from "../session";
import { useLiftStore } from "../store/liftStore";

export const Route = createFileRoute("/home")({
  beforeLoad: redirectUnlessSignedIn,
  // The filters live in the URL (LIV-F8).
  validateSearch: (search: Record<string, unknown>) =>
    writeLiftFilter(readLiftFilter(search)),
  loader: () => useLiftStore.getState().loadHomePage(),
  // Load on arrival only: changing a filter must not fetch everything again.
  shouldReload: ({ cause }) => cause !== "stay",
  // Show the skeleton only if loading takes longer than 300 ms (STA-02).
  pendingMs: 300,
  pendingComponent: HomeLoading,
  component: Home,
});
