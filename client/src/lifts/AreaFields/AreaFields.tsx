import { useId } from "react";
import { formatAreaName, LIFT_AREAS, LiftArea } from "../liftAreas";
import styles from "./AreaFields.module.css";

interface AreaFieldsProps {
  area: LiftArea | null;
  isCompound: boolean;
  error?: string | null;
  onAreaChange: (area: LiftArea) => void;
  onCompoundChange: (isCompound: boolean) => void;
}

// The main area and compound for a new lift (LIV-F1, LIV-F2). Used when
// logging a new lift and when adding several, so both read the same (CORE-09).
export default function AreaFields({
  area,
  isCompound,
  error,
  onAreaChange,
  onCompoundChange,
}: AreaFieldsProps) {
  const name = useId();
  const errorId = useId();
  return (
    <>
      {/* INP-10: radios in a fieldset with a legend. */}
      <fieldset
        className={styles.fieldset}
        aria-describedby={error ? errorId : undefined}
        aria-invalid={Boolean(error)}
      >
        <legend className={styles.legend}>Main area</legend>
        {error && (
          <p id={errorId} className={styles.error}>
            {error}
          </p>
        )}
        <div className={styles.options}>
          {LIFT_AREAS.map((option) => (
            <label key={option} className={styles.option}>
              <input
                type='radio'
                name={name}
                value={option}
                checked={area === option}
                onChange={() => onAreaChange(option)}
              />
              {formatAreaName(option)}
            </label>
          ))}
        </div>
      </fieldset>
      <label className={styles.compound}>
        <input
          type='checkbox'
          checked={isCompound}
          onChange={(event) => onCompoundChange(event.target.checked)}
        />
        <span>
          Compound
          <span className={styles.help}>Works several joints at once, like a squat</span>
        </span>
      </label>
    </>
  );
}
