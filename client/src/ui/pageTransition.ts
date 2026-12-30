import { findLogStepDepth } from "../pages/Log/logSteps";

interface PageLocation {
  pathname: string;
  search?: unknown;
}

// How deep a screen is: sign in, who, all lifts, then a lift or the log flow.
// Each log step is one deeper than the last. Going to a lower number is "back".
const depthOf = ({ pathname, search }: PageLocation): number => {
  if (pathname === "/") return 0;
  if (pathname.startsWith("/who")) return 1;
  if (pathname.startsWith("/home")) return 2;
  if (pathname.startsWith("/log")) return 3 + findLogStepDepth(search);
  return 3;
};

export type PageDirection = "forward" | "back";

export const directionBetween = (
  from: PageLocation,
  to: PageLocation
): PageDirection => (depthOf(to) < depthOf(from) ? "back" : "forward");
