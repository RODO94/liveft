import Box from "@mui/material/Box";
import { colours } from "../styles";

const stepButtonSx = {
  width: 56,
  height: 56,
  border: 0,
  borderRadius: 1,
  bgcolor: colours.stepButton,
  color: colours.navy,
  fontSize: 24,
  cursor: "pointer",
} as const;

interface NumberFieldProps {
  id: string;
  label: string;
  value: string;
  error: string | null;
  inputStep: number;
  buttonStep: number;
  inputMode: "decimal" | "numeric";
  lessLabel: string;
  moreLabel: string;
  onChange: (value: string) => void;
}

// A number input with minus and plus buttons. The value stays a string so
// that what someone typed is never changed silently (LIV-W3).
export default function NumberField({
  id,
  label,
  value,
  error,
  inputStep,
  buttonStep,
  inputMode,
  lessLabel,
  moreLabel,
  onChange,
}: NumberFieldProps) {
  const errorId = `${id}-error`;
  const moveBy = (amount: number) =>
    onChange(String(Math.max(0, (parseFloat(value) || 0) + amount)));

  return (
    <Box>
      <Box component='label' htmlFor={id} sx={{ fontWeight: 600 }}>
        {label}
      </Box>
      {error && (
        <Box
          component='p'
          id={errorId}
          sx={{ m: 0, mt: 0.5, color: colours.error, fontWeight: 500 }}
        >
          {error}
        </Box>
      )}
      <Box display='flex' gap={1} mt={1}>
        <Box
          component='input'
          id={id}
          type='number'
          inputMode={inputMode}
          min={0}
          step={inputStep}
          value={value}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
            onChange(event.target.value)
          }
          sx={{
            flex: 1,
            minWidth: 0,
            height: 56,
            boxSizing: "border-box",
            px: 2,
            border: `2px solid ${error ? colours.error : colours.inputEdge}`,
            borderRadius: 1,
            bgcolor: colours.text,
            color: colours.navy,
            font: "inherit",
            fontSize: 24,
            fontWeight: 600,
          }}
        />
        <Box
          component='button'
          type='button'
          aria-label={lessLabel}
          onClick={() => moveBy(-buttonStep)}
          sx={stepButtonSx}
        >
          −
        </Box>
        <Box
          component='button'
          type='button'
          aria-label={moreLabel}
          onClick={() => moveBy(buttonStep)}
          sx={stepButtonSx}
        >
          +
        </Box>
      </Box>
    </Box>
  );
}
