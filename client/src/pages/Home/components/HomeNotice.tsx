import { useEffect, useState } from "react";
import { useLiftStore } from "../../../store/liftStore";
import styles from "./HomeNotice.module.css";

// A message from something that happened elsewhere, such as "Squat deleted".
// The status container is always rendered so screen readers announce each
// message (CORE-03). It goes when the page does.
export default function HomeNotice() {
  const homeNotice = useLiftStore((state) => state.homeNotice);
  const dismissHomeNotice = useLiftStore((state) => state.dismissHomeNotice);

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
          <button type='button' className={styles.close} onClick={dismissHomeNotice}>
            Close
          </button>
        </div>
      )}
    </div>
  );
}
