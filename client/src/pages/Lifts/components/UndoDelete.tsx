import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { useLiftStore } from "../../../store/liftStore";

// The status container is always rendered, and only its contents change,
// so screen readers announce the deletion (LIV-03).
export default function UndoDelete() {
  const { deletedRecord, hasRestoreFailed, restoreDeletedRecord } =
    useLiftStore();

  const recordName = deletedRecord
    ? `${deletedRecord.weight} kg ${deletedRecord.liftName.toLowerCase()}`
    : "";

  return (
    <Box role='status' mx={3} mb={2}>
      {deletedRecord && (
        <Box
          display='flex'
          alignItems='center'
          justifyContent='space-between'
          gap={2}
          py={1}
          pr={1}
          pl={2}
          borderRadius={1}
          bgcolor='#FFFFFF'
          color='#15224C'
        >
          <Typography color='inherit'>
            {hasRestoreFailed
              ? `Could not restore the ${recordName}. Check your connection, then try again.`
              : `${recordName} deleted`}
          </Typography>
          <Button
            onClick={restoreDeletedRecord}
            sx={{
              minHeight: 44,
              px: 2,
              flexShrink: 0,
              borderRadius: 1,
              bgcolor: "#3454BE",
              color: "#FFFFFF",
              fontWeight: 600,
              textTransform: "none",
              "&:hover": { bgcolor: "#15224C" },
            }}
          >
            {hasRestoreFailed ? "Try again" : "Undo"}
          </Button>
        </Box>
      )}
    </Box>
  );
}
