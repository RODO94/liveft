import { cx } from "../../../ui/cx";
import shared from "../../../ui/shared.module.css";
import styles from "./NoLiftRecords.module.css";
import { pluraliseLiftName } from "../utils";

// Empty, first use (STA-01): says what will appear, the action sits in the footer.
export default function NoLiftRecords({ liftName }: { liftName: string }) {
  return (
    <section className={styles.section}>
      <h2 className={shared.heading}>{`No ${pluraliseLiftName(liftName)} yet`}</h2>
      <p className={cx(shared.muted, styles.text)}>
        {`Log your first ${liftName.toLowerCase()} to see your heaviest lift and your progress here.`}
      </p>
    </section>
  );
}
