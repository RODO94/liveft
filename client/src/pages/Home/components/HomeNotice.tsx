import { useEffect } from "react";
import { useLiftStore } from "../../../store/liftStore";
import styles from "./HomeNotice.module.css";

// A message from something that happened elsewhere, such as "Squat deleted".
// The status container is always rendered so screen readers announce each
// message (CORE-03). It goes when the page does.
export default function HomeNotice() {
  const homeNotice = useLiftStore((state) => state.homeNotice);
  const dismissHomeNotice = useLiftStore((state) => state.dismissHomeNotice);

  useEffect(() => dismissHomeNotice, [dismissHomeNotice]);

  return (
    <div
      role='status'
      className={styles.status}
      data-has-message={Boolean(homeNotice)}
    >
      {homeNotice && (
        <div className={styles.bar}>
          <span>{homeNotice}</span>
          <button type='button' className={styles.close} onClick={dismissHomeNotice}>
            Close
          </button>
        </div>
      )}
    </div>
  );
}
