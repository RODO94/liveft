import dayjs from "dayjs";
import { useState } from "react";
import { LiftRecord } from "../../../types/lifts";
import { useLiftStore } from "../../../store/liftStore";
import { cx } from "../../../ui/cx";
import { describeMaxHint } from "../../../lifts/liftMaths";
import SetFields from "../../../lifts/SetFields/SetFields";
import { useSetDraft } from "../../../lifts/SetFields/useSetDraft";
import shared from "../../../ui/shared.module.css";
import styles from "./SetDrawer.module.css";
import EditDrawer, { DrawerDeleteButton, SaveFailedMessage } from "./EditDrawer";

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
  const draft = useSetDraft(
    isLog ? session.initialWeight : String(session.record.weight),
    isLog
      ? session.initialReps
      : session.record.reps
        ? String(session.record.reps)
        : ""
  );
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
    const set = draft.validate();
    if (!set) return;
    if (session.mode === "log") {
      finish(async () => {
        const recordId = await logRecord(session.liftId, set);
        if (recordId) onLogged?.(set.reps);
        return recordId !== null;
      });
    } else {
      finish(() => updateRecord(session.record, set));
    }
  };

  const liftName =
    session.mode === "log" ? session.liftName : session.record.liftName;
  // LIV-M5, before logging: say when this set would be a new max.
  const hint =
    session.mode === "log"
      ? describeMaxHint(session.existingRecords, liftName, draft.weight, draft.reps)
      : null;

  return (
    <>
      <SetFields draft={draft} variant='drawer' />
      <p className={styles.hint} aria-live='polite'>
        {hint?.text}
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
