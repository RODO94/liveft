import { useEffect, useRef, useState } from "react";
import { formatReps } from "../../../lifts/liftMaths";
import { cx } from "../../../ui/cx";
import shared from "../../../ui/shared.module.css";
import StepLayout, { StepHeading } from "../../Log/components/StepLayout";
import styles from "./RestOverScreen.module.css";

const HAND_OVER_SECONDS = 3;

interface RestOverScreenProps {
  nextSet: number;
  totalSets: number;
  nextWeight: string;
  nextReps: string;
  onStart: () => void;
}

// White, so it can be seen across the gym (LIV-K4). It fades in once and
// never flashes (MOT-04). After a few seconds the set opens by itself, and the
// button opens it at once (MOT-02).
export default function RestOverScreen({
  nextSet,
  totalSets,
  nextWeight,
  nextReps,
  onStart,
}: RestOverScreenProps) {
  const [secondsLeft, setSecondsLeft] = useState(HAND_OVER_SECONDS);
  const onStartRef = useRef(onStart);
  useEffect(() => {
    onStartRef.current = onStart;
  });

  useEffect(() => {
    if (secondsLeft <= 0) {
      onStartRef.current();
      return;
    }
    const timeout = window.setTimeout(() => setSecondsLeft((left) => left - 1), 1000);
    return () => window.clearTimeout(timeout);
  }, [secondsLeft]);

  return (
    <div className={styles.screen} data-theme='rest-over'>
      <StepLayout
        hasFooterBar={false}
        footer={
          <button type='button' className={cx(shared.button, styles.start)} onClick={onStart}>
            {`Start set ${nextSet} now`}
          </button>
        }
      >
        <main className={styles.main}>
          <svg className={styles.icon} aria-hidden='true' width='56' height='56' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
            <circle cx='12' cy='13' r='8' />
            <path d='M12 9v4l2.5 2.5M9.5 2.5h5' />
          </svg>
          <div className={styles.title}>
            <StepHeading documentTitle='Rest over'>Rest over</StepHeading>
          </div>
          <p className={styles.next}>
            {`Set ${nextSet} of ${totalSets}: ${formatReps(Number(nextReps))} at ${nextWeight} kg`}
          </p>
          <p className={styles.countdown}>{`Set ${nextSet} starts in ${Math.max(0, secondsLeft)} s`}</p>
          <div className={styles.track} aria-hidden='true'>
            <div className={styles.fill} />
          </div>
        </main>
      </StepLayout>
    </div>
  );
}
