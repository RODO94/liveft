import Box from "@mui/material/Box";
import { useState } from "react";
import dayjs from "dayjs";
import { UserLiftTarget } from "../../../types/lifts";
import { useLiftStore } from "../../../store/liftStore";
import { findWeightError } from "../liftMaths";
import { colours, saveButtonSx } from "../styles";
import EditDrawer, { SaveFailedMessage } from "./EditDrawer";
import NumberField from "./NumberField";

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
      <Box>
        <Box component='label' htmlFor='target-date' sx={{ fontWeight: 600 }}>
          Target date
        </Box>
        {dateError && (
          <Box
            component='p'
            id='target-date-error'
            sx={{ m: 0, mt: 0.5, color: colours.error, fontWeight: 500 }}
          >
            {dateError}
          </Box>
        )}
        <Box
          component='input'
          id='target-date'
          type='date'
          value={date}
          aria-invalid={Boolean(dateError)}
          aria-describedby={dateError ? "target-date-error" : undefined}
          onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
            setDate(event.target.value);
            setDateError(null);
          }}
          sx={{
            display: "block",
            width: "100%",
            height: 56,
            boxSizing: "border-box",
            mt: 1,
            px: 2,
            border: `2px solid ${dateError ? colours.error : colours.inputEdge}`,
            borderRadius: 1,
            bgcolor: colours.text,
            color: colours.navy,
            font: "inherit",
            fontSize: 18,
            fontWeight: 500,
          }}
        />
      </Box>
      {hasRequestFailed && (
        <SaveFailedMessage message='The target was not saved. Your changes are still here. Check your connection, then try again.' />
      )}
      <Box
        component='button'
        type='button'
        disabled={isBusy}
        onClick={save}
        sx={saveButtonSx}
      >
        Save target
      </Box>
    </>
  );
}
