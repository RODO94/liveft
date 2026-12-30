import { ReactNode } from "react";
import { formatReps } from "../../../lifts/liftMaths";
import { cx } from "../../../ui/cx";
import shared from "../../../ui/shared.module.css";
import StepLayout, { StepHeading } from "../../Log/components/StepLayout";
import { RestTimer } from "../useRestTimer";
import { formatClock } from "../workoutMaths";
import WorkoutHeader from "./WorkoutHeader";
import styles from "./RestScreen.module.css";

interface RestScreenProps {
  liftName: string;
  timer: RestTimer;
  nextSet: number;
  totalSets: number;
  nextWeight: string;
  nextReps: string;
  notice: ReactNode;
  onStartNow: () => void;
  onEnd: () => void;
}

const EXTRA_REST = 30;

// The countdown between sets. It can be paused (MOT-03) and skipped, so nobody
// waits on it (MOT-02).
export default function RestScreen({
  liftName,
  timer,
  nextSet,
  totalSets,
  nextWeight,
  nextReps,
  notice,
  onStartNow,
  onEnd,
}: RestScreenProps) {
  return (
    <StepLayout
      header={
        <>
          <WorkoutHeader liftName={liftName} onEnd={onEnd} />
          <StepHeading documentTitle='Rest'>Rest</StepHeading>
        </>
      }
      footer={
        <>
          {notice}
          <button type='button' className={cx(shared.button, shared.primaryButton)} onClick={onStartNow}>
            {`Start set ${nextSet} now`}
          </button>
        </>
      }
    >
      <main className={styles.main}>
        <div className={styles.clock}>
          <svg aria-hidden='true' className={styles.ring} viewBox='0 0 240 240'>
            <circle className={styles.track} cx='120' cy='120' r='108' />
            <circle
              className={styles.left}
              cx='120'
              cy='120'
              r='108'
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1 - timer.fractionLeft}
              transform='rotate(-90 120 120)'
            />
          </svg>
          <div className={styles.time}>
            {/* Not a live region: a reading every second would drown everything else. */}
            <p className={styles.seconds}>{formatClock(timer.secondsLeft)}</p>
            <p className={shared.muted}>{timer.isPaused ? "Paused" : "left"}</p>
          </div>
        </div>
        <p className={styles.next}>
          {`Next: set ${nextSet} of ${totalSets}, ${formatReps(Number(nextReps))} at ${nextWeight} kg`}
        </p>
        <div className={styles.controls}>
          <button
            type='button'
            className={cx(shared.button, shared.outlineButton)}
            onClick={timer.isPaused ? timer.resumeRest : timer.pauseRest}
          >
            {timer.isPaused ? "Resume" : "Pause"}
          </button>
          <button
            type='button'
            className={cx(shared.button, shared.outlineButton)}
            onClick={() => timer.addRest(EXTRA_REST)}
          >
            {`Add ${EXTRA_REST} s`}
          </button>
        </div>
      </main>
    </StepLayout>
  );
}
