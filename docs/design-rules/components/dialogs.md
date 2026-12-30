# Dialogs and drawers

## Rules

- **DLG-01 SHOULD** Interrupt only for a short task or a decision needed now.
- **DLG-02 SHOULD** Prefer undo to a confirmation when an action is reversible.
- **DLG-03 SHOULD** Title it with the task or question: "Delete this list?"
- **DLG-04 SHOULD** Name the outcome on each button: "Delete list" and "Keep list".
- **DLG-05 MUST** Offer a visible way to close, as well as Escape.
- **DLG-06 MUST** Warn before closing if typed work would be lost.
- **DLG-07 MUST** Never open a dialog from a dialog.
- **DLG-08 SHOULD** Use a drawer when users need to see the page behind it.

## Accessibility

- Prefer `<dialog>` with `showModal()`, which makes the page behind inert.
- **DLG-09 MUST** Name it with `aria-labelledby` pointing to the title.
- **DLG-10 MUST** Move focus in on open and back to the trigger on close. If the trigger is gone, focus the nearest logical place.
- **DLG-11 SHOULD** For destructive actions, focus the safe option first.

See also: `aria/keyboard.md`, `copy/messages.md`
