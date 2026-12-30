import styled, { css } from "styled-components";
import { useLiftStore } from "../../../store/liftStore";
import { tokens } from "../../../ui/tokens";

const Status = styled.div<{ $hasMessage: boolean }>`
  margin: 0 ${tokens.spaceLg} ${({ $hasMessage }) => ($hasMessage ? tokens.spaceMd : 0)};
`;

const Bar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${tokens.spaceMd};
  padding: ${tokens.spaceSm} ${tokens.spaceSm} ${tokens.spaceSm} ${tokens.spaceMd};
  border-radius: ${tokens.radiusMd};
  background: ${tokens.colorBgSurface};
  color: ${tokens.colorTextOnSurface};
`;

const buttonBase = css`
  min-height: 44px;
  padding: 0 ${tokens.spaceMd};
  flex-shrink: 0;
  border: 0;
  border-radius: ${tokens.radiusMd};
  font: inherit;
  font-weight: 600;
  cursor: pointer;
`;

const UndoButton = styled.button`
  ${buttonBase}
  background: ${tokens.colorBgAction};
  color: ${tokens.colorTextOnAction};
`;

const CloseButton = styled.button`
  ${buttonBase}
  background: transparent;
  color: ${tokens.colorBgAction};
`;

// The status container is always rendered, and only its contents change,
// so screen readers announce each message (CORE-03). It sits in the page's
// footer, outside the scrolling content, so it never covers anything.
export default function LiftNotice() {
  const {
    deletedRecord,
    hasRestoreFailed,
    notice,
    restoreDeletedRecord,
    dismissNotice,
  } = useLiftStore();

  const recordName = deletedRecord
    ? `${deletedRecord.weight} kg ${deletedRecord.liftName.toLowerCase()}`
    : "";
  const message = deletedRecord
    ? hasRestoreFailed
      ? `Could not restore the ${recordName}. Check your connection, then try again.`
      : `${recordName} deleted`
    : notice;

  return (
    <Status role='status' $hasMessage={Boolean(message)}>
      {message && (
        <Bar>
          <span>{message}</span>
          {deletedRecord ? (
            <UndoButton type='button' onClick={restoreDeletedRecord}>
              {hasRestoreFailed ? "Try again" : "Undo"}
            </UndoButton>
          ) : (
            <CloseButton type='button' onClick={dismissNotice}>
              Close
            </CloseButton>
          )}
        </Bar>
      )}
    </Status>
  );
}
