import { useMemo, useState } from "react";
import { newestFirst } from "../../lifts/liftMaths";
import { useLiftStore } from "../../store/liftStore";
import { Lift } from "../../types/lifts";
import { cx } from "../../ui/cx";
import shared from "../../ui/shared.module.css";
import LoggedStep from "./components/LoggedStep";
import NewLift from "./components/NewLift";
import PickLift from "./components/PickLift";
import SetStep from "./components/SetStep";
import StepLayout, { BackToAllLifts, StepHeading } from "./components/StepLayout";
import { LogLift, LogResult } from "./logTypes";
import { buildPickRows } from "./pickRows";
import styles from "./Log.module.css";

type Step =
  | { name: "pick" }
  | { name: "new"; typedName: string }
  | {
      name: "set";
      lift: LogLift;
      cameFromNew: boolean;
      weight: string;
      reps: string;
    }
  | { name: "done"; lift: LogLift; logged: LogResult };

const existingLift = (lift: Lift): LogLift => ({ ...lift, isNew: false });

// Log a set: which lift, weight and reps, confirmation (LIV-L1). A new lift
// has its own name step and is saved only with its first set (LIV-L4).
export default function Log() {
  const { allLifts, usersLifts, hasLoadFailed, loadLogPage } = useLiftStore();
  const [step, setStep] = useState<Step>({ name: "pick" });
  const [direction, setDirection] = useState<"over" | "back">("over");
  const [isRetrying, setIsRetrying] = useState(false);

  const rows = useMemo(
    () => buildPickRows(allLifts, usersLifts),
    [allLifts, usersLifts]
  );

  const goTo = (next: Step, nextDirection: "over" | "back" = "over") => {
    setDirection(nextDirection);
    setStep(next);
  };

  const recordsFor = (liftId: string) =>
    newestFirst(usersLifts.filter((record) => record.liftId === liftId));

  // LIV-L2: start from the last set for that lift.
  const openSet = (lift: LogLift, cameFromNew: boolean, nextDirection: "over" | "back" = "over") => {
    const last = recordsFor(lift.id)[0];
    goTo(
      {
        name: "set",
        lift,
        cameFromNew,
        weight: last ? String(last.weight) : "",
        reps: last?.reps ? String(last.reps) : "",
      },
      nextDirection
    );
  };

  if (hasLoadFailed) {
    return (
      <div className={styles.page} data-theme='red' data-surface='gradient'>
        <StepLayout
          direction='over'
          header={
            <>
              <BackToAllLifts />
              <StepHeading documentTitle='Which lift?'>Which lift?</StepHeading>
            </>
          }
        >
          <section role='alert' className={styles.failed}>
            <h2 className={shared.heading}>We could not load your lifts</h2>
            <p className={cx(shared.muted, styles.failedText)}>
              Nothing has been deleted. Check your connection, then try again.
            </p>
            <button
              type='button'
              className={cx(shared.button, shared.primaryButton, styles.retry)}
              disabled={isRetrying}
              onClick={async () => {
                setIsRetrying(true);
                await loadLogPage();
                setIsRetrying(false);
              }}
            >
              {isRetrying ? "Trying again…" : "Try again"}
            </button>
          </section>
        </StepLayout>
      </div>
    );
  }

  return (
    <div className={styles.page} data-theme='red' data-surface='gradient'>
      {step.name === "pick" && (
        <PickLift
          rows={rows}
          direction={direction}
          onPick={(lift) => openSet(existingLift(lift), false)}
          onNew={() => goTo({ name: "new", typedName: "" })}
        />
      )}
      {step.name === "new" && (
        <NewLift
          initialName={step.typedName}
          allLifts={allLifts}
          direction={direction}
          onBack={() => goTo({ name: "pick" }, "back")}
          onContinue={(name) =>
            openSet({ id: crypto.randomUUID(), name, isNew: true }, true)
          }
          onPickMatch={(lift) => openSet(existingLift(lift), false)}
        />
      )}
      {step.name === "set" && (
        <SetStep
          key={step.lift.id}
          lift={step.lift}
          records={recordsFor(step.lift.id)}
          initialWeight={step.weight}
          initialReps={step.reps}
          cameFromNew={step.cameFromNew}
          direction={direction}
          onBack={() =>
            step.cameFromNew
              ? goTo({ name: "new", typedName: step.lift.name }, "back")
              : goTo({ name: "pick" }, "back")
          }
          onLogged={(logged) =>
            goTo({ name: "done", lift: { ...step.lift, isNew: false }, logged })
          }
        />
      )}
      {step.name === "done" && (
        <LoggedStep
          lift={step.lift}
          logged={step.logged}
          direction={direction}
          onPickAnother={() => goTo({ name: "pick" }, "back")}
          onLogAnother={() => openSet(step.lift, false, "back")}
          // Undo on a new lift's first set removes the lift too, so go back to
          // its name. If something else now uses the lift it stays (LIV-L5).
          onUndone={(isLiftRemoved) =>
            isLiftRemoved
              ? goTo({ name: "new", typedName: step.lift.name }, "back")
              : goTo(
                  {
                    name: "set",
                    lift: { ...step.lift, isNew: false },
                    cameFromNew: false,
                    weight: String(step.logged.weight),
                    reps: String(step.logged.reps),
                  },
                  "back"
                )
          }
        />
      )}
    </div>
  );
}
