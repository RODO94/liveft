// Two layers (TOK-01): components use only the semantic tokens below.
// Base values come from the LIV-V1 and LIV-V2 table, blue screens.
// Red screens (all lifts, logging) will repoint these in their own group.
const blue = { 100: "#E4E9F8", 200: "#DCE3F7", 500: "#5B6A9A", 600: "#3454BE", 900: "#15224C" };
const neutral = { 0: "#FFFFFF", 950: "#0C0C0C" };
const yellow = { 400: "#FFD536" };
const red = { 700: "#B3122B" };

export const tokens = {
  colorBgPage: `linear-gradient(180deg, ${blue[600]} 0%, ${blue[900]} 55%, ${neutral[950]} 100%)`,
  colorBgFooter: neutral[950],
  colorBgSurface: neutral[0],
  colorBgAction: blue[600],
  colorBgActionStrong: neutral[0],
  colorBgControl: blue[100],
  colorTextDefault: neutral[0],
  colorTextMuted: blue[200],
  colorTextOnSurface: blue[900],
  colorTextOnAction: neutral[0],
  colorTextOnActionStrong: blue[900],
  colorTextAccent: yellow[400],
  colorTextDanger: red[700],
  colorBorderDefault: blue[200],
  colorBorderSubtle: "rgba(220, 227, 247, 0.28)",
  colorBorderInput: blue[500],
  colorBorderFocus: yellow[400],
  colorBorderDanger: red[700],
  spaceXs: "4px",
  spaceSm: "8px",
  spaceMd: "16px",
  spaceLg: "24px",
  spaceXl: "32px",
  space2xl: "48px",
  radiusMd: "8px",
  radiusLg: "16px",
} as const;
