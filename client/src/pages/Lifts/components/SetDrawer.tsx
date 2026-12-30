import dayjs from "dayjs";
import { useState } from "react";
import { LiftRecord } from "../../../types/lifts";
import { useLiftStore } from "../../../store/liftStore";
import { cx } from "../../../ui/cx";
import {
  findBeatenMaxes,
  findRepsError,
  findWeightError,
  formatBeatenReps,
} from "../../../lifts/liftMaths";
import shared from "../../../ui/shared.module.css";
import styles from "./SetDrawer.module.css";
import EditDrawer, { DrawerDeleteButton, SaveFailedMessage } from "./EditDrawer";
import NumberField from "./NumberField";

// The drawer either edits a set that exists or logs a new one for today.
export type SetDrawerSession =
  | { mode: "edit"; record: LiftRecord }
  | {
      mode: "log";
      liftId: string;
      liftName: string;
      existingRecords: LiftRecord[];
      initialWeight: string; // LIV-L2: filled in, empty when unknown
      initialReps: string;
    };

interface SetDrawerProps {
  session: SetDrawerSession | null;
  open: boolean;
  onClose: () => void;
  onExited: () => void;
  onLogged?: (reps: number) => void;
}

const getTitle = (session: SetDrawerSession | null): string => {
  if (!session) return "";
  if (session.mode === "log") return `Log ${session.liftName.toLowerCase()}, today`;
  return `Edit ${session.record.liftName.toLowerCase()}, ${dayjs(session.record.date).format("D MMM YYYY")}`;
};

export default function SetDrawer({
  session,
  open,
  onClose,
  onExited,
  onLogged,
}: SetDrawerProps) {
  return (
    <EditDrawer
      open={open}
      title={getTitle(session)}
      onClose={onClose}
      onExited={onExited}
    >
      {session && (
        <SetForm
          key={session.mode === "edit" ? session.record.id : "log"}
          session={session}
          onDone={onClose}
          onLogged={onLogged}
        />
      )}
    </EditDrawer>
  );
}

const focusField = (id: string) => document.getElementById(id)?.focus();

function SetForm({
  session,
  onDone,
  onLogged,
}: {
  session: SetDrawerSession;
  onDone: () => void;
  onLogged?: (reps: number) => void;
}) {
  const { logRecord, updateRecord, deleteRecord } = useLiftStore();
  const isLog = session.mode === "log";
  const [weight, setWeight] = useState(
    isLog ? session.initialWeight : String(session.record.weight)
  );
  const [reps, setReps] = useState(
    isLog
      ? session.initialReps
      : session.record.reps
        ? String(session.record.reps)
        : ""
  );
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
    // ERR-07: move focus to the first field with an error.
    if (nextWeightError) return focusField("set-weight");
    if (nextRepsError) return focusField("set-reps");

    const set = { weight: parseFloat(weight), reps: Number(reps) };
    if (session.mode === "log") {
      finish(async () => {
        const isLogged = await logRecord(session.liftId, set);
        if (isLogged) onLogged?.(set.reps);
        return isLogged;
      });
    } else {
      finish(() => updateRecord(session.record, set));
    }
  };

  // LIV-M5, before logging: say when this set would be a new max.
  const beaten =
    session.mode === "log" && !findWeightError(weight) && !findRepsError(reps)
      ? findBeatenMaxes(session.existingRecords, Number(reps), parseFloat(weight))
      : [];

  const liftName =
    session.mode === "log" ? session.liftName : session.record.liftName;

  return (
    <>
      <NumberField
        id='set-weight'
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
        id='set-reps'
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
      <p className={styles.hint} aria-live='polite'>
        {beaten.length > 0 &&
          `New max for ${formatBeatenReps(beaten)}`}
      </p>
      {hasRequestFailed && (
        <SaveFailedMessage message='That did not work. Your changes are still here. Check your connection, then try again.' />
      )}
      <button
        type='button'
        className={cx(shared.button, shared.saveButton)}
        disabled={isBusy}
        onClick={save}
      >
        {isLog ? `Log ${liftName.toLowerCase()}` : "Save changes"}
      </button>
      {session.mode === "edit" && (
        <DrawerDeleteButton
          type='button'
          disabled={isBusy}
          onClick={() => finish(() => deleteRecord(session.record))}
        >
          {`Delete this ${liftName.toLowerCase()}`}
        </DrawerDeleteButton>
      )}
    </>
  );
}
