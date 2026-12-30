import { ReactNode, useEffect, useRef } from "react";
import styled, { keyframes } from "styled-components";
import { tokens } from "../../../ui/tokens";
import { Heading } from "../styles";

const rise = keyframes`from { transform: translateY(100%); }`;

// A native modal <dialog>: the page behind goes inert, Escape closes it and
// focus returns to the trigger (DLG-08, DLG-09, DLG-10).
const Sheet = styled.dialog`
  position: fixed;
  inset: auto 0 0 0;
  width: 100%;
  max-width: none;
  max-height: 90dvh;
  box-sizing: border-box;
  margin: 0;
  padding: ${tokens.spaceLg} ${tokens.spaceLg} ${tokens.spaceXl};
  border: 0;
  border-radius: ${tokens.radiusLg} ${tokens.radiusLg} 0 0;
  background: ${tokens.colorBgSurface};
  color: ${tokens.colorTextOnSurface};
  overflow-y: auto;
  &[open] {
    animation: ${rise} 240ms cubic-bezier(0.2, 0, 0, 1);
  }
  &::backdrop {
    background: rgba(5, 9, 24, 0.72);
  }
  button:focus-visible,
  input:focus-visible {
    outline-color: ${tokens.colorBgAction};
  }
  @media (prefers-reduced-motion: reduce) {
    &[open] {
      animation: none;
    }
  }
`;

const TitleRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${tokens.spaceMd};
`;

const CancelButton = styled.button`
  min-height: 44px;
  padding: 0 ${tokens.spaceSm};
  border: 0;
  background: transparent;
  color: ${tokens.colorBgAction};
  font: inherit;
  font-weight: 600;
  cursor: pointer;
`;

const Body = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${tokens.spaceLg};
  margin-top: ${tokens.spaceMd};
`;

const FailedMessage = styled.p`
  margin: 0;
  color: ${tokens.colorTextDanger};
  font-weight: 500;
`;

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

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <Sheet
      ref={dialogRef}
      aria-labelledby='edit-drawer-title'
      onClose={() => {
        onClose();
        onExited?.();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <TitleRow>
        <Heading id='edit-drawer-title'>{title}</Heading>
        <CancelButton type='button' onClick={onClose}>
          Cancel
        </CancelButton>
      </TitleRow>
      <Body>{open && children}</Body>
    </Sheet>
  );
}

export function SaveFailedMessage({ message }: { message: string }) {
  return <FailedMessage role='alert'>{message}</FailedMessage>;
}

export const DrawerDeleteButton = styled.button`
  align-self: flex-start;
  min-height: 44px;
  padding: 0;
  border: 0;
  background: transparent;
  color: ${tokens.colorTextDanger};
  font: inherit;
  font-weight: 600;
  cursor: pointer;
`;
