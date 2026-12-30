import { redirect } from "@tanstack/react-router";

// What this browser tab remembers about who is using the app. Each function
// that writes says so in its name.
const ENTERED_KEY = "hasEnteredPassword";

export const hasEnteredPassword = (): boolean =>
  window.sessionStorage.getItem(ENTERED_KEY) === "true";

export const hasChosenPerson = (): boolean =>
  Boolean(window.sessionStorage.getItem("userId"));

export const rememberPasswordEntered = (): void =>
  window.sessionStorage.setItem(ENTERED_KEY, "true");

export const rememberPerson = (person: { id: string; name: string }): void => {
  window.sessionStorage.setItem("userId", person.id);
  window.sessionStorage.setItem("name", person.name);
};

// For a route's beforeLoad: sends people who are not signed in to the step
// they are missing, instead of showing a load error (MSG-01).
export const redirectUnlessSignedIn = (): void => {
  if (!hasEnteredPassword()) throw redirect({ to: "/" });
  if (!hasChosenPerson()) throw redirect({ to: "/who" });
};
