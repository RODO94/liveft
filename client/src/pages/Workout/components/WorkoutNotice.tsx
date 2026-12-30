import { cx } from "../../../ui/cx";
import { WorkoutNoticeMessage } from "../workoutTypes";
import styles from "./WorkoutNotice.module.css";

interface WorkoutNoticeProps {
  notice: WorkoutNoticeMessage | null;
  isBusy: boolean;
  onUndo: () => void;
  onClose: () => void;
}

// "Set 2 logged" with Undo (LIV-L5). The status container is always rendered
// and only its contents change, so each message is announced (LIV-03).
export default function WorkoutNotice({ notice, isBusy, onUndo, onClose }: WorkoutNoticeProps) {
  return (
    <div role='status' className={styles.status}>
      {notice && (
        <div className={styles.bar}>
          <span>{notice.text}</span>
          {notice.canUndo ? (
            <button
              type='button'
              className={cx(styles.action, styles.undo)}
              disabled={isBusy}
              onClick={onUndo}
            >
              Undo
            </button>
          ) : (
            <button type='button' className={cx(styles.action, styles.close)} onClick={onClose}>
              Close
            </button>
          )}
        </div>
      )}
    </div>
  );
}
