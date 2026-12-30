import "./index.css";
import "./ui/tokens.css";
import "./ui/pageTransition.css";
import { StrictMode } from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider, createRouter } from "@tanstack/react-router";

// Import the generated route tree
import { routeTree } from "./routeTree.gen";
import { directionBetween } from "./ui/pageTransition";

// Create a new router instance
const router = createRouter({
  routeTree,
  // NAV-13: Back returns to where you were in a list. Scrolling happens
  // inside each page's scroller, so a scroller that should be restored
  // carries a data-scroll-restoration-id.
  scrollRestoration: true,
  // LIV-A1: every navigation is a page transition, in the right direction.
  defaultViewTransition: {
    types: ({ fromLocation, toLocation }) => [
      directionBetween(fromLocation ?? { pathname: "/" }, toLocation),
    ],
  },
});

// Register the router instance for type safety
declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

// Render the app
const rootElement = document.getElementById("root")!;
if (!rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <StrictMode>
      <RouterProvider router={router} />
    </StrictMode>
  );
}
