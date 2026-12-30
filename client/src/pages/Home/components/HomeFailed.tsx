import { useState } from "react";
import { cx } from "../../../ui/cx";
import shared from "../../../ui/shared.module.css";
import { useLiftStore } from "../../../store/liftStore";
import HomeTitle from "./HomeTitle";
import styles from "./HomePage.module.css";

// Failed (STA-01, MSG-01): what failed, what is safe, and a way to retry.
export default function HomeFailed() {
  const loadHomePage = useLiftStore((state) => state.loadHomePage);
  const [isRetrying, setIsRetrying] = useState(false);

  const retry = async () => {
    setIsRetrying(true);
    await loadHomePage();
    setIsRetrying(false);
  };

  return (
    <section>
      <HomeTitle />
      <div role='alert' className={styles.state}>
        <h2 className={shared.heading}>We could not load your lifts</h2>
        <p className={cx(shared.muted, styles.stateText)}>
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
      </div>
    </section>
  );
}
