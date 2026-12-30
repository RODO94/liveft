import dayjs from "dayjs";
import { hasTargetDatePassed } from "../../../lifts/liftMaths";
import { UserLiftTarget } from "../../../types/lifts";
import { cx } from "../../../ui/cx";
import shared from "../../../ui/shared.module.css";
import styles from "./TargetSection.module.css";

interface TargetSectionProps {
  liftName: string;
  target: UserLiftTarget | null;
  hasTargetLoadFailed: boolean;
  heaviestWeight: number;
  onChange: () => void;
}

export default function TargetSection({
  liftName,
  target,
  hasTargetLoadFailed,
  heaviestWeight,
  onChange,
}: TargetSectionProps) {
  const name = liftName.toLowerCase();

  // Partial state (STA-06): never show 0 when the target is unknown.
  if (hasTargetLoadFailed) {
    return (
      <section aria-labelledby='target'>
        <h2 id='target' className={shared.heading}>
          Target
        </h2>
        <p role='alert' className={cx(shared.muted, styles.text)}>
          We could not load your target. Reload the page to try again.
        </p>
      </section>
    );
  }

  return (
    <section aria-labelledby='target'>
      <h2 id='target' className={shared.heading}>
        {target ? `Target: ${target.weight} kg` : "No target yet"}
      </h2>
      {target ? (
        <>
          <div className={styles.track} aria-hidden='true'>
            <div
              className={styles.fill}
              style={{
                width: `${Math.min(1, heaviestWeight / target.weight) * 100}%`,
              }}
            />
          </div>
          <p className={styles.summary}>
            {`${
              heaviestWeight >= target.weight
                ? "You have reached your target."
                : `${target.weight - heaviestWeight} kg to go.`
            } Your heaviest ${name} is ${heaviestWeight} kg.`}
          </p>
          <p className={cx(shared.muted, styles.date)}>
            {heaviestWeight < target.weight && hasTargetDatePassed(target)
              ? `The date, ${dayjs(target.date).format("D MMM YYYY")}, has passed. Change it to keep working towards this weight.`
              : `Reach it by ${dayjs(target.date).format("D MMM YYYY")}`}
          </p>
        </>
      ) : (
        <p className={cx(shared.muted, styles.text)}>
          {`Set a weight and a date to work towards. Your heaviest ${name} is ${heaviestWeight} kg.`}
        </p>
      )}
      <button
        type='button'
        className={cx(shared.button, shared.outlineButton, styles.change)}
        onClick={onChange}
      >
        {target ? "Change target" : "Set a target"}
      </button>
    </section>
  );
}
