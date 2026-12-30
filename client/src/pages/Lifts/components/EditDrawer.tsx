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
  const cancelRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.removeAttribute("data-closing");
      dialog.showModal();
      // DLG-11: focus the safe option first, whatever the drawer holds. Set
      // here so a later reorder of the markup cannot move it to a confirm button.
      cancelRef.current?.focus();
    }
    if (!open && dialog.open) {
      // Play the closing animation, then close for real. The parent has
      // already moved on; nothing waits for this (MOT-02).
      dialog.setAttribute("data-closing", "true");
      Promise.allSettled(
        dialog.getAnimations().map((animation) => animation.finished)
      ).then(() => {
        if (dialog.getAttribute("data-closing") === "true") {
          dialog.removeAttribute("data-closing");
          dialog.close();
        }
      });
    }
  }, [open]);

  return (
    <dialog
      className={styles.sheet}
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        // Escape: let the closing animation play instead of vanishing.
        event.preventDefault();
        onClose();
      }}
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
        <button
          type='button'
          className={styles.cancel}
          ref={cancelRef}
          onClick={onClose}
        >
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
