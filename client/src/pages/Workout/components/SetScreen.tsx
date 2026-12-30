import { ReactNode } from "react";
import { describeMaxHint, formatReps } from "../../../lifts/liftMaths";
import SetFields from "../../../lifts/SetFields/SetFields";
import { useSetDraft } from "../../../lifts/SetFields/useSetDraft";
import { LiftRecord } from "../../../types/lifts";
import { cx } from "../../../ui/cx";
import shared from "../../../ui/shared.module.css";
import StepLayout, { StepHeading } from "../../Log/components/StepLayout";
import SetProgress from "./SetProgress";
import WorkoutHeader from "./WorkoutHeader";
import styles from "./SetScreen.module.css";

interface SetScreenProps {
  liftName: string;
  setNumber: number;
  totalSets: number;
  doneSets: number[];
  records: LiftRecord[];
  initialWeight: string;
  initialReps: string;
  isBusy: boolean;
  hasFailed: boolean;
  notice: ReactNode;
  onLog: (set: { weight: number; reps: number }) => void;
  onEnd: () => void;
}

// One set: what to lift, and a way to log what was actually done (LIV-M4).
// Remount it with a new key for each set so the fields start from the plan.
export default function SetScreen({
  liftName,
  setNumber,
  totalSets,
  doneSets,
  records,
  initialWeight,
  initialReps,
  isBusy,
  hasFailed,
  notice,
  onLog,
  onEnd,
}: SetScreenProps) {
  const draft = useSetDraft(initialWeight, initialReps);
  const hint = describeMaxHint(records, liftName, draft.weight, draft.reps);
  const shownReps = Number(draft.reps) > 0 ? Number(draft.reps) : Number(initialReps);
  const shownWeight = parseFloat(draft.weight) > 0 ? parseFloat(draft.weight) : parseFloat(initialWeight);

  const log = () => {
    const valid = draft.validate();
    if (valid) onLog(valid);
  };

  return (
    <StepLayout
      header={
        <>
          <WorkoutHeader liftName={liftName} onEnd={onEnd} />
          <StepHeading documentTitle={`Set ${setNumber} of ${totalSets}`}>
            {`Set ${setNumber} of ${totalSets}`}
          </StepHeading>
          <SetProgress totalSets={totalSets} currentSet={setNumber} doneSets={doneSets} />
        </>
      }
      footer={
        <>
          {notice}
          <button
            type='button'
            className={cx(shared.button, shared.primaryButton)}
            disabled={isBusy}
            onClick={log}
          >
            {isBusy ? "Logging…" : `Log set ${setNumber}`}
          </button>
        </>
      }
    >
      <main className={styles.main}>
        <p className={styles.reps}>{formatReps(shownReps)}</p>
        <p className={styles.weight}>{`at ${shownWeight} kg`}</p>
        {/* LIV-M5: say a set is a new max before it is logged. */}
        <p role='status' className={styles.hint} data-new-max={hint.isNewMax}>
          {hint.text}
        </p>
        <h2 className={cx(shared.heading, styles.different)}>Did something different?</h2>
        <p className={shared.muted}>Change it before you log the set.</p>
        <div className={styles.fields}>
          <SetFields draft={draft} variant='page' />
        </div>
        {hasFailed && (
          <p role='alert' className={styles.failed}>
            Set not logged. Your numbers are still here. Check your connection, then try again.
          </p>
        )}
      </main>
    </StepLayout>
  );
}
