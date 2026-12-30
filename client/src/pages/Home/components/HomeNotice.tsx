import { useEffect, useState } from "react";
import { useLiftStore } from "../../../store/liftStore";
import styles from "./HomeNotice.module.css";

// A message from something that happened elsewhere, such as "Squat deleted"
// or "2 lifts added" with Undo (LIV-F10). The status container is always
// rendered so screen readers announce each message (CORE-03). It goes when
// the page does.
export default function HomeNotice() {
  const homeNotice = useLiftStore((state) => state.homeNotice);
  const hasUndo = useLiftStore((state) => state.addedLifts.length > 0);
  const dismissHomeNotice = useLiftStore((state) => state.dismissHomeNotice);
  const undoAddedLifts = useLiftStore((state) => state.undoAddedLifts);
  const [isUndoing, setIsUndoing] = useState(false);

  useEffect(() => dismissHomeNotice, [dismissHomeNotice]);

  // LIV-03: the store sets the message before this page mounts, so the
  // container renders empty first and the text arrives after mount.
  const [message, setMessage] = useState("");
  useEffect(() => setMessage(homeNotice), [homeNotice]);

  return (
    <div
      role='status'
      className={styles.status}
      data-has-message={Boolean(message)}
    >
      {message && (
        <div className={styles.bar}>
          <span>{message}</span>
          <span className={styles.actions}>
            {hasUndo && (
              <button
                type='button'
                className={styles.close}
                disabled={isUndoing}
                onClick={async () => {
                  setIsUndoing(true);
                  await undoAddedLifts();
                  setIsUndoing(false);
                }}
              >
                {isUndoing ? "Undoing…" : "Undo"}
              </button>
            )}
            <button type='button' className={styles.close} onClick={dismissHomeNotice}>
              Close
            </button>
          </span>
        </div>
      )}
    </div>
  );
}
