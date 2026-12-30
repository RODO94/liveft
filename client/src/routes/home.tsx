import { createFileRoute } from "@tanstack/react-router";
import { Home } from "../pages/Home/Home";
import HomeLoading from "../pages/Home/components/HomeLoading";
import { useLiftStore } from "../store/liftStore";

export const Route = createFileRoute("/home")({
  loader: () => useLiftStore.getState().loadHomePage(),
  // Show the skeleton only if loading takes longer than 300 ms (STA-02).
  pendingMs: 300,
  pendingComponent: HomeLoading,
  component: Home,
});
