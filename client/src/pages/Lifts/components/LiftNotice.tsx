import { useLiftStore } from "../../../store/liftStore";
import { describeCelebration } from "../../../lifts/liftMaths";
import { cx } from "../../../ui/cx";
import CelebrationRing from "../../../ui/CelebrationRing/CelebrationRing";
import styles from "./LiftNotice.module.css";

// The status container is always rendered, and only its contents change,
// so screen readers announce each message (CORE-03). It sits in the page's
// footer, outside the scrolling content, so it never covers anything.
export default function LiftNotice() {
  const {
    deletedRecord,
    hasRestoreFailed,
    notice,
    celebration,
    restoreDeletedRecord,
    loggedRecord,
    hasUndoLogFailed,
    undoLastLogged,
    dismissNotice,
  } = useLiftStore();

  const recordName = deletedRecord
    ? `${deletedRecord.weight} kg ${deletedRecord.liftName.toLowerCase()}`
    : "";
  const message = deletedRecord
    ? hasRestoreFailed
      ? `Could not restore the ${recordName}. Check your connection, then try again.`
      : `${recordName} deleted`
    : loggedRecord && hasUndoLogFailed
      ? `Could not undo the ${loggedRecord.weight} kg set. Check your connection, then try again.`
      : notice;

  return (
    <div
      role='status'
      className={styles.status}
      data-has-message={Boolean(message)}
    >
      {message && (
        <div className={styles.bar}>
          {!deletedRecord && <CelebrationRing kind={celebration?.kind} />}
          <span>
            {message}
            {!deletedRecord && celebration && (
              <span className={styles.words}>{describeCelebration(celebration)}</span>
            )}
          </span>
          {deletedRecord ? (
            <button
              type='button'
              className={cx(styles.action, styles.undo)}
              onClick={restoreDeletedRecord}>
              {hasRestoreFailed ? "Try again" : "Undo"}
            </button>
          ) : (
            // LIV-L5: a set logged here can be taken back, and the message
            // can still be closed.
            <span className={styles.actions}>
              {loggedRecord && (
                <button
                  type='button'
                  className={cx(styles.action, styles.undo)}
                  onClick={undoLastLogged}>
                  {hasUndoLogFailed ? "Try again" : "Undo"}
                </button>
              )}
              <button
                type='button'
                className={cx(styles.action, styles.close)}
                onClick={dismissNotice}>
                Close
              </button>
            </span>
          )}
        </div>
      )}
    </div>
  );
}
