// What this browser tab remembers about who is using the app. Each function
// that writes says so in its name.
const ENTERED_KEY = "hasEnteredPassword";

export const hasEnteredPassword = (): boolean =>
  window.sessionStorage.getItem(ENTERED_KEY) === "true";

export const rememberPasswordEntered = (): void =>
  window.sessionStorage.setItem(ENTERED_KEY, "true");

export const rememberPerson = (person: { id: string; name: string }): void => {
  window.sessionStorage.setItem("userId", person.id);
  window.sessionStorage.setItem("name", person.name);
};
