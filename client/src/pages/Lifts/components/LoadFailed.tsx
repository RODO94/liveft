import { useState } from "react";
import styled from "styled-components";
import { useLiftStore } from "../../../store/liftStore";
import { tokens } from "../../../ui/tokens";
import { Heading, MutedText, PrimaryButton } from "../styles";
import { pluraliseLiftName } from "../utils";

const Section = styled.section`
  padding: ${tokens.spaceXl} ${tokens.spaceLg};
`;

const TryAgainButton = styled(PrimaryButton)`
  width: auto;
  padding: 0 ${tokens.spaceLg};
`;

// Failed state (STA-01): says what failed, what is safe, and offers a retry.
export default function LoadFailed({
  liftId,
  liftName,
}: {
  liftId: string;
  liftName: string;
}) {
  const loadLiftPage = useLiftStore((state) => state.loadLiftPage);
  const [isRetrying, setIsRetrying] = useState(false);

  const retry = async () => {
    setIsRetrying(true);
    await loadLiftPage(liftId);
    setIsRetrying(false);
  };

  const things = liftName ? pluraliseLiftName(liftName) : "lifts";

  return (
    <Section role='alert'>
      <Heading>{`We could not load your ${things}`}</Heading>
      <MutedText style={{ margin: `${tokens.spaceSm} 0 ${tokens.spaceLg}` }}>
        Nothing has been deleted. Check your connection, then try again.
      </MutedText>
      <TryAgainButton type='button' onClick={retry} disabled={isRetrying}>
        {isRetrying ? "Trying again…" : "Try again"}
      </TryAgainButton>
    </Section>
  );
}
