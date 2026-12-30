import shared from "../../../ui/shared.module.css";
import { cx } from "../../../ui/cx";
import { TargetSummary } from "../summariseLifts";
import styles from "./TargetList.module.css";

interface TargetListProps {
  targets: TargetSummary[];
  hasTargetsLoadFailed: boolean;
}

export default function TargetList({
  targets,
  hasTargetsLoadFailed,
}: TargetListProps) {
  // Partial state (STA-01): show what loaded and label the gap.
  const gapMessage = hasTargetsLoadFailed && (
    <p role='alert' className={cx(shared.muted, styles.gap)}>
      We could not load some of your targets. Reload the page to try again.
    </p>
  );

  if (targets.length === 0 && !hasTargetsLoadFailed) return null;

  return (
    <section aria-labelledby='targets'>
      <h2 id='targets' className={shared.heading}>
        Your targets
      </h2>
      <ul className={styles.list}>
        {targets.map((target) => (
          <li key={target.liftId}>
            <div className={styles.row}>
              <span className={styles.name}>{target.liftName}</span>
              <span className={styles.progress}>{target.progress}</span>
            </div>
            <div className={styles.track} aria-hidden='true'>
              <div
                className={styles.fill}
                style={{ width: `${target.fraction * 100}%` }}
              />
            </div>
            <p className={cx(shared.muted, styles.status)}>{target.status}</p>
          </li>
        ))}
      </ul>
      {gapMessage}
    </section>
  );
}
