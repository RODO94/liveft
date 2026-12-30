import { useState } from "react";
import { findLiftMatches } from "../../../lifts/findLiftMatches";
import { Lift } from "../../../types/lifts";
import { cx } from "../../../ui/cx";
import shared from "../../../ui/shared.module.css";
import StepLayout, { BackButton, StepHeading } from "./StepLayout";
import styles from "./NewLift.module.css";

interface NewLiftProps {
  initialName: string;
  allLifts: Lift[];
  direction: "over" | "back";
  onBack: () => void;
  onContinue: (name: string) => void;
  onPickMatch: (lift: Lift) => void;
}

// Step 1b: a name for a lift that is not in the list. It is checked against
// every lift in the shared list, ignoring case, and the match is offered
// instead (LIV-L3). Nothing is saved until the first set is logged (LIV-L4).
export default function NewLift({
  initialName,
  allLifts,
  direction,
  onBack,
  onContinue,
  onPickMatch,
}: NewLiftProps) {
  const [name, setName] = useState(initialName);
  const [error, setError] = useState<string | null>(null);
  const { exact, similar } = findLiftMatches(name, allLifts);

  const next = () => {
    const typed = name.trim();
    const nextError = !typed
      ? "Enter the name of the lift"
      : exact
        ? `You already have ${exact.name.toLowerCase()}. Log it, or enter a different name`
        : null;
    setError(nextError);
    if (nextError) {
      document.getElementById("lift-name")?.focus(); // ERR-07
      return;
    }
    onContinue(typed[0].toUpperCase() + typed.slice(1));
  };

  return (
    <StepLayout
      direction={direction}
      header={
        <>
          <BackButton label='Choose another lift' onClick={onBack} />
          <StepHeading documentTitle='Add a new lift'>Add a new lift</StepHeading>
        </>
      }
      footer={
        <button
          type='button'
          className={cx(shared.button, shared.primaryButton)}
          onClick={next}
        >
          Continue
        </button>
      }
    >
      <main className={styles.main}>
        <label htmlFor='lift-name' className={styles.label}>
          Name of the lift
        </label>
        <p id='lift-name-help' className={cx(shared.muted, styles.help)}>
          For example, front squat
        </p>
        {error && (
          <p id='lift-name-error' className={styles.error}>
            <svg
              className={styles.errorIcon}
              aria-hidden='true'
              width='20'
              height='20'
              viewBox='0 0 20 20'
              fill='none'
              stroke='currentColor'
              strokeWidth='2'
              strokeLinecap='round'
            >
              <circle cx='10' cy='10' r='8' />
              <path d='M10 6v5M10 14v0.01' />
            </svg>
            {error}
          </p>
        )}
        <input
          id='lift-name'
          type='text'
          autoComplete='off'
          autoCapitalize='sentences'
          className={styles.input}
          value={name}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "lift-name-help lift-name-error" : "lift-name-help"}
          onChange={(event) => {
            setName(event.target.value);
            setError(null);
          }}
        />
        <p role='status' className={styles.matchSummary}>
          {similar.length === 0
            ? name.trim().length > 2
              ? "No matches"
              : ""
            : exact
              ? "You already have this lift"
              : `${similar.length} ${similar.length === 1 ? "lift" : "lifts"} you already have may match`}
        </p>
        {similar.length > 0 && (
          <>
            <p className={styles.matchTitle}>
              {exact ? "Log it instead?" : "Did you mean one you already have?"}
            </p>
            <ul className={styles.matches}>
              {similar.map((lift) => (
                <li key={lift.id}>
                  <button
                    type='button'
                    className={styles.match}
                    onClick={() => onPickMatch(lift)}
                  >
                    <span>{`Log ${lift.name.toLowerCase()} instead`}</span>
                    <svg
                      aria-hidden='true'
                      width='20'
                      height='20'
                      viewBox='0 0 20 20'
                      fill='none'
                      stroke='currentColor'
                      strokeWidth='2'
                      strokeLinecap='round'
                      strokeLinejoin='round'
                    >
                      <path d='M8 5l5 5-5 5' />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </main>
    </StepLayout>
  );
}
