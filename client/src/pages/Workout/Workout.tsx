import { Link, useNavigate, useParams, useSearch } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { findCelebration, formatReps, newestFirst } from "../../lifts/liftMaths";
import { useLiftStore } from "../../store/liftStore";
import { WorkoutPlan } from "../../types/workoutPlans";
import { cx } from "../../ui/cx";
import { PageDirection, startPageTransition } from "../../ui/pageTransition";
import shared from "../../ui/shared.module.css";
import DoneScreen from "./components/DoneScreen";
import PlanScreen from "./components/PlanScreen";
import RestOverScreen from "./components/RestOverScreen";
import RestScreen from "./components/RestScreen";
import ResumeScreen from "./components/ResumeScreen";
import SetScreen from "./components/SetScreen";
import WorkoutNotice from "./components/WorkoutNotice";
import { useRestTimer } from "./useRestTimer";
import { useScreenWakeLock } from "./useScreenWakeLock";
import { DEFAULT_PLAN } from "./workoutMaths";
import { forgetWorkoutProgress, readWorkoutProgress, saveWorkoutProgress } from "./workoutProgress";
import { buildWorkoutProgress, findResumeOffer, ResumeOffer } from "./workoutResume";
import { WorkoutNoticeMessage, WorkoutSet } from "./workoutTypes";
import styles from "./Workout.module.css";

type Screen = "plan" | "set" | "rest" | "over" | "done";

// Buzzes the phone when a rest ends, where the phone can (LIV-K3).
const signalRestOver = (): void => {
  navigator.vibrate?.([200, 100, 200]);
};

// A workout for one lift: plan, then each set and its rest, then a summary.
// Every set is logged as it is done, as an ordinary record (LIV-K1).
export default function Workout() {
  const { liftId } = useParams({ from: "/lift/$liftId_/workout" });
  const { carryOn: isCarryOnRequested } = useSearch({ from: "/lift/$liftId_/workout" });
  const navigate = useNavigate();
  const {
    recordsForOneLift,
    currentLift,
    workoutPlan,
    hasLoadFailed,
    logRecord,
    undoLoggedRecord,
    saveWorkoutPlan,
  } = useLiftStore();
  const records = useMemo(() => newestFirst(recordsForOneLift), [recordsForOneLift]);
  const liftName = currentLift?.name ?? "";

  const [screen, setScreen] = useState<Screen>("plan");
  const [plan, setPlan] = useState<WorkoutPlan>(workoutPlan ?? DEFAULT_PLAN);
  const [isPlanSaved, setIsPlanSaved] = useState(true);
  // What the next set fills in: the plan, then the last set logged (LIV-L2).
  const [nextSet, setNextSet] = useState({ weight: "", reps: "" });
  const [setNumber, setSetNumber] = useState(1);
  const [loggedSets, setLoggedSets] = useState<WorkoutSet[]>([]);
  const [notice, setNotice] = useState<WorkoutNoticeMessage | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [hasLogFailed, setHasLogFailed] = useState(false);

  // Progress saved by an earlier visit, read once on entry (CORE-04). Asking
  // again later would offer what this visit has just saved.
  const [resumeOffer] = useState(() => findResumeOffer(readWorkoutProgress(liftId), records, Date.now()));
  const [isResumeAnswered, setIsResumeAnswered] = useState(false);

  const goTo = useCallback(
    (next: Screen, direction: PageDirection = "forward") =>
      startPageTransition(direction, () => setScreen(next)),
    []
  );

  const timer = useRestTimer(() => {
    signalRestOver();
    setNotice(null);
    goTo("over");
  });
  useScreenWakeLock(screen === "set" || screen === "rest" || screen === "over");

  // Keeps progress saved as the workout changes, so leaving it loses nothing.
  // The plan screen is left alone: it is where a saved workout is first offered.
  useEffect(() => {
    if (screen === "plan") return;
    const progress = buildWorkoutProgress({
      screen,
      plan,
      setNumber,
      loggedSets,
      nextSet,
      rest: timer.rest,
      now: Date.now(),
    });
    if (progress) saveWorkoutProgress(liftId, progress);
    else forgetWorkoutProgress(liftId);
  }, [liftId, screen, plan, setNumber, loggedSets, nextSet, timer.rest]);

  const carryOn = (offer: ResumeOffer) => {
    setPlan(offer.plan);
    setSetNumber(offer.setNumber);
    setLoggedSets(offer.loggedSets);
    setNextSet(offer.nextSet);
    setNotice(null);
    setIsResumeAnswered(true);
    timer.restoreRest(offer.rest);
    goTo(offer.rest.kind === "none" ? "set" : "rest");
  };

  // Arriving from the lift page's "Carry on" link already answers the question,
  // so asking again would be the same question twice (CORE-05). The flag is then
  // stripped, so a reload asks.
  const isCarryingOnAtOnce = Boolean(isCarryOnRequested && resumeOffer && !isResumeAnswered);
  useEffect(() => {
    if (!isCarryOnRequested) return;
    if (isCarryingOnAtOnce && resumeOffer) carryOn(resumeOffer);
    navigate({ to: ".", search: {}, replace: true });
    // Runs once on arrival, with the offer read then.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startAgain = () => {
    forgetWorkoutProgress(liftId);
    setIsResumeAnswered(true);
  };

  const startSet = () => {
    timer.stopRest();
    setNotice(null);
    goTo("set");
  };

  const start = async (startingPlan: WorkoutPlan, weight: number) => {
    setPlan(startingPlan);
    setNextSet({ weight: String(weight), reps: String(startingPlan.reps) });
    setSetNumber(1);
    setLoggedSets([]);
    setHasLogFailed(false);
    setNotice(null);
    goTo("set");
    // Saving is for next time, so a failure does not stop the workout.
    setIsPlanSaved(await saveWorkoutPlan(liftId, startingPlan));
  };

  const logSet = async ({ weight, reps }: { weight: number; reps: number }) => {
    setIsBusy(true);
    setHasLogFailed(false);
    const celebration = findCelebration(records, weight, reps);
    const recordId = await logRecord(liftId, { weight, reps });
    setIsBusy(false);
    if (!recordId) {
      setHasLogFailed(true);
      return;
    }

    const logged: WorkoutSet = { setNumber, recordId, weight, reps, celebration };
    setLoggedSets([...loggedSets, logged]);
    setNextSet({ weight: String(weight), reps: String(reps) });
    setNotice({
      text:
        celebration?.kind === "max"
          ? `New max for ${formatReps(reps)}: ${weight} kg`
          : `Set ${setNumber} logged: ${weight} kg for ${formatReps(reps)}`,
      canUndo: true,
    });

    if (setNumber >= plan.sets) {
      goTo("done");
      return;
    }
    setSetNumber(setNumber + 1);
    timer.startRest(plan.restSeconds);
    goTo("rest");
  };

  // Undo the last set (LIV-L5): delete its record and do that set again.
  const undoLastSet = async () => {
    const last = loggedSets[loggedSets.length - 1];
    if (!last) return;
    setIsBusy(true);
    const { isUndone } = await undoLoggedRecord(liftId, last.recordId, false);
    setIsBusy(false);
    if (!isUndone) {
      setNotice({ text: "Could not undo. Check your connection, then try again.", canUndo: true });
      return;
    }
    timer.stopRest();
    setLoggedSets(loggedSets.slice(0, -1));
    setSetNumber(last.setNumber);
    setNextSet({ weight: String(last.weight), reps: String(last.reps) });
    setNotice({ text: `Set ${last.setNumber} removed`, canUndo: false });
    goTo("set", "back");
  };

  // Ending keeps the sets already logged. With none, it is back to the plan.
  const end = () => {
    timer.stopRest();
    if (!loggedSets.length) forgetWorkoutProgress(liftId);
    setNotice(null);
    goTo(loggedSets.length ? "done" : "plan", loggedSets.length ? "forward" : "back");
  };

  if (hasLoadFailed || !currentLift) {
    return (
      <div className={styles.page} data-theme='red' data-surface='gradient'>
        <section role='alert' className={styles.failed}>
          <h1 className={styles.failedTitle}>We could not load this lift</h1>
          <p className={shared.muted}>Nothing has been logged. Check your connection, then try again.</p>
          <Link
            to='/lift/$liftId'
            params={{ liftId }}
            className={cx(shared.button, shared.outlineButton, styles.failedLink)}
          >
            Back to the lift
          </Link>
        </section>
      </div>
    );
  }

  const noticeBar = (
    <WorkoutNotice
      notice={notice}
      isBusy={isBusy}
      onUndo={undoLastSet}
      onClose={() => setNotice(null)}
    />
  );

  return (
    <div className={styles.page} data-theme='red' data-surface='gradient'>
      {screen === "plan" && resumeOffer && !isResumeAnswered && !isCarryOnRequested && (
        <ResumeScreen
          liftId={liftId}
          liftName={liftName}
          offer={resumeOffer}
          onCarryOn={() => carryOn(resumeOffer)}
          onStartAgain={startAgain}
        />
      )}
      {screen === "plan" && !(resumeOffer && !isResumeAnswered) && !isCarryingOnAtOnce && (
        <PlanScreen
          liftId={liftId}
          liftName={liftName}
          records={records}
          initialPlan={plan}
          hasLastPlan={Boolean(workoutPlan)}
          notice={noticeBar}
          onStart={start}
        />
      )}
      {screen === "set" && (
        <SetScreen
          key={setNumber}
          liftName={liftName}
          setNumber={setNumber}
          totalSets={plan.sets}
          doneSets={loggedSets.map((set) => set.setNumber)}
          records={records}
          initialWeight={nextSet.weight}
          initialReps={nextSet.reps}
          isBusy={isBusy}
          hasFailed={hasLogFailed}
          notice={noticeBar}
          onLog={logSet}
          onEnd={end}
        />
      )}
      {screen === "rest" && (
        <RestScreen
          liftName={liftName}
          timer={timer}
          nextSet={setNumber}
          totalSets={plan.sets}
          nextWeight={nextSet.weight}
          nextReps={nextSet.reps}
          notice={noticeBar}
          onStartNow={startSet}
          onEnd={end}
        />
      )}
      {screen === "over" && (
        <RestOverScreen
          nextSet={setNumber}
          totalSets={plan.sets}
          nextWeight={nextSet.weight}
          nextReps={nextSet.reps}
          onStart={startSet}
        />
      )}
      {screen === "done" && (
        <DoneScreen
          liftId={liftId}
          liftName={liftName}
          sets={loggedSets}
          plan={plan}
          isPlanSaved={isPlanSaved}
          notice={noticeBar}
        />
      )}
    </div>
  );
}
