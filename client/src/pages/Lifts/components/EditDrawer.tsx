import { ReactNode, useEffect, useId, useRef } from "react";
import shared from "../../../ui/shared.module.css";
import styles from "./EditDrawer.module.css";

interface EditDrawerProps {
  open: boolean;
  title: string;
  onClose: () => void;
  onExited?: () => void;
  children: ReactNode;
}

export default function EditDrawer({
  open,
  title,
  onClose,
  onExited,
  children,
}: EditDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      className={styles.sheet}
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={() => {
        onClose();
        onExited?.();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className={styles.titleRow}>
        <h2 id={titleId} className={shared.heading}>
          {title}
        </h2>
        <button type='button' className={styles.cancel} onClick={onClose}>
          Cancel
        </button>
      </div>
      <div className={styles.body}>{open && children}</div>
    </dialog>
  );
}

export function SaveFailedMessage({ message }: { message: string }) {
  return (
    <p role='alert' className={styles.failed}>
      {message}
    </p>
  );
}

export function DrawerDeleteButton(
  props: React.ButtonHTMLAttributes<HTMLButtonElement>
) {
  return <button {...props} className={styles.delete} />;
}
