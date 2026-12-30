import { useState } from "react";
import { useLiftStore } from "../../../store/liftStore";
import { cx } from "../../../ui/cx";
import shared from "../../../ui/shared.module.css";
import styles from "./LoadFailed.module.css";
import { pluraliseLiftName } from "../utils";

// Failed state (STA-01): says what failed, what is safe, and offers a retry.
export default function LoadFailed({
  liftId,
  liftName,
}: {
  liftId: string;
  liftName: string;
}) {
  const loadLiftPage = useLiftStore((state) => state.loadLiftPage);
  const [isRetrying, setIsRetrying] = useState(false);

  const retry = async () => {
    setIsRetrying(true);
    await loadLiftPage(liftId);
    setIsRetrying(false);
  };

  const things = liftName ? pluraliseLiftName(liftName) : "lifts";

  return (
    <section role='alert' className={styles.section}>
      <h2 className={shared.heading}>{`We could not load your ${things}`}</h2>
      <p className={cx(shared.muted, styles.text)}>
        Nothing has been deleted. Check your connection, then try again.
      </p>
      <button
        type='button'
        className={cx(shared.button, shared.primaryButton, styles.retry)}
        onClick={retry}
        disabled={isRetrying}
      >
        {isRetrying ? "Trying again…" : "Try again"}
      </button>
    </section>
  );
}
