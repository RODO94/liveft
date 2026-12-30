import { useState } from "react";
import { Lift } from "../../../types/lifts";
import { useLiftStore } from "../../../store/liftStore";
import { cx } from "../../../ui/cx";
import shared from "../../../ui/shared.module.css";
import { describeLiftDeletion } from "../utils";
import EditDrawer, { SaveFailedMessage } from "./EditDrawer";
import styles from "./DeleteLiftDrawer.module.css";

interface DeleteLiftDrawerProps {
  lift: Lift;
  setCount: number;
  hasTarget: boolean;
  open: boolean;
  onClose: () => void;
  // Called once the lift is gone, so the page can leave it.
  onDeleted: () => void;
}

// Confirms before deleting a whole lift. There is no Undo: this is the
// owner-approved exception to LIV-L5 (LIV-L7), so the dialog says what is lost
// and that it cannot be undone (MSG-04). Cancel comes first in the drawer, so
// it takes focus when the dialog opens (DLG-11).
export default function DeleteLiftDrawer({
  lift,
  setCount,
  hasTarget,
  open,
  onClose,
  onDeleted,
}: DeleteLiftDrawerProps) {
  const { title, message } = describeLiftDeletion(lift.name, setCount, hasTarget);
  return (
    <EditDrawer open={open} title={title} onClose={onClose}>
      <DeleteForm lift={lift} message={message} onDeleted={onDeleted} />
    </EditDrawer>
  );
}

function DeleteForm({
  lift,
  message,
  onDeleted,
}: {
  lift: Lift;
  message: string;
  onDeleted: () => void;
}) {
  const deleteOwnLift = useLiftStore((state) => state.deleteOwnLift);
  const [isBusy, setIsBusy] = useState(false);
  const [hasRequestFailed, setHasRequestFailed] = useState(false);

  const confirm = async () => {
    setIsBusy(true);
    setHasRequestFailed(false);
    const isDeleted = await deleteOwnLift(lift);
    setIsBusy(false);
    if (isDeleted) onDeleted();
    else setHasRequestFailed(true);
  };

  return (
    <>
      <p className={styles.message}>{message}</p>
      {hasRequestFailed && (
        <SaveFailedMessage
          message={`${lift.name} was not deleted. Nothing has changed. Check your connection, then try again.`}
        />
      )}
      <button
        type='button'
        className={cx(shared.button, styles.confirm)}
        disabled={isBusy}
        onClick={confirm}
      >
        {`Delete ${lift.name.toLowerCase()}`}
      </button>
    </>
  );
}
