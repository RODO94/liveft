import { useState } from "react";
import dayjs from "dayjs";
import { UserLiftTarget } from "../../../types/lifts";
import { useLiftStore } from "../../../store/liftStore";
import { findWeightError } from "../../../lifts/liftMaths";
import { cx } from "../../../ui/cx";
import shared from "../../../ui/shared.module.css";
import EditDrawer, { SaveFailedMessage } from "./EditDrawer";
import NumberField from "../../../ui/NumberField/NumberField";
import fieldStyles from "../../../ui/NumberField/NumberField.module.css";
import styles from "./TargetDrawer.module.css";

interface TargetDrawerProps {
  liftId: string;
  liftName: string;
  target: UserLiftTarget | null;
  open: boolean;
  onClose: () => void;
}

export default function TargetDrawer({
  liftId,
  liftName,
  target,
  open,
  onClose,
}: TargetDrawerProps) {
  return (
    <EditDrawer
      open={open}
      title={`${target ? "Change" : "Set"} ${liftName.toLowerCase()} target`}
      onClose={onClose}
    >
      <TargetForm liftId={liftId} target={target} onDone={onClose} />
    </EditDrawer>
  );
}

function TargetForm({
  liftId,
  target,
  onDone,
}: {
  liftId: string;
  target: UserLiftTarget | null;
  onDone: () => void;
}) {
  const saveTarget = useLiftStore((state) => state.saveTarget);
  const [weight, setWeight] = useState(target ? String(target.weight) : "");
  const [date, setDate] = useState(
    target?.date ? dayjs(target.date).format("YYYY-MM-DD") : ""
  );
  const [weightError, setWeightError] = useState<string | null>(null);
  const [dateError, setDateError] = useState<string | null>(null);
  const [hasRequestFailed, setHasRequestFailed] = useState(false);
  const [isBusy, setIsBusy] = useState(false);

  const save = async () => {
    const nextWeightError = findWeightError(weight);
    const nextDateError = date ? null : "Choose the date you want to reach it by";
    setWeightError(nextWeightError);
    setDateError(nextDateError);
    // ERR-07: move focus to the first field with an error.
    if (nextWeightError) return document.getElementById("target-weight")?.focus();
    if (nextDateError) return document.getElementById("target-date")?.focus();

    setIsBusy(true);
    setHasRequestFailed(false);
    const isSaved = await saveTarget(liftId, {
      weight: parseFloat(weight),
      date,
    });
    setIsBusy(false);
    if (isSaved) onDone();
    else setHasRequestFailed(true);
  };

  return (
    <>
      <NumberField
        id='target-weight'
        label='Target weight in kg'
        value={weight}
        error={weightError}
        inputStep={0.25}
        buttonStep={2.5}
        inputMode='decimal'
        lessLabel='2.5 kg less'
        moreLabel='2.5 kg more'
        onChange={(value) => {
          setWeight(value);
          setWeightError(null);
        }}
      />
      <div>
        <label htmlFor='target-date' className={fieldStyles.label}>
          Target date
        </label>
        {dateError && (
          <p id='target-date-error' className={fieldStyles.error}>
            {dateError}
          </p>
        )}
        <input
          id='target-date'
          type='date'
          className={cx(fieldStyles.input, styles.date)}
          value={date}
          aria-invalid={Boolean(dateError)}
          aria-describedby={dateError ? "target-date-error" : undefined}
          onChange={(event) => {
            setDate(event.target.value);
            setDateError(null);
          }}
        />
      </div>
      {hasRequestFailed && (
        <SaveFailedMessage message='The target was not saved. Your changes are still here. Check your connection, then try again.' />
      )}
      <button type='button' className={cx(shared.button, shared.saveButton)} disabled={isBusy} onClick={save}>
        Save target
      </button>
    </>
  );
}
