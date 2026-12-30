import { cx } from "../../../ui/cx";
import shared from "../../../ui/shared.module.css";
import HomeTitle from "./HomeTitle";
import styles from "./HomePage.module.css";

// Empty, first use (STA-01): what will appear here. The action is the footer button.
export default function HomeEmpty() {
  return (
    <section>
      <HomeTitle />
      <div className={styles.state}>
        <h2 className={shared.heading}>No lifts yet</h2>
        <p className={cx(shared.muted, styles.stateText)}>
          Log your first lift to see your heaviest sets and targets here.
        </p>
      </div>
    </section>
  );
}
