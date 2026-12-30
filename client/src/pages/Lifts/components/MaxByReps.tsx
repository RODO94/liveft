import Box from "@mui/material/Box";
import { formatReps, RepMax } from "../liftMaths";
import { colours, headingSx } from "../styles";

interface MaxByRepsProps {
  repMaxes: RepMax[];
  selectedReps: number;
  onSelect: (reps: number) => void;
}

// One max per number of reps (LIV-M1). Native radios, so arrow keys work.
export default function MaxByReps({
  repMaxes,
  selectedReps,
  onSelect,
}: MaxByRepsProps) {
  return (
    <Box component='fieldset' sx={{ m: 0, p: 0, border: 0, minWidth: 0 }}>
      <Box component='legend' sx={{ p: 0, ...headingSx }}>
        Your max by reps
      </Box>
      <Box display='flex' flexWrap='wrap' gap={1} mt={1.5}>
        {repMaxes.map(({ reps, record }) => {
          const isSelected = reps === selectedReps;
          return (
            <Box
              component='label'
              key={reps}
              sx={{
                position: "relative",
                flex: "1 1 72px",
                maxWidth: 112,
                minHeight: 64,
                boxSizing: "border-box",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                border: `1px solid ${colours.textSecondary}`,
                borderRadius: 1,
                bgcolor: isSelected ? colours.text : "transparent",
                color: isSelected ? colours.navy : colours.text,
                cursor: "pointer",
                fontVariantNumeric: "tabular-nums",
                "&:has(input:focus-visible)": {
                  outline: `3px solid ${colours.highlight}`,
                  outlineOffset: 2,
                },
              }}
            >
              <Box
                component='input'
                type='radio'
                name='reps-max'
                checked={isSelected}
                onChange={() => onSelect(reps)}
                sx={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  m: 0,
                  opacity: 0,
                  cursor: "pointer",
                }}
              />
              <span style={{ fontSize: 14, lineHeight: "20px" }}>
                {formatReps(reps)}
              </span>
              <span style={{ fontWeight: 600 }}>{`${record.weight} kg`}</span>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}
