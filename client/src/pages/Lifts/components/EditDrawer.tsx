import Box from "@mui/material/Box";
import Drawer from "@mui/material/Drawer";
import { ReactNode } from "react";
import { colours, headingSx } from "../styles";

interface EditDrawerProps {
  open: boolean;
  title: string;
  onClose: () => void;
  onExited?: () => void;
  children: ReactNode;
}

// The bottom panel shared by editing a set and changing a target. MUI's Drawer
// is a modal dialog: it traps focus, closes on Escape and returns focus.
export default function EditDrawer({
  open,
  title,
  onClose,
  onExited,
  children,
}: EditDrawerProps) {
  return (
    <Drawer
      anchor='bottom'
      open={open}
      onClose={onClose}
      slotProps={{
        transition: { onExited },
        paper: {
          "aria-labelledby": "edit-drawer-title",
          sx: {
            px: 3,
            pt: 3,
            pb: 4,
            borderRadius: "16px 16px 0 0",
            bgcolor: colours.text,
            backgroundImage: "none",
            color: colours.navy,
            "& button:focus-visible, & input:focus-visible": {
              outlineColor: colours.blue,
            },
          },
        },
      }}
    >
      <Box display='flex' alignItems='center' justifyContent='space-between' gap={2}>
        <Box component='h2' id='edit-drawer-title' sx={headingSx}>
          {title}
        </Box>
        <Box
          component='button'
          type='button'
          onClick={onClose}
          sx={{
            minHeight: 44,
            px: 1,
            border: 0,
            bgcolor: "transparent",
            color: colours.blue,
            font: "inherit",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Cancel
        </Box>
      </Box>
      <Box display='flex' flexDirection='column' gap={3} mt={2}>
        {children}
      </Box>
    </Drawer>
  );
}

export function SaveFailedMessage({ message }: { message: string }) {
  return (
    <Box role='alert' sx={{ m: 0, color: colours.error, fontWeight: 500 }}>
      {message}
    </Box>
  );
}
