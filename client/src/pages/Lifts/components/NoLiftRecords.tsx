import styled from "styled-components";
import { tokens } from "../../../ui/tokens";
import { Heading, MutedText } from "../styles";
import { pluraliseLiftName } from "../utils";

const Section = styled.section`
  padding: ${tokens.spaceXl} ${tokens.spaceLg};
`;

// Empty, first use (STA-01): says what will appear, the action sits in the footer.
export default function NoLiftRecords({ liftName }: { liftName: string }) {
  return (
    <Section>
      <Heading>{`No ${pluraliseLiftName(liftName)} yet`}</Heading>
      <MutedText style={{ marginTop: tokens.spaceSm }}>
        {`Log your first ${liftName.toLowerCase()} to see your heaviest lift and your progress here.`}
      </MutedText>
    </Section>
  );
}
