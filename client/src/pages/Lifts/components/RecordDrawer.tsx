import { useState } from "react";
import { LiftRecord } from "../../../types/lifts";
import { useLiftStore } from "../../../store/liftStore";
import { findRepsError, findWeightError } from "../liftMaths";
import { cx } from "../cx";
import shared from "../shared.module.css";
import dayjs from "dayjs";
import EditDrawer, { DrawerDeleteButton, SaveFailedMessage } from "./EditDrawer";
import NumberField from "./NumberField";

interface RecordDrawerProps {
  record: LiftRecord | null;
  open: boolean;
  onClose: () => void;
  onExited: () => void;
}

export default function RecordDrawer({
  record,
  open,
  onClose,
  onExited,
}: RecordDrawerProps) {
  const title = record
    ? `Edit ${record.liftName.toLowerCase()}, ${dayjs(record.date).format("D MMM YYYY")}`
    : "";

  return (
    <EditDrawer open={open} title={title} onClose={onClose} onExited={onExited}>
      {record && <RecordForm key={record.id} record={record} onDone={onClose} />}
    </EditDrawer>
  );
}

function RecordForm({
  record,
  onDone,
}: {
  record: LiftRecord;
  onDone: () => void;
}) {
  const { updateRecord, deleteRecord } = useLiftStore();
  const [weight, setWeight] = useState(String(record.weight));
  const [reps, setReps] = useState(record.reps ? String(record.reps) : "");
  const [weightError, setWeightError] = useState<string | null>(null);
  const [repsError, setRepsError] = useState<string | null>(null);
  const [hasRequestFailed, setHasRequestFailed] = useState(false);
  const [isBusy, setIsBusy] = useState(false);

  const finish = async (request: () => Promise<boolean>) => {
    setIsBusy(true);
    setHasRequestFailed(false);
    const isDone = await request();
    setIsBusy(false);
    if (isDone) onDone();
    else setHasRequestFailed(true);
  };

  const save = () => {
    const nextWeightError = findWeightError(weight);
    const nextRepsError = findRepsError(reps);
    setWeightError(nextWeightError);
    setRepsError(nextRepsError);
    if (nextWeightError || nextRepsError) return;
    finish(() =>
      updateRecord(record, { weight: parseFloat(weight), reps: Number(reps) })
    );
  };

  return (
    <>
      <NumberField
        id='record-weight'
        label='Weight in kg'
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
      <NumberField
        id='record-reps'
        label='Reps'
        value={reps}
        error={repsError}
        inputStep={1}
        buttonStep={1}
        inputMode='numeric'
        lessLabel='1 rep fewer'
        moreLabel='1 rep more'
        onChange={(value) => {
          setReps(value);
          setRepsError(null);
        }}
      />
      {hasRequestFailed && (
        <SaveFailedMessage message='That did not work. Your changes are still here. Check your connection, then try again.' />
      )}
      <button type='button' className={cx(shared.button, shared.saveButton)} disabled={isBusy} onClick={save}>
        Save changes
      </button>
      <DrawerDeleteButton
        type='button'
        disabled={isBusy}
        onClick={() => finish(() => deleteRecord(record))}
      >
        {`Delete this ${record.liftName.toLowerCase()}`}
      </DrawerDeleteButton>
    </>
  );
}
