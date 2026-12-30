import Box from "@mui/material/Box";
import { useState } from "react";
import { formatReps, weightForPercent } from "../liftMaths";
import { colours, headingSx, outlineButtonSx } from "../styles";

const PERCENT_STEP = 5; // LIV-W4

const stepButtonSx = {
  ...outlineButtonSx,
  width: 48,
  height: 48,
  p: 0,
  flexShrink: 0,
  fontSize: 24,
  lineHeight: 1,
} as const;

interface WeightToLiftProps {
  reps: number;
  maxWeight: number;
}

// What to lift today: a percentage of the max for the chosen reps (LIV-M3),
// rounded to 0.25 kg (LIV-W2).
export default function WeightToLift({ reps, maxWeight }: WeightToLiftProps) {
  const [percent, setPercent] = useState(80);
  const moveBy = (amount: number) =>
    setPercent((current) => Math.min(100, Math.max(0, current + amount)));

  return (
    <Box component='section' aria-labelledby='weight-to-lift'>
      <Box component='h2' id='weight-to-lift' sx={headingSx}>
        {`Weight to lift for ${formatReps(reps)}`}
      </Box>
      <Box
        component='output'
        htmlFor='percent'
        sx={{
          display: "block",
          mt: 1,
          fontSize: 56,
          lineHeight: 1.1,
          fontWeight: 600,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {`${weightForPercent(maxWeight, percent)} kg`}
      </Box>
      <Box
        component='label'
        htmlFor='percent'
        sx={{ display: "block", mt: 1, color: colours.textSecondary }}
      >
        {`${percent}% of your ${reps}-rep max, ${maxWeight} kg`}
      </Box>
      <Box display='flex' alignItems='center' gap={2} mt={2}>
        <Box
          component='button'
          type='button'
          aria-label={`${PERCENT_STEP}% less`}
          onClick={() => moveBy(-PERCENT_STEP)}
          sx={stepButtonSx}
        >
          −
        </Box>
        <Box
          component='input'
          id='percent'
          type='range'
          min={0}
          max={100}
          step={PERCENT_STEP}
          value={percent}
          onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
            setPercent(Number(event.target.value))
          }
          sx={{
            flex: 1,
            minWidth: 0,
            height: 44,
            m: 0,
            accentColor: colours.textSecondary,
          }}
        />
        <Box
          component='button'
          type='button'
          aria-label={`${PERCENT_STEP}% more`}
          onClick={() => moveBy(PERCENT_STEP)}
          sx={stepButtonSx}
        >
          +
        </Box>
      </Box>
    </Box>
  );
}
