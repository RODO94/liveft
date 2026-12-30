import { flushSync } from "react-dom";

// How deep a screen is: sign in, who, all lifts, a lift or the log flow, then
// a lift's workout.
// Going to a lower number is "back".
const depthOf = (pathname: string): number => {
  if (pathname === "/") return 0;
  if (pathname.startsWith("/who")) return 1;
  if (pathname.startsWith("/home")) return 2;
  if (pathname.endsWith("/workout")) return 4;
  return 3;
};

export type PageDirection = "forward" | "back";

export const directionBetween = (from: string, to: string): PageDirection =>
  depthOf(to) < depthOf(from) ? "back" : "forward";

// Runs a state change as a page transition (steps inside /log). Where view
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
