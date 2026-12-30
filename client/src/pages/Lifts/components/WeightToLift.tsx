import { cx } from "../../../ui/cx";
import { formatReps } from "../../../lifts/liftMaths";
import shared from "../../../ui/shared.module.css";
import styles from "./WeightToLift.module.css";

const PERCENT_STEP = 5; // LIV-W4

const stepClass = cx(shared.button, shared.outlineButton, styles.step);

interface WeightToLiftProps {
  reps: number;
  maxWeight: number;
  percent: number;
  weight: number; // the rounded result, worked out by the page (LIV-W2)
  onPercentChange: (percent: number) => void;
  // Replaces "80% of your 5-rep max, 120 kg", for example when the max is an
  // estimate (LIV-K2).
  explanation?: string;
}

// What to lift today: a percentage of the max for the chosen reps (LIV-M3),
// rounded to 0.25 kg (LIV-W2).
export default function WeightToLift({
  reps,
  maxWeight,
  percent,
  weight,
  onPercentChange,
  explanation,
}: WeightToLiftProps) {
  const moveBy = (amount: number) =>
    onPercentChange(Math.min(100, Math.max(0, percent + amount)));

  return (
    <section aria-labelledby='weight-to-lift'>
      <h2 id='weight-to-lift' className={shared.heading}>
        {`Weight to lift for ${formatReps(reps)}`}
      </h2>
      <output htmlFor='percent' className={styles.result}>
        {`${weight} kg`}
      </output>
      <label
        htmlFor='percent'
        className={cx(shared.muted, styles.explanation)}
      >
        {explanation ?? `${percent}% of your ${reps}-rep max, ${maxWeight} kg`}
      </label>
      <div className={styles.controls}>
        <button className={stepClass} type='button' aria-label={`${PERCENT_STEP}% less`} onClick={() => moveBy(-PERCENT_STEP)}>
          −
        </button>
        <input
          className={styles.slider}
          id='percent'
          type='range'
          min={0}
          max={100}
          step={PERCENT_STEP}
          value={percent}
          onChange={(event) => onPercentChange(Number(event.target.value))}
        />
        <button className={stepClass} type='button' aria-label={`${PERCENT_STEP}% more`} onClick={() => moveBy(PERCENT_STEP)}>
          +
        </button>
      </div>
    </section>
  );
}
