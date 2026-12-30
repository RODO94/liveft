import { SxProps, Theme } from "@mui/material/styles";

// Blue screen colours from LIV-V1 and LIV-V2.
export const colours = {
  gradient: "linear-gradient(180deg, #3454BE 0%, #15224C 55%, #0C0C0C 100%)",
  text: "#FFFFFF",
  textSecondary: "#DCE3F7",
  divider: "rgba(220, 227, 247, 0.28)",
  navy: "#15224C",
  blue: "#3454BE",
  black: "#0C0C0C",
  highlight: "#FFD536",
  error: "#B3122B",
  inputEdge: "#5B6A9A",
  stepButton: "#E4E9F8",
} as const;

export const outlineButtonSx: SxProps<Theme> = {
  minHeight: 44,
  px: 2,
  border: `1px solid ${colours.textSecondary}`,
  borderRadius: 1,
  bgcolor: "transparent",
  color: colours.text,
  font: "inherit",
  fontWeight: 500,
  cursor: "pointer",
};

export const primaryButtonSx: SxProps<Theme> = {
  width: "100%",
  minHeight: 56,
  border: 0,
  borderRadius: 1,
  bgcolor: colours.text,
  color: colours.navy,
  font: "inherit",
  fontSize: 18,
  fontWeight: 600,
  cursor: "pointer",
};

export const headingSx: SxProps<Theme> = {
  m: 0,
  fontSize: 20,
  fontWeight: 600,
};

export const saveButtonSx = {
  width: "100%",
  minHeight: 56,
  border: 0,
  borderRadius: 1,
  bgcolor: colours.blue,
  color: colours.text,
  font: "inherit",
  fontSize: 18,
  fontWeight: 600,
  cursor: "pointer",
  "&:disabled": { opacity: 0.6, cursor: "default" },
} as const;
