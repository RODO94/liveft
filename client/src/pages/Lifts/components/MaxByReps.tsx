import { Celebration, formatReps, RepMax } from "../../../lifts/liftMaths";
import CelebrationRing from "../../../ui/CelebrationRing/CelebrationRing";
import shared from "../../../ui/shared.module.css";
import styles from "./MaxByReps.module.css";

interface MaxByRepsProps {
  repMaxes: RepMax[];
  selectedReps: number;
  onSelect: (reps: number) => void;
  celebration: Celebration | null; // LIV-A3: the ring goes on that rep count
}

// One max per number of reps (LIV-M1). Native radios, so arrow keys work.
export default function MaxByReps({
  repMaxes,
  selectedReps,
  onSelect,
  celebration,
}: MaxByRepsProps) {
  return (
    <fieldset className={styles.fieldset}>
      <legend className={`${shared.heading} ${styles.legend}`}>
        Your max by reps
      </legend>
      <div className={styles.options}>
        {repMaxes.map(({ reps, record }) => (
          <label
            key={reps}
            className={styles.option}
            data-selected={reps === selectedReps}
          >
            <input
              type='radio'
              name='reps-max'
              className={styles.radio}
              checked={reps === selectedReps}
              onChange={() => onSelect(reps)}
            />
            {celebration?.reps === reps && (
              <CelebrationRing kind={celebration.kind} />
            )}
            <span className={styles.reps}>{formatReps(reps)}</span>
            <strong className={styles.weight}>{`${record.weight} kg`}</strong>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
