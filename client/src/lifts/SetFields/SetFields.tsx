import NumberField from "../../ui/NumberField/NumberField";
import { REPS_FIELD_ID, SetDraft, WEIGHT_FIELD_ID } from "./useSetDraft";

// The weight and reps inputs (LIV-W1, LIV-W4, LIV-M4), shared by every place
// a set is logged or edited.
export default function SetFields({
  draft,
  variant,
}: {
  draft: SetDraft;
  variant: "drawer" | "page";
}) {
  return (
    <>
      <NumberField
        id={WEIGHT_FIELD_ID}
        label='Weight in kg'
        value={draft.weight}
        error={draft.weightError}
        inputStep={0.25}
        buttonStep={2.5}
        inputMode='decimal'
        lessLabel='2.5 kg less'
        moreLabel='2.5 kg more'
        variant={variant}
        onChange={draft.setWeight}
      />
      <NumberField
        id={REPS_FIELD_ID}
        label='Reps'
        value={draft.reps}
        error={draft.repsError}
        inputStep={1}
        buttonStep={1}
        inputMode='numeric'
        lessLabel='1 rep fewer'
        moreLabel='1 rep more'
        variant={variant}
        onChange={draft.setReps}
      />
    </>
  );
}
