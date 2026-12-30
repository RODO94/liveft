import { useState } from "react";
import { findRepsError, findWeightError } from "../liftMaths";

export const WEIGHT_FIELD_ID = "set-weight";
export const REPS_FIELD_ID = "set-reps";

const focusField = (id: string) => document.getElementById(id)?.focus();

// The weight and reps being typed, with their errors. Used by the log screen
// and by the drawer that logs or edits a set.
export function useSetDraft(initialWeight: string, initialReps: string) {
  const [weight, setWeightText] = useState(initialWeight);
  const [reps, setRepsText] = useState(initialReps);
  const [weightError, setWeightError] = useState<string | null>(null);
  const [repsError, setRepsError] = useState<string | null>(null);

  // Returns the set when both fields are valid. Otherwise shows the errors and
  // moves focus to the first invalid field (ERR-07).
  const validate = (): { weight: number; reps: number } | null => {
    const nextWeightError = findWeightError(weight);
    const nextRepsError = findRepsError(reps);
    setWeightError(nextWeightError);
    setRepsError(nextRepsError);
    if (nextWeightError) focusField(WEIGHT_FIELD_ID);
    else if (nextRepsError) focusField(REPS_FIELD_ID);
    if (nextWeightError || nextRepsError) return null;
    return { weight: parseFloat(weight), reps: Number(reps) };
  };

  return {
    weight,
    reps,
    weightError,
    repsError,
    setWeight: (value: string) => {
      setWeightText(value);
      setWeightError(null);
    },
    setReps: (value: string) => {
      setRepsText(value);
      setRepsError(null);
    },
    validate,
  };
}

export type SetDraft = ReturnType<typeof useSetDraft>;
