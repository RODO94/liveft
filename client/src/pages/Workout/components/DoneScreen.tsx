import { Link } from "@tanstack/react-router";
import { ReactNode } from "react";
import { describeCelebration, formatReps } from "../../../lifts/liftMaths";
import { WorkoutPlan } from "../../../types/workoutPlans";
import CelebrationRing from "../../../ui/CelebrationRing/CelebrationRing";
import { cx } from "../../../ui/cx";
import shared from "../../../ui/shared.module.css";
import StepLayout, { StepHeading } from "../../Log/components/StepLayout";
import { describePlan, formatSets } from "../workoutMaths";
import { WorkoutSet } from "../workoutTypes";
import styles from "./DoneScreen.module.css";

interface DoneScreenProps {
  liftId: string;
  liftName: string;
  sets: WorkoutSet[];
  plan: WorkoutPlan;
  isPlanSaved: boolean;
  notice: ReactNode;
}

// What was logged, with the heaviest new max in gold (LIV-A2). An ordinary
// set gets no border (LIV-A5).
export default function DoneScreen({ liftId, liftName, sets, plan, isPlanSaved, notice }: DoneScreenProps) {
  const totalReps = sets.reduce((total, set) => total + set.reps, 0);
  const bestMax = sets
    .filter((set) => set.celebration?.kind === "max")
    .sort((a, b) => b.weight - a.weight)[0];

  return (
    <StepLayout
      header={
        <>
          <StepHeading documentTitle='Workout done'>Workout done</StepHeading>
          <p className={cx(shared.muted, styles.summary)}>
            {`${formatSets(sets.length)}, ${formatReps(totalReps)} logged to your ${liftName.toLowerCase()} records`}
          </p>
        </>
      }
      footer={
        <>
          {notice}
          <Link
            to='/lift/$liftId'
            params={{ liftId }}
            className={cx(shared.button, shared.primaryButton, shared.fullWidth)}
          >
            {`Back to ${liftName.toLowerCase()}`}
          </Link>
        </>
      }
    >
      <main className={styles.main}>
        {bestMax?.celebration && (
          <div className={styles.max}>
            <CelebrationRing kind='max' />
            <p className={styles.maxTitle}>
              {`New max for ${formatReps(bestMax.reps)}: ${bestMax.weight} kg`}
            </p>
            <p className={shared.muted}>{describeCelebration(bestMax.celebration)}</p>
          </div>
        )}
        <section aria-labelledby='sets-logged'>
          <h2 id='sets-logged' className={shared.heading}>
            Sets logged
          </h2>
          <ul className={styles.list}>
            {sets.map((set) => (
              <li key={set.recordId} className={styles.row}>
                <span className={styles.label}>{`Set ${set.setNumber}`}</span>
                <span className={styles.weight}>{`${set.weight} kg`}</span>
                <span className={styles.flag}>{set.celebration?.kind === "max" ? "Max" : ""}</span>
                <span className={styles.reps}>{formatReps(set.reps)}</span>
              </li>
            ))}
          </ul>
        </section>
        <p className={shared.muted}>
          {isPlanSaved
            ? `Saved for next time: ${describePlan(plan)}`
            : "This plan could not be saved for next time. Your sets are logged."}
        </p>
      </main>
    </StepLayout>
  );
}
