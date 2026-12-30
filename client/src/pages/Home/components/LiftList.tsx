import { Link } from "@tanstack/react-router";
import { formatAreaName } from "../../../lifts/liftAreas";
import { formatReps } from "../../../lifts/liftMaths";
import { cx } from "../../../ui/cx";
import shared from "../../../ui/shared.module.css";
import { LiftSummary } from "../summariseLifts";
import styles from "./LiftList.module.css";

interface LiftListProps {
  summaries: LiftSummary[];
  hasTargetsLoadFailed: boolean;
}

// One row per lift: name, area, date, heaviest set and the target in words.
// Targets live in the rows, not a section of their own (LIV-F9, LIV-V3).
export default function LiftList({ summaries, hasTargetsLoadFailed }: LiftListProps) {
  return (
    <>
      {/* Partial state (STA-01): show what loaded and label the gap. */}
      {hasTargetsLoadFailed && (
        <p role='alert' className={shared.muted}>
          We could not load your targets. Reload the page to try again.
        </p>
      )}
      <ul className={styles.list}>
        {summaries.map((summary) => (
          <li key={summary.liftId} className={styles.item}>
            <Link
              to='/lift/$liftId'
              params={{ liftId: summary.liftId }}
              className={styles.link}
            >
              <span className={styles.name}>
                <span className={styles.liftName}>{summary.liftName}</span>
                <span className={styles.detail}>
                  {`${formatAreaName(summary.area)} · ${summary.dateText}`}
                </span>
                {summary.targetText && (
                  <span className={cx(styles.detail, styles.target)}>{summary.targetText}</span>
                )}
              </span>
              {summary.heaviestWeight !== undefined && (
                <span className={styles.weight}>
                  <span className={styles.weightValue}>{`${summary.heaviestWeight} kg`}</span>
                  <span className={styles.detail}>
                    {summary.heaviestReps ? formatReps(summary.heaviestReps) : "No reps"}
                  </span>
                </span>
              )}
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
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
