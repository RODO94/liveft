import { useNavigate, useParams } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useLiftStore } from "../../store/liftStore";
import DeleteLiftDrawer from "./components/DeleteLiftDrawer";
import LiftHeader from "./components/LiftHeader";
import LiftNotice from "./components/LiftNotice";
import LoadFailed from "./components/LoadFailed";
import MaxByReps from "./components/MaxByReps";
import NoLiftRecords from "./components/NoLiftRecords";
import ProgressChart from "./components/ProgressChart";
import RecentLifts from "./components/RecentLifts";
import SetDrawer, { SetDrawerSession } from "./components/SetDrawer";
import TargetDrawer from "./components/TargetDrawer";
import TargetSection from "./components/TargetSection";
import WeightToLift from "./components/WeightToLift";
import WorkoutSection from "./components/WorkoutSection";
import {
  findMonthlyBests,
  findRepMaxes,
  formatReps,
  newestFirst,
  weightForPercent,
} from "../../lifts/liftMaths";
import { cx } from "../../ui/cx";
import shared from "../../ui/shared.module.css";
import styles from "./Lifts.module.css";

export default function Lifts() {
  const { liftId } = useParams({ from: "/lift/$liftId" });
  const [isLogOpen, setIsLogOpen] = useState(false);
  const [logSession, setLogSession] = useState<SetDrawerSession | null>(null);
  const [percent, setPercent] = useState(80);
  const [isTargetOpen, setIsTargetOpen] = useState(false);
  const [pickedReps, setPickedReps] = useState<number | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const navigate = useNavigate();

  const {
    recordsForOneLift,
    currentLift,
    currentTarget,
    hasTargetLoadFailed,
    workoutPlan,
    hasWorkoutPlanLoadFailed,
    hasLoadFailed,
    dismissNotice,
    celebration,
  } = useLiftStore();

  // Undo belongs to this page; leaving it makes the deletion final.
  useEffect(() => dismissNotice, [dismissNotice]);

  const records = useMemo(
    () => newestFirst(recordsForOneLift),
    [recordsForOneLift]
  );
  const repMaxes = useMemo(() => findRepMaxes(records), [records]);

  const liftName = currentLift?.name ?? records[0]?.liftName ?? "";
  const hasRecords = records.length > 0;
  const heaviestWeight = Math.max(0, ...records.map((record) => record.weight));

  // Start on the reps of the latest set, or the lowest reps with a max.
  const latestReps = records[0]?.reps;
  const selectedMax =
    repMaxes.find((repMax) => repMax.reps === pickedReps) ??
    repMaxes.find((repMax) => repMax.reps === latestReps) ??
    repMaxes[0];

  const todayWeight = selectedMax
    ? weightForPercent(selectedMax.record.weight, percent)
    : 0;
  const logLabel =
    selectedMax && todayWeight > 0
      ? `Log ${todayWeight} kg for ${formatReps(selectedMax.reps)}`
      : `Log ${liftName.toLowerCase()}`;

  // LIV-L2: the log drawer opens with today's weight and the chosen reps.
  const openLogDrawer = () => {
    if (!currentLift) return;
    setLogSession({
      mode: "log",
      liftId: currentLift.id,
      liftName,
      existingRecords: records,
      initialWeight: todayWeight > 0 ? String(todayWeight) : "",
      initialReps: selectedMax ? String(selectedMax.reps) : "",
    });
    setIsLogOpen(true);
  };

  return (
    <main className={styles.page}>
      <div className={styles.scroller}>
        <LiftHeader liftName={liftName || "Lift"} />
        {hasLoadFailed ? (
          <LoadFailed liftId={liftId} liftName={liftName} />
        ) : !hasRecords ? (
          <NoLiftRecords liftName={liftName} />
        ) : (
          <div className={styles.sections}>
            {selectedMax ? (
              <>
                <MaxByReps
                  repMaxes={repMaxes}
                  selectedReps={selectedMax.reps}
                  onSelect={setPickedReps}
                  celebration={celebration}
                />
                <WeightToLift
                  reps={selectedMax.reps}
                  maxWeight={selectedMax.record.weight}
                  percent={percent}
                  weight={todayWeight}
                  onPercentChange={setPercent}
                />
                <WorkoutSection
                  liftId={liftId}
                  records={records}
                  plan={workoutPlan}
                  hasPlanLoadFailed={hasWorkoutPlanLoadFailed}
                />
                <ProgressChart
                  reps={selectedMax.reps}
                  liftName={liftName}
                  monthlyBests={findMonthlyBests(records, selectedMax.reps)}
                />
              </>
            ) : (
              <>
                {/* LIV-M4: older sets without reps are kept but do not count towards a max. */}
                <p className={shared.muted}>
                  None of your sets have reps yet. Log a set with reps to see your
                  max by reps.
                </p>
                <WorkoutSection
                  liftId={liftId}
                  records={records}
                  plan={workoutPlan}
                  hasPlanLoadFailed={hasWorkoutPlanLoadFailed}
                />
              </>
            )}
            <TargetSection
              liftName={liftName}
              target={currentTarget}
              hasTargetLoadFailed={hasTargetLoadFailed}
              heaviestWeight={heaviestWeight}
              onChange={() => setIsTargetOpen(true)}
            />
            <RecentLifts
              liftName={liftName}
              records={records}
              repMaxes={repMaxes}
            />
          </div>
        )}
        {currentLift && !hasLoadFailed && (
          <div className={styles.deleteRow}>
            {/* LAY-11, LIV-L7: red fill and a bin, so it cannot be mistaken
                for "Set a target" even in greyscale (CORE-02). */}
            <button
              type='button'
              className={cx(shared.button, styles.deleteButton)}
              onClick={() => setIsDeleteOpen(true)}
            >
              <svg
                aria-hidden='true'
                width='20'
                height='20'
                viewBox='0 0 20 20'
                fill='none'
                stroke='currentColor'
                strokeWidth='2'
                strokeLinecap='round'
                strokeLinejoin='round'
              >
                <path d='M3 5h14M8 5V3h4v2M5 5l1 12h8l1-12M8.5 8.5v5.5M11.5 8.5v5.5' />
              </svg>
              {`Delete ${liftName.toLowerCase()}`}
            </button>
          </div>
        )}
      </div>

      <div>
        <LiftNotice />
        {currentLift && !hasLoadFailed && (
          <div className={styles.footer}>
            <button
              type='button'
              className={cx(shared.button, shared.primaryButton)}
              onClick={openLogDrawer}
            >
              {logLabel}
            </button>
          </div>
        )}
      </div>

      {currentLift && (
        <>
          <SetDrawer
            session={logSession}
            open={isLogOpen}
            onClose={() => setIsLogOpen(false)}
            onExited={() => setLogSession(null)}
            onLogged={setPickedReps}
          />
          <TargetDrawer
            liftId={currentLift.id}
            liftName={liftName}
            target={currentTarget}
            open={isTargetOpen}
            onClose={() => setIsTargetOpen(false)}
          />
          <DeleteLiftDrawer
            lift={currentLift}
            setCount={records.length}
            hasTarget={Boolean(currentTarget)}
            open={isDeleteOpen}
            onClose={() => setIsDeleteOpen(false)}
            onDeleted={() => navigate({ to: "/home" })}
          />
        </>
      )}
    </main>
  );
}
