import { flushSync } from "react-dom";
import { findLogStepDepth } from "../pages/Log/logSteps";

interface PageLocation {
  pathname: string;
  search?: unknown;
}

// How deep a screen is: sign in, who, all lifts, a lift or the log flow, then
// a lift's workout. Each log step is one deeper than the last. Going to a
// lower number is "back".
const depthOf = ({ pathname, search }: PageLocation): number => {
  if (pathname === "/") return 0;
  if (pathname.startsWith("/who")) return 1;
  if (pathname.startsWith("/home")) return 2;
  if (pathname.startsWith("/log")) return 3 + findLogStepDepth(search);
  if (pathname.endsWith("/workout")) return 4;
  return 3;
};

export type PageDirection = "forward" | "back";

export const directionBetween = (
  from: PageLocation,
  to: PageLocation
): PageDirection => (depthOf(to) < depthOf(from) ? "back" : "forward");

// Runs a state change as a page transition (screens inside a workout). Where view
// transitions are not available the change is simply made at once.
export const startPageTransition = (
  direction: PageDirection,
  update: () => void
): void => {
  const start = document.startViewTransition?.bind(document) as unknown as
    | ((options: { update: () => void; types: string[] }) => unknown)
    | undefined;
  if (!start) {
    update();
    return;
  }
  try {
    start({ update: () => flushSync(update), types: [direction] });
  } catch {
    update();
  }
};
