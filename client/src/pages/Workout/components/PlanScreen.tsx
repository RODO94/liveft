import { Link } from "@tanstack/react-router";
import { ReactNode, useState } from "react";
import { findWeightError, weightForPercent } from "../../../lifts/liftMaths";
import { LiftRecord } from "../../../types/lifts";
import { WorkoutPlan } from "../../../types/workoutPlans";
import { cx } from "../../../ui/cx";
import NumberField from "../../../ui/NumberField/NumberField";
import shared from "../../../ui/shared.module.css";
import WeightToLift from "../../Lifts/components/WeightToLift";
import StepLayout, { StepHeading } from "../../Log/components/StepLayout";
import {
  describeBasis,
  describeEstimate,
  findMaxForReps,
  formatRest,
  PLAN_LIMITS,
} from "../workoutMaths";
import styles from "./PlanScreen.module.css";

const SETS_ID = "plan-sets";
const REPS_ID = "plan-reps";
const WEIGHT_ID = "plan-weight";
const REST_STEP = PLAN_LIMITS.restSeconds.step;

interface PlanScreenProps {
  liftId: string;
  liftName: string;
  records: LiftRecord[];
  initialPlan: WorkoutPlan;
  hasLastPlan: boolean;
  notice: ReactNode;
  onStart: (plan: WorkoutPlan, weight: number) => void;
}

const findWholeError = (text: string, min: number, max: number, message: string) => {
  const value = Number(text);
  return Number.isInteger(value) && value >= min && value <= max ? null : message;
};

// Sets, reps, weight and rest. The weight is a percentage of the max for the
// chosen reps, and changes with them (LIV-M3, LIV-K2).
export default function PlanScreen({
  liftId,
  liftName,
  records,
  initialPlan,
  hasLastPlan,
  notice,
  onStart,
}: PlanScreenProps) {
  const [sets, setSets] = useState(String(initialPlan.sets));
  const [reps, setReps] = useState(String(initialPlan.reps));
  const [percent, setPercent] = useState(initialPlan.percent);
  const [restSeconds, setRestSeconds] = useState(initialPlan.restSeconds);
  const [typedWeight, setTypedWeight] = useState("");
  const [setsError, setSetsError] = useState<string | null>(null);
  const [repsError, setRepsError] = useState<string | null>(null);
  const [weightError, setWeightError] = useState<string | null>(null);

  const plannedReps = Number(reps);
  const basis =
    Number.isInteger(plannedReps) && plannedReps > 0 ? findMaxForReps(records, plannedReps) : null;
  // With no set that has reps there is no max to take a percentage of, so the
  // weight is typed instead (LIV-K2).
  const hasNoMax = findMaxForReps(records, 1) === null;
  const weight = basis ? weightForPercent(basis.max, percent) : 0;
  const estimate = basis ? describeEstimate(basis) : null;

  const start = () => {
    const nextSetsError = findWholeError(
      sets,
      PLAN_LIMITS.sets.min,
      PLAN_LIMITS.sets.max,
      `Enter a number of sets from ${PLAN_LIMITS.sets.min} to ${PLAN_LIMITS.sets.max}`
    );
    const nextRepsError = findWholeError(reps, PLAN_LIMITS.reps.min, PLAN_LIMITS.reps.max, "Enter how many reps, like 5");
    const nextWeightError = hasNoMax
      ? findWeightError(typedWeight)
      : weight > 0
        ? null
        : "Choose a percentage above 0";
    setSetsError(nextSetsError);
    setRepsError(nextRepsError);
    setWeightError(nextWeightError);
    const firstInvalid = nextSetsError ? SETS_ID : nextRepsError ? REPS_ID : nextWeightError ? WEIGHT_ID : null;
    if (firstInvalid) {
      document.getElementById(firstInvalid === WEIGHT_ID && !hasNoMax ? "percent" : firstInvalid)?.focus();
      return;
    }
    onStart(
      { sets: Number(sets), reps: plannedReps, percent, restSeconds },
      hasNoMax ? parseFloat(typedWeight) : weight
    );
  };

  return (
    <StepLayout
      header={
        <>
          <Link to='/lift/$liftId' params={{ liftId }} className={styles.back}>
            <svg aria-hidden='true' width='20' height='20' viewBox='0 0 20 20' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
              <path d='M12 4l-6 6 6 6' />
            </svg>
            {liftName}
          </Link>
          <StepHeading documentTitle={`${liftName} workout`}>{`${liftName} workout`}</StepHeading>
          <p className={cx(shared.muted, styles.intro)}>
            {hasLastPlan
              ? "Filled in from your last workout."
              : "Choose your sets, reps and rest. You log each set as you go."}
          </p>
        </>
      }
      footer={
        <>
          {notice}
          <button type='button' className={cx(shared.button, shared.primaryButton)} onClick={start}>
            Start set 1
          </button>
        </>
      }
    >
      <main className={styles.main}>
        <NumberField
          id={SETS_ID}
          label='Sets'
          value={sets}
          error={setsError}
          inputStep={1}
          buttonStep={1}
          inputMode='numeric'
          lessLabel='1 set fewer'
          moreLabel='1 set more'
          variant='page'
          onChange={(value) => {
            setSets(value);
            setSetsError(null);
          }}
        />
        <NumberField
          id={REPS_ID}
          label='Reps in each set'
          value={reps}
          error={repsError}
          inputStep={1}
          buttonStep={1}
          inputMode='numeric'
          lessLabel='1 rep fewer'
          moreLabel='1 rep more'
          variant='page'
          onChange={(value) => {
            setReps(value);
            setRepsError(null);
          }}
        />

        {hasNoMax ? (
          <div>
            <NumberField
              id={WEIGHT_ID}
              label='Weight in kg'
              value={typedWeight}
              error={weightError}
              inputStep={0.25}
              buttonStep={2.5}
              inputMode='decimal'
              lessLabel='2.5 kg less'
              moreLabel='2.5 kg more'
              variant='page'
              onChange={(value) => {
                setTypedWeight(value);
                setWeightError(null);
              }}
            />
            <p className={cx(shared.muted, styles.note)}>
              None of your sets have reps yet, so there is no max to work from.
            </p>
          </div>
        ) : basis ? (
          <div>
            <WeightToLift
              reps={basis.reps}
              maxWeight={basis.max}
              percent={percent}
              weight={weight}
              explanation={describeBasis(basis, percent)}
              onPercentChange={(next) => {
                setPercent(next);
                setWeightError(null);
              }}
            />
            {estimate && <p className={styles.estimate}>{estimate}</p>}
            {weightError && (
              <p role='alert' className={styles.error}>
                {weightError}
              </p>
            )}
          </div>
        ) : (
          <p className={shared.muted}>Enter your reps to see the weight.</p>
        )}

        <div>
          <span id='plan-rest' className={styles.label}>
            Rest between sets
          </span>
          <div className={styles.restRow}>
            <output aria-labelledby='plan-rest' className={styles.restValue}>
              {formatRest(restSeconds)}
            </output>
            <button
              type='button'
              className={cx(shared.button, shared.outlineButton, styles.restStep)}
              aria-label={`${REST_STEP} seconds less rest`}
              onClick={() => setRestSeconds((rest) => Math.max(PLAN_LIMITS.restSeconds.min, rest - REST_STEP))}
            >
              −
            </button>
            <button
              type='button'
              className={cx(shared.button, shared.outlineButton, styles.restStep)}
              aria-label={`${REST_STEP} seconds more rest`}
              onClick={() => setRestSeconds((rest) => Math.min(PLAN_LIMITS.restSeconds.max, rest + REST_STEP))}
            >
              +
            </button>
          </div>
        </div>
      </main>
    </StepLayout>
  );
}
