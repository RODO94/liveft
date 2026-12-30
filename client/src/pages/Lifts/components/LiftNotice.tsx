import Box from "@mui/material/Box";
import { useLiftStore } from "../../../store/liftStore";
import { colours } from "../styles";

const textButtonSx = {
  minHeight: 44,
  px: 2,
  flexShrink: 0,
  border: 0,
  borderRadius: 1,
  font: "inherit",
  fontWeight: 600,
  cursor: "pointer",
} as const;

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
    <Box role='status' sx={{ mx: 3, mb: message ? 2 : 0 }}>
      {message && (
        <Box
          display='flex'
          alignItems='center'
          justifyContent='space-between'
          gap={2}
          py={1}
          pr={1}
          pl={2}
          borderRadius={1}
          bgcolor={colours.text}
          color={colours.navy}
        >
          <span>{message}</span>
          {deletedRecord ? (
            <Box
              component='button'
              type='button'
              onClick={restoreDeletedRecord}
              sx={{ ...textButtonSx, bgcolor: colours.blue, color: colours.text }}
            >
              {hasRestoreFailed ? "Try again" : "Undo"}
            </Box>
          ) : (
            <Box
              component='button'
              type='button'
              onClick={dismissNotice}
              sx={{ ...textButtonSx, bgcolor: "transparent", color: colours.blue }}
            >
              Close
            </Box>
          )}
        </Box>
      )}
    </Box>
  );
}
