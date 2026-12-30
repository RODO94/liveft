import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  describeMaxHint,
  findCelebration,
  formatReps,
} from "../../../lifts/liftMaths";
import SetFields from "../../../lifts/SetFields/SetFields";
import { useSetDraft } from "../../../lifts/SetFields/useSetDraft";
import { useLiftStore } from "../../../store/liftStore";
import { LiftRecord } from "../../../types/lifts";
import { cx } from "../../../ui/cx";
import shared from "../../../ui/shared.module.css";
import { slugify } from "../../../utils";
import { LogLift, LogResult } from "../logTypes";
import StepLayout, { BackButton, StepHeading } from "./StepLayout";
import styles from "./SetStep.module.css";

interface SetStepProps {
  lift: LogLift;
  records: LiftRecord[]; // this lift's records, newest first
  initialWeight: string;
  initialReps: string;
  cameFromNew: boolean;
  // Called as the weight and reps change, so they can be kept (NAV-13).
  onTyped: (weight: string, reps: string) => void;
  onBack: () => void;
  onLogged: (logged: LogResult) => void;
}

// Step 2 (LIV-L1, LIV-L2): weight and reps, filled in from the last set.
export default function SetStep({
  lift,
  records,
  initialWeight,
  initialReps,
  cameFromNew,
  onTyped,
  onBack,
  onLogged,
}: SetStepProps) {
  const { logRecord, logNewLift } = useLiftStore();
  const draft = useSetDraft(initialWeight, initialReps);
  const [hasFailed, setHasFailed] = useState(false);
  const [isBusy, setIsBusy] = useState(false);

  // The parent passes a new onTyped on every render, and each call saves to
  // the URL. Keeping the latest one in a ref means a change to the weight or
  // reps saves once, and a re-render alone saves nothing.
  const onTypedRef = useRef(onTyped);
  useLayoutEffect(() => {
    onTypedRef.current = onTyped;
  });
  useEffect(() => {
    onTypedRef.current(draft.weight, draft.reps);
  }, [draft.weight, draft.reps]);

  const last = records[0];
  const lastText = last
    ? `Last time: ${last.weight} kg${last.reps ? ` for ${formatReps(last.reps)}` : ""}`
    : "New lift. Log your first set to save it.";
  const hint = describeMaxHint(records, lift.name, draft.weight, draft.reps);
  const isReady = !draft.weightError && !draft.repsError;
  const set = isReady ? tryReadSet(draft.weight, draft.reps) : null;

  const save = async () => {
    const valid = draft.validate();
    if (!valid) return;
    setIsBusy(true);
    setHasFailed(false);

    const recordId = lift.isNew
      ? await logNewLift(
          {
            id: lift.id,
            name: lift.name,
            slug: slugify(lift.name),
            area: lift.area,
            isCompound: lift.isCompound,
          },
          valid
        )
      : await logRecord(lift.id, valid);

    setIsBusy(false);
    if (!recordId) {
      setHasFailed(true);
      return;
    }
    const title = !records.length
      ? `${lift.name} added`
      : hint.isNewMax
        ? `New ${valid.reps}-rep max`
        : "Set logged";
    onLogged({
      ...valid,
      recordId,
      isNewLift: lift.isNew,
      celebration: findCelebration(records, valid.weight, valid.reps),
      title,
    });
  };

  return (
    <StepLayout
      header={
        <>
          <BackButton
            label={cameFromNew ? "Change the name" : "Choose another lift"}
            onClick={onBack}
          />
          <StepHeading documentTitle={`Log ${lift.name.toLowerCase()}`}>
            {lift.name}
          </StepHeading>
          <p className={cx(shared.muted, styles.last)}>{lastText}</p>
        </>
      }
      footer={
        <button
          type='button'
          className={cx(shared.button, shared.primaryButton)}
          disabled={isBusy}
          onClick={save}
        >
          {set ? `Log ${set.weight} kg for ${formatReps(set.reps)}` : "Log set"}
        </button>
      }
    >
      <main className={styles.main}>
        <p
          className={styles.hint}
          role='status'
          data-new-max={hint.isNewMax}
        >
          {hint.isNewMax && (
            <svg
              className={styles.hintIcon}
              aria-hidden='true'
              width='24'
              height='24'
              viewBox='0 0 24 24'
              fill='none'
              stroke='currentColor'
              strokeWidth='2.5'
              strokeLinecap='round'
              strokeLinejoin='round'
            >
              <path d='M12 20V5M5 12l7-7 7 7' />
            </svg>
          )}
          {hint.text}
        </p>
        <SetFields draft={draft} variant='page' />
        {hasFailed && (
          <p role='alert' className={styles.failed}>
            That did not work. Your set is still here. Check your connection, then try again.
          </p>
        )}
      </main>
    </StepLayout>
  );
}

// The set typed so far, if it is already valid, for the button label.
const tryReadSet = (weightText: string, repsText: string) => {
  const weight = parseFloat(weightText);
  const reps = Number(repsText);
  const isValid =
    weight > 0 && (weight * 4) % 1 === 0 && Number.isInteger(reps) && reps > 0;
  return isValid ? { weight, reps } : null;
};
