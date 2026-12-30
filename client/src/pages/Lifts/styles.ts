import styled, { css } from "styled-components";
import { tokens } from "../../ui/tokens";

export const Heading = styled.h2`
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
`;

export const MutedText = styled.p`
  margin: 0;
  color: ${tokens.colorTextMuted};
`;

const buttonBase = css`
  min-height: 44px;
  padding: 0 ${tokens.spaceMd};
  border-radius: ${tokens.radiusMd};
  font: inherit;
  cursor: pointer;
  &:disabled {
    opacity: 0.6;
    cursor: default;
  }
`;

export const OutlineButton = styled.button`
  ${buttonBase}
  border: 1px solid ${tokens.colorBorderDefault};
  background: transparent;
  color: ${tokens.colorTextDefault};
  font-weight: 500;
`;

// The main action on a screen: white on the gradient.
export const PrimaryButton = styled.button`
  ${buttonBase}
  width: 100%;
  min-height: 56px;
  border: 0;
  background: ${tokens.colorBgActionStrong};
  color: ${tokens.colorTextOnActionStrong};
  font-size: 1.125rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
`;

// The main action inside a white drawer: blue on white.
export const SaveButton = styled(PrimaryButton)`
  background: ${tokens.colorBgAction};
  color: ${tokens.colorTextOnAction};
`;

export const VisuallyHidden = styled.ul`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
`;
