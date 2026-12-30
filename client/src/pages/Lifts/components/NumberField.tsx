import styled from "styled-components";
import { tokens } from "../../../ui/tokens";

const Label = styled.label`
  font-weight: 600;
`;

const ErrorText = styled.p`
  margin: ${tokens.spaceXs} 0 0;
  color: ${tokens.colorTextDanger};
  font-weight: 500;
`;

const Row = styled.div`
  display: flex;
  gap: ${tokens.spaceSm};
  margin-top: ${tokens.spaceSm};
`;

export const Input = styled.input<{ $hasError?: boolean }>`
  flex: 1;
  min-width: 0;
  height: 56px;
  box-sizing: border-box;
  padding: 0 ${tokens.spaceMd};
  border: 2px solid
    ${({ $hasError }) =>
      $hasError ? tokens.colorBorderDanger : tokens.colorBorderInput};
  border-radius: ${tokens.radiusMd};
  background: ${tokens.colorBgSurface};
  color: ${tokens.colorTextOnSurface};
  font: inherit;
  font-size: 1.5rem;
  font-weight: 600;
`;

const StepButton = styled.button`
  width: 56px;
  height: 56px;
  border: 0;
  border-radius: ${tokens.radiusMd};
  background: ${tokens.colorBgControl};
  color: ${tokens.colorTextOnSurface};
  font-size: 1.5rem;
  cursor: pointer;
`;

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
    <div>
      <Label htmlFor={id}>{label}</Label>
      {error && <ErrorText id={errorId}>{error}</ErrorText>}
      <Row>
        <Input
          id={id}
          type='number'
          inputMode={inputMode}
          min={0}
          step={inputStep}
          value={value}
          $hasError={Boolean(error)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          onChange={(event) => onChange(event.target.value)}
        />
        <StepButton type='button' aria-label={lessLabel} onClick={() => moveBy(-buttonStep)}>
          −
        </StepButton>
        <StepButton type='button' aria-label={moreLabel} onClick={() => moveBy(buttonStep)}>
          +
        </StepButton>
      </Row>
    </div>
  );
}
