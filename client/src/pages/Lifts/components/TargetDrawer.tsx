import styled from "styled-components";
import { useState } from "react";
import dayjs from "dayjs";
import { UserLiftTarget } from "../../../types/lifts";
import { useLiftStore } from "../../../store/liftStore";
import { findWeightError } from "../liftMaths";
import { tokens } from "../../../ui/tokens";
import { SaveButton } from "../styles";
import EditDrawer, { SaveFailedMessage } from "./EditDrawer";
import NumberField, { Input } from "./NumberField";

const DateLabel = styled.label`
  font-weight: 600;
`;

const DateError = styled.p`
  margin: ${tokens.spaceXs} 0 0;
  color: ${tokens.colorTextDanger};
  font-weight: 500;
`;

const DateInput = styled(Input)`
  display: block;
  width: 100%;
  margin-top: ${tokens.spaceSm};
  font-size: 1.125rem;
  font-weight: 500;
`;

interface TargetDrawerProps {
  liftId: string;
  liftName: string;
  target: UserLiftTarget | null;
  open: boolean;
  onClose: () => void;
}

export default function TargetDrawer({
  liftId,
  liftName,
  target,
  open,
  onClose,
}: TargetDrawerProps) {
  return (
    <EditDrawer
      open={open}
      title={`${target ? "Change" : "Set"} ${liftName.toLowerCase()} target`}
      onClose={onClose}
    >
      <TargetForm liftId={liftId} target={target} onDone={onClose} />
    </EditDrawer>
  );
}

function TargetForm({
  liftId,
  target,
  onDone,
}: {
  liftId: string;
  target: UserLiftTarget | null;
  onDone: () => void;
}) {
  const saveTarget = useLiftStore((state) => state.saveTarget);
  const [weight, setWeight] = useState(target ? String(target.weight) : "");
  const [date, setDate] = useState(
    target?.date ? dayjs(target.date).format("YYYY-MM-DD") : ""
  );
  const [weightError, setWeightError] = useState<string | null>(null);
  const [dateError, setDateError] = useState<string | null>(null);
  const [hasRequestFailed, setHasRequestFailed] = useState(false);
  const [isBusy, setIsBusy] = useState(false);

  const save = async () => {
    const nextWeightError = findWeightError(weight);
    const nextDateError = date ? null : "Choose the date you want to reach it by";
    setWeightError(nextWeightError);
    setDateError(nextDateError);
    if (nextWeightError || nextDateError) return;

    setIsBusy(true);
    setHasRequestFailed(false);
    const isSaved = await saveTarget(liftId, {
      weight: parseFloat(weight),
      date,
    });
    setIsBusy(false);
    if (isSaved) onDone();
    else setHasRequestFailed(true);
  };

  return (
    <>
      <NumberField
        id='target-weight'
        label='Target weight in kg'
        value={weight}
        error={weightError}
        inputStep={0.25}
        buttonStep={2.5}
        inputMode='decimal'
        lessLabel='2.5 kg less'
        moreLabel='2.5 kg more'
        onChange={(value) => {
          setWeight(value);
          setWeightError(null);
        }}
      />
      <div>
        <DateLabel htmlFor='target-date'>Target date</DateLabel>
        {dateError && <DateError id='target-date-error'>{dateError}</DateError>}
        <DateInput
          id='target-date'
          type='date'
          value={date}
          $hasError={Boolean(dateError)}
          aria-invalid={Boolean(dateError)}
          aria-describedby={dateError ? "target-date-error" : undefined}
          onChange={(event) => {
            setDate(event.target.value);
            setDateError(null);
          }}
        />
      </div>
      {hasRequestFailed && (
        <SaveFailedMessage message='The target was not saved. Your changes are still here. Check your connection, then try again.' />
      )}
      <SaveButton type='button' disabled={isBusy} onClick={save}>
        Save target
      </SaveButton>
    </>
  );
}
