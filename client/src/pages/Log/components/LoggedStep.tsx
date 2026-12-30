import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { formatReps } from "../../../lifts/liftMaths";
import { useLiftStore } from "../../../store/liftStore";
import { cx } from "../../../ui/cx";
import shared from "../../../ui/shared.module.css";
import { LogLift, LogResult } from "../logTypes";
import StepLayout, { StepHeading } from "./StepLayout";
import styles from "./LoggedStep.module.css";

interface LoggedStepProps {
  lift: LogLift;
  logged: LogResult;
  direction: "over" | "back";
  onUndone: (isLiftRemoved: boolean) => void;
  onPickAnother: () => void;
  onLogAnother: () => void;
}

// Step 3 (LIV-L1, LIV-L2, LIV-L5): confirmation, with Undo and "Log another set".
export default function LoggedStep({
  lift,
  logged,
  direction,
  onUndone,
  onPickAnother,
  onLogAnother,
}: LoggedStepProps) {
  const undoLoggedRecord = useLiftStore((state) => state.undoLoggedRecord);
  const [hasUndoFailed, setHasUndoFailed] = useState(false);
  const [isBusy, setIsBusy] = useState(false);

  const undo = async () => {
    setIsBusy(true);
    setHasUndoFailed(false);
    const { isUndone, isLiftRemoved } = await undoLoggedRecord(
      lift.id,
      logged.recordId,
      logged.isNewLift
    );
    setIsBusy(false);
    if (isUndone) onUndone(isLiftRemoved);
    else setHasUndoFailed(true);
  };

  return (
    <StepLayout
      direction={direction}
      hasFooterBar={false}
      footer={
        <>
          <button
            type='button'
            className={cx(shared.button, shared.outlineButton, shared.fullWidth)}
            onClick={onPickAnother}
          >
            Log a different lift
          </button>
          <Link
            to='/home'
            className={cx(shared.button, shared.outlineButton, shared.fullWidth)}
          >
            See all lifts
          </Link>
          <button
            type='button'
            className={cx(shared.button, shared.primaryButton)}
            onClick={onLogAnother}
          >
            {`Log another ${lift.name.toLowerCase()} set`}
          </button>
        </>
      }
    >
      <main className={styles.main}>
        <svg
          aria-hidden='true'
          width='56'
          height='56'
          viewBox='0 0 56 56'
          fill='none'
          stroke='currentColor'
          strokeWidth='3'
          strokeLinecap='round'
          strokeLinejoin='round'
        >
          <circle cx='28' cy='28' r='26' />
          <path className={styles.tick} d='M17 29l8 8 15-17' />
        </svg>
        <StepHeading documentTitle={logged.title}>{logged.title}</StepHeading>
        <p className={cx(shared.muted, styles.text)}>
          {`${lift.name}, ${logged.weight} kg for ${formatReps(logged.reps)}`}
        </p>
        <button
          type='button'
          className={cx(shared.button, shared.outlineButton, styles.undo)}
          disabled={isBusy}
          onClick={undo}
        >
          Undo
        </button>
        <div role='status'>
          {hasUndoFailed && (
            <p className={styles.undoFailed}>
              Could not undo. Check your connection, then try again.
            </p>
          )}
        </div>
      </main>
    </StepLayout>
  );
}
