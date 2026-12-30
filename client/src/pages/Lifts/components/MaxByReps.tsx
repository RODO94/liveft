import styled from "styled-components";
import { tokens } from "../../../ui/tokens";
import { formatReps, RepMax } from "../liftMaths";
import { Heading } from "../styles";

const Fieldset = styled.fieldset`
  margin: 0;
  padding: 0;
  border: 0;
  min-width: 0;
`;

const Legend = styled(Heading).attrs({ as: "legend" })`
  padding: 0;
`;

const Options = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${tokens.spaceSm};
  margin-top: 12px;
`;

const Option = styled.label<{ $isSelected: boolean }>`
  position: relative;
  flex: 1 1 72px;
  max-width: 112px;
  min-height: 64px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border: 1px solid ${tokens.colorBorderDefault};
  border-radius: ${tokens.radiusMd};
  background: ${({ $isSelected }) =>
    $isSelected ? tokens.colorBgActionStrong : "transparent"};
  color: ${({ $isSelected }) =>
    $isSelected ? tokens.colorTextOnActionStrong : tokens.colorTextDefault};
  cursor: pointer;
  font-variant-numeric: tabular-nums;
  &:has(input:focus-visible) {
    outline: 3px solid ${tokens.colorBorderFocus};
    outline-offset: 2px;
  }
`;

const HiddenRadio = styled.input`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  opacity: 0;
  cursor: pointer;
`;

const RepsText = styled.span`
  font-size: 0.875rem;
  line-height: 20px;
`;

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
    <Fieldset>
      <Legend>Your max by reps</Legend>
      <Options>
        {repMaxes.map(({ reps, record }) => (
          <Option key={reps} $isSelected={reps === selectedReps}>
            <HiddenRadio
              type='radio'
              name='reps-max'
              checked={reps === selectedReps}
              onChange={() => onSelect(reps)}
            />
            <RepsText>{formatReps(reps)}</RepsText>
            <strong>{`${record.weight} kg`}</strong>
          </Option>
        ))}
      </Options>
    </Fieldset>
  );
}
