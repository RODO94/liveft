import { useLiftStore } from "../../../store/liftStore";
import { cx } from "../../../ui/cx";
import styles from "./LiftNotice.module.css";

// The status container is always rendered, and only its contents change,
// so screen readers announce each message (CORE-03). It sits in the page's
// footer, outside the scrolling content, so it never covers anything.
export default function LiftNotice() {
  const {
    deletedRecord,
    hasRestoreFailed,
    notice,
    restoreDeletedRecord,
    dismissNotice,
  } = useLiftStore();

  const recordName = deletedRecord
    ? `${deletedRecord.weight} kg ${deletedRecord.liftName.toLowerCase()}`
    : "";
  const message = deletedRecord
    ? hasRestoreFailed
      ? `Could not restore the ${recordName}. Check your connection, then try again.`
      : `${recordName} deleted`
    : notice;

  return (
    <div
      role='status'
      className={styles.status}
      data-has-message={Boolean(message)}
    >
      {message && (
        <div className={styles.bar}>
          <span>{message}</span>
          {deletedRecord ? (
            <button
              type='button'
              className={cx(styles.action, styles.undo)}
              onClick={restoreDeletedRecord}>
              {hasRestoreFailed ? "Try again" : "Undo"}
            </button>
          ) : (
            <button
              type='button'
              className={cx(styles.action, styles.close)}
              onClick={dismissNotice}>
              Close
            </button>
          )}
        </div>
      )}
    </div>
  );
}
