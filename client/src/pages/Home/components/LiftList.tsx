import { Link } from "@tanstack/react-router";
import { formatReps } from "../../../lifts/liftMaths";
import { LiftSummary } from "../summariseLifts";
import HomeTitle from "./HomeTitle";
import styles from "./LiftList.module.css";

// The heaviest set of each lift. The change is said in words, not drawn (LIV-V3).
export default function LiftList({ summaries }: { summaries: LiftSummary[] }) {
  return (
    <section>
      <HomeTitle subtitle='Your heaviest set of each, most recent first' />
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
                <span className={styles.detail}>{summary.change}</span>
              </span>
              <span className={styles.weight}>
                <span className={styles.weightValue}>
                  {`${summary.heaviestWeight} kg`}
                </span>
                <span className={styles.detail}>
                  {summary.heaviestReps ? formatReps(summary.heaviestReps) : "No reps"}
                </span>
              </span>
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
    </section>
  );
}
