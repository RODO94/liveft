import { Link } from "@tanstack/react-router";
import { cx } from "../../../ui/cx";
import shared from "../../../ui/shared.module.css";
import StepLayout, { StepHeading } from "../../Log/components/StepLayout";
import { describePlan } from "../workoutMaths";
import { describeResumeOffer, ResumeOffer } from "../workoutResume";
import styles from "./ResumeScreen.module.css";

interface ResumeScreenProps {
  liftId: string;
  liftName: string;
  offer: ResumeOffer;
  onCarryOn: () => void;
  onStartAgain: () => void;
}

// Offered when a workout was left part-way (CORE-04). The sets already logged
// stay logged either way, so starting again loses nothing but the place.
export default function ResumeScreen({ liftId, liftName, offer, onCarryOn, onStartAgain }: ResumeScreenProps) {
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
        </>
      }
      footer={
        <>
          <button type='button' className={cx(shared.button, shared.primaryButton)} onClick={onCarryOn}>
            {`Carry on with set ${offer.setNumber}`}
          </button>
          <button type='button' className={cx(shared.button, shared.outlineButton)} onClick={onStartAgain}>
            Start again
          </button>
        </>
      }
    >
      <main className={styles.main}>
        <p className={styles.done}>{describeResumeOffer(offer)}</p>
        <p className={shared.muted}>{describePlan(offer.plan)}</p>
        <p className={shared.muted}>Starting again keeps the sets you logged.</p>
      </main>
    </StepLayout>
  );
}
