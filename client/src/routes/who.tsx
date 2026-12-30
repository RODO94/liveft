import { createFileRoute, redirect } from "@tanstack/react-router";
import Who from "../pages/Who/Who";
import { hasEnteredPassword } from "../session";

export const Route = createFileRoute("/who")({
  // Choosing a person comes after the password.
  beforeLoad: () => {
    if (!hasEnteredPassword()) throw redirect({ to: "/" });
  },
  component: Who,
});
