import { Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { weightForPercent } from "../../../lifts/liftMaths";
import { LiftRecord } from "../../../types/lifts";
import { WorkoutPlan } from "../../../types/workoutPlans";
import { cx } from "../../../ui/cx";
import shared from "../../../ui/shared.module.css";
import { describePlan, findMaxForReps } from "../../Workout/workoutMaths";
import { readWorkoutProgress } from "../../Workout/workoutProgress";
import { describeResumeOffer, findResumeOffer } from "../../Workout/workoutResume";
import styles from "./WorkoutSection.module.css";

interface WorkoutSectionProps {
  liftId: string;
  records: LiftRecord[];
  plan: WorkoutPlan | null;
  hasPlanLoadFailed: boolean;
}

// The way into a workout, with the last plan so it can be repeated (LIV-K1).
// The weight follows today's max, so it is worked out here, not stored (LIV-K2).
export default function WorkoutSection({ liftId, records, plan, hasPlanLoadFailed }: WorkoutSectionProps) {
  const basis = plan ? findMaxForReps(records, plan.reps) : null;
  const todayWeight = plan && basis ? weightForPercent(basis.max, plan.percent) : 0;

  // A workout left part-way is offered here too, so leaving by Back or the lift page hides nothing (CORE-04).
  const resumeOffer = useMemo(
    () => findResumeOffer(readWorkoutProgress(liftId), records, Date.now()),
    [liftId, records]
  );

  const description = resumeOffer
    ? `A workout is in progress: ${describeResumeOffer(resumeOffer)}.`
    : hasPlanLoadFailed
      ? "We could not load your last workout. You can still start one."
      : plan
        ? `Last time: ${describePlan(plan)}${todayWeight > 0 ? ` Today that is ${todayWeight} kg.` : ""}`
        : "Plan your sets, reps and rest, then log each set as you go.";

  return (
    <section aria-labelledby='workout'>
      <h2 id='workout' className={shared.heading}>
        Workout
      </h2>
      <p className={cx(shared.muted, styles.text)}>{description}</p>
      {/* The carry-on screen has "Start again", so one way in is enough here. */}
      <Link
        to='/lift/$liftId/workout'
        params={{ liftId }}
        search={resumeOffer ? { carryOn: true } : {}}
        className={cx(shared.button, resumeOffer ? shared.primaryButton : shared.outlineButton, styles.start)}
      >
        {resumeOffer ? `Carry on with set ${resumeOffer.setNumber}` : "Start workout"}
      </Link>
    </section>
  );
}
