import { createFileRoute } from "@tanstack/react-router";
import SignIn from "../pages/SignIn/SignIn";

export const Route = createFileRoute("/")({
  component: SignIn,
});
