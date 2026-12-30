import { useState } from "react";
import LiftAutocomplete from "./LiftInput/LiftAutocomplete";
import { Lift, LiftRecord } from "../../../../types/lifts";
import { SetStateFunction } from "../../../../types/utils";
import InputLabel from "@mui/material/InputLabel";
import { addLiftToDatabase, checkMaxWeight } from "./utils";
import { addNewLiftRecord } from "../../../../requests/liftRecords";
import { checkLiftExits } from "../../../../requests/lifts";
import { slugify } from "../../../../utils";
import LiftModalBase from "../../../../ui/components/LiftModal/LiftModalBase";
import LiftModalHeader from "../../../../ui/components/LiftModal/LiftModalHeader";
import LiftModalActions from "../../../../ui/components/LiftModal/LiftModalActions";
import TextInput from "../../../../ui/components/TextInput";
import { useLiftStore } from "../../../../store/liftStore";
import dayjs from "dayjs";

export interface LiftInformationState
  extends Lift,
    Pick<LiftRecord, "weight" | "reps"> {}

const emptyLiftInformation: LiftInformationState = {
  id: "",
  name: "",
  slug: "",
  weight: 0,
  reps: 0,
};

export default function AddLiftModal({
  open,
  handleClose,
  lifts,
  initialLift,
}: {
  open: boolean;
  handleClose: SetStateFunction<boolean>;
  lifts: LiftRecord[] | null;
  initialLift?: Lift;
}) {
  const startingLiftInformation: LiftInformationState = {
    ...emptyLiftInformation,
    ...initialLift,
  };
  const [liftInformation, setLiftInformation] = useState<LiftInformationState>(
    startingLiftInformation
  );

  const { refreshStore, dismissNotice } = useLiftStore();

  const userId = window.sessionStorage.getItem("userId");

  if (!userId) return;

  const handleSubmit = async () => {
    // TODO: Add error handling
    if (!liftInformation) return;

    const { id, weight, reps, name } = liftInformation;

    if (!id || !weight) return;

    const doesNameExist = await checkLiftExits(slugify(name));
    const liftId = doesNameExist ? id : await addLiftToDatabase(name, id);
    if (!liftId) return;

    const { isMax } = checkMaxWeight(id, userId, weight, lifts);

    const newLiftToAdd: Pick<LiftRecord, "weight" | "date" | "reps" | "isMax"> =
      {
        weight: weight,
        date: dayjs(Date.now()).toString(),
        reps: reps || undefined,
        isMax: isMax,
      };

    await addNewLiftRecord(userId, liftId, newLiftToAdd);
    // A new set makes any earlier deletion final, so its Undo goes away.
    dismissNotice();
    // Refreshes the lift page's records too, so its empty state clears.
    await refreshStore(liftId);
    resetAndCloseDialog();
  };

  const resetAndCloseDialog = () => {
    setLiftInformation(startingLiftInformation);
    handleClose(false);
  };

  return (
    <>
      <LiftModalBase open={open} handleClose={handleClose}>
        <LiftModalHeader
          title='Add a new lift'
          subtitle='Fill in details of your lift'
        >
          <InputLabel htmlFor='lift-name' color='secondary'>
            Lift name
            <LiftAutocomplete
              value={liftInformation}
              setValue={setLiftInformation}
            />
          </InputLabel>
          <TextInput
            value={liftInformation?.weight}
            name="weight"
            onChange={(e) => {
              const raw = e.target.value;
              const parsed = parseFloat(raw);
              setLiftInformation({
                ...liftInformation,
                weight: parsed ?? 0,
              });
            }}
            label="Weight lifted in 'kg'"
            inputProps={{
              type: "number",
              inputProps: { step: "any", min: 0 },
            }}
          />
          <TextInput
            name='reps'
            value={liftInformation?.reps || 0}
            onChange={(e) =>
              setLiftInformation({
                ...liftInformation,
                reps: Number(e.target.value),
              })
            }
            label='Number of reps'
          
          />
        </LiftModalHeader>
        <LiftModalActions
          actions={{ add: handleSubmit, cancel: () => handleClose(false) }}
        />
      </LiftModalBase>
    </>
  );
}
