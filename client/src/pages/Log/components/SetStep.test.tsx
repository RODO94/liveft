import { act, useState } from "react";
import { createRoot, Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LogLift } from "../logTypes";
import SetStep from "./SetStep";

const squat: LogLift = {
  id: "squat",
  name: "Squat",
  area: "legs",
  isCompound: true,
  isNew: false,
};

// Like Log: a save that changes the URL re-renders the parent, which then
// passes a new onTyped. Saving the same values again changes nothing.
function SavesAndRerenders({ save }: { save: (weight: string, reps: string) => void }) {
  const [saved, setSaved] = useState("100|5");
  return (
    <SetStep
      lift={squat}
      records={[]}
      initialWeight='100'
      initialReps='5'
      cameFromNew={false}
      onTyped={(weight, reps) => {
        save(weight, reps);
        if (`${weight}|${reps}` !== saved) setSaved(`${weight}|${reps}`);
      }}
      onBack={() => undefined}
      onLogged={() => undefined}
    />
  );
}

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe("SetStep keeps what is typed (NAV-13)", () => {
  it("saves once for one tap on plus, though the parent re-renders", () => {
    const save = vi.fn();
    act(() => root.render(<SavesAndRerenders save={save} />));
    save.mockClear();

    const plus = container.querySelector<HTMLButtonElement>('button[aria-label="2.5 kg more"]')!;
    act(() => plus.click());

    expect(save).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledWith("102.5", "5");
  });
});
