import { Link } from "@tanstack/react-router";
import { cx } from "../../../ui/cx";
import shared from "../../../ui/shared.module.css";
import HomeTitle from "./HomeTitle";
import styles from "./HomePage.module.css";

// Empty, first use (STA-01): what will appear here, then how to add it
// (MSG empty). Logging is the footer button; adding a list is here (LIV-L4).
export default function HomeEmpty() {
  return (
    <section>
      <HomeTitle />
      <div className={styles.state}>
        <h2 className={shared.heading}>No lifts yet</h2>
        <p className={cx(shared.muted, styles.stateText)}>
          Your lifts, heaviest sets and targets will be here. Add the lifts you do,
          or log your first one.
        </p>
        <Link to='/add-lifts' className={cx(shared.button, shared.outlineButton, styles.emptyAdd)}>
          Add lifts
        </Link>
      </div>
    </section>
  );
}
