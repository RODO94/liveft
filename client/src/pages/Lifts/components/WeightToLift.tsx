import { useState } from "react";
import styled from "styled-components";
import { tokens } from "../../../ui/tokens";
import { formatReps, weightForPercent } from "../liftMaths";
import { Heading, MutedText, OutlineButton } from "../styles";

const PERCENT_STEP = 5; // LIV-W4

const Result = styled.output`
  display: block;
  margin-top: ${tokens.spaceSm};
  font-size: 3.5rem;
  line-height: 1.1;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
`;

const Explanation = styled(MutedText).attrs({ as: "label" })`
  display: block;
  margin-top: ${tokens.spaceSm};
`;

const Controls = styled.div`
  display: flex;
  align-items: center;
  gap: ${tokens.spaceMd};
  margin-top: ${tokens.spaceMd};
`;

const StepButton = styled(OutlineButton)`
  width: 48px;
  height: 48px;
  padding: 0;
  flex-shrink: 0;
  font-size: 1.5rem;
  line-height: 1;
`;

const Slider = styled.input`
  flex: 1;
  min-width: 0;
  height: 44px;
  margin: 0;
  accent-color: ${tokens.colorBorderDefault};
`;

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
    <section aria-labelledby='weight-to-lift'>
      <Heading id='weight-to-lift'>{`Weight to lift for ${formatReps(reps)}`}</Heading>
      <Result htmlFor='percent'>{`${weightForPercent(maxWeight, percent)} kg`}</Result>
      <Explanation htmlFor='percent'>
        {`${percent}% of your ${reps}-rep max, ${maxWeight} kg`}
      </Explanation>
      <Controls>
        <StepButton type='button' aria-label={`${PERCENT_STEP}% less`} onClick={() => moveBy(-PERCENT_STEP)}>
          −
        </StepButton>
        <Slider
          id='percent'
          type='range'
          min={0}
          max={100}
          step={PERCENT_STEP}
          value={percent}
          onChange={(event) => setPercent(Number(event.target.value))}
        />
        <StepButton type='button' aria-label={`${PERCENT_STEP}% more`} onClick={() => moveBy(PERCENT_STEP)}>
          +
        </StepButton>
      </Controls>
    </section>
  );
}
