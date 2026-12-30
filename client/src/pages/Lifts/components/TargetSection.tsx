import dayjs from "dayjs";
import styled from "styled-components";
import { UserLiftTarget } from "../../../types/lifts";
import { tokens } from "../../../ui/tokens";
import { Heading, MutedText, OutlineButton } from "../styles";

const Track = styled.div`
  height: 12px;
  margin-top: 12px;
  border: 1px solid ${tokens.colorBorderDefault};
  border-radius: 6px;
  overflow: hidden;
`;

const Fill = styled.div<{ $fraction: number }>`
  height: 100%;
  width: ${({ $fraction }) => $fraction * 100}%;
  background: ${tokens.colorTextDefault};
`;

const ChangeButton = styled(OutlineButton)`
  margin-top: ${tokens.spaceMd};
`;

interface TargetSectionProps {
  liftName: string;
  target: UserLiftTarget | null;
  hasTargetLoadFailed: boolean;
  heaviestWeight: number;
  onChange: () => void;
}

export default function TargetSection({
  liftName,
  target,
  hasTargetLoadFailed,
  heaviestWeight,
  onChange,
}: TargetSectionProps) {
  const name = liftName.toLowerCase();

  // Partial state (STA-06): never show 0 when the target is unknown.
  if (hasTargetLoadFailed) {
    return (
      <section aria-labelledby='target'>
        <Heading id='target'>Target</Heading>
        <MutedText role='alert' style={{ marginTop: tokens.spaceSm }}>
          We could not load your target. Reload the page to try again.
        </MutedText>
      </section>
    );
  }

  return (
    <section aria-labelledby='target'>
      <Heading id='target'>
        {target ? `Target: ${target.weight} kg` : "No target yet"}
      </Heading>
      {target ? (
        <>
          <Track aria-hidden='true'>
            <Fill $fraction={Math.min(1, heaviestWeight / target.weight)} />
          </Track>
          <p style={{ margin: `12px 0 0` }}>
            {`${
              heaviestWeight >= target.weight
                ? "You have reached your target."
                : `${target.weight - heaviestWeight} kg to go.`
            } Your heaviest ${name} is ${heaviestWeight} kg.`}
          </p>
          <MutedText style={{ marginTop: tokens.spaceXs }}>
            {`Reach it by ${dayjs(target.date).format("D MMM YYYY")}`}
          </MutedText>
        </>
      ) : (
        <MutedText style={{ marginTop: tokens.spaceSm }}>
          {`Set a weight and a date to work towards. Your heaviest ${name} is ${heaviestWeight} kg.`}
        </MutedText>
      )}
      <ChangeButton type='button' onClick={onChange}>
        {target ? "Change target" : "Set a target"}
      </ChangeButton>
    </section>
  );
}
