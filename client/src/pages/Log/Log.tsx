import { useNavigate, useRouter, useRouterState, useSearch } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  LiftFilter,
  readLiftFilter,
  writeLiftFilter,
} from "../../lifts/LiftFilters/filterLifts";
import { LiftArea } from "../../lifts/liftAreas";
import { newestFirst } from "../../lifts/liftMaths";
import { useLiftStore } from "../../store/liftStore";
import { Lift, LiftRecord } from "../../types/lifts";
import { cx } from "../../ui/cx";
import shared from "../../ui/shared.module.css";
import LoggedStep from "./components/LoggedStep";
import NewLift from "./components/NewLift";
import PickLift from "./components/PickLift";
import SetStep from "./components/SetStep";
import StepLayout, { BackToAllLifts, StepHeading } from "./components/StepLayout";
import { LogSearch, LogStepName } from "./logSteps";
import { LogLift, LogResult } from "./logTypes";
import { buildPickRows } from "./pickRows";
import styles from "./Log.module.css";

type Step =
  | { name: "pick" }
  | { name: "new"; typedName: string; typedArea?: LiftArea; typedCompound: boolean }
  | {
      name: "set";
      lift: LogLift;
      cameFromNew: boolean;
      weight: string;
      reps: string;
    }
  | { name: "done"; lift: LogLift; logged: LogResult };

const existingLift = (lift: Lift): LogLift => ({ ...lift, isNew: false });

// Reads the step from the URL. A URL that no longer makes sense, such as a
// lift that has gone, shows "Which lift?".
const findStep = (
  search: LogSearch,
  logged: LogResult | undefined,
  ownLifts: Lift[],
  lastSetFor: (liftId: string) => LiftRecord | undefined,
  newLiftId: string
): Step => {
  const ownLift = ownLifts.find((lift) => lift.id === search.lift);
  if (search.step === "new") {
    return {
      name: "new",
      typedName: search.name ?? "",
      typedArea: search.area,
      typedCompound: Boolean(search.isCompound),
    };
  }
  // A new lift needs a name and a main area (LIV-L4, LIV-F1).
  const newLift = !ownLift && search.name && search.area
    ? { name: search.name, area: search.area, isCompound: Boolean(search.isCompound) }
    : null;
  if (search.step === "set" && (ownLift || newLift)) {
    const lift = ownLift
      ? existingLift(ownLift)
      : { id: newLiftId, ...newLift!, isNew: true };
    // LIV-L2: start from the last set for that lift.
    const last = lastSetFor(lift.id);
    return {
      name: "set",
      lift,
      cameFromNew: !ownLift,
      weight: search.weight ?? (last ? String(last.weight) : ""),
      reps: search.reps ?? (last?.reps ? String(last.reps) : ""),
    };
  }
  if (search.step === "done" && ownLift && logged) {
    return { name: "done", lift: existingLift(ownLift), logged };
  }
  return { name: "pick" };
};

// Log a set: which lift, weight and reps, confirmation (LIV-L1). A lift named
// here has its own name and area step and is saved with its first set.
// Each step is a history entry, so Back and Forward move one step (NAV-08).
// The filters from "All lifts" go with every step and back (LIV-F8).
export default function Log() {
  const { ownLifts, usersLifts, hasLoadFailed, loadLogPage } = useLiftStore();
  const search = useSearch({ from: "/log" });
  const { logged, stepBefore } = useRouterState({
    select: (state) => state.location.state,
  });
  const navigate = useNavigate({ from: "/log" });
  const router = useRouter();
  const [isRetrying, setIsRetrying] = useState(false);

  const rows = useMemo(
    () => buildPickRows(ownLifts, usersLifts),
    [ownLifts, usersLifts]
  );
  // A new lift's id is made here and sent with its first set (LIV-L4).
  const newLiftName = search.name;
  const newLiftId = useMemo(() => newLiftName && crypto.randomUUID(), [newLiftName]) || "";

  const recordsFor = (liftId: string) =>
    newestFirst(usersLifts.filter((record) => record.liftId === liftId));
  const filter = readLiftFilter(search);
  const withFilter = (next: LogSearch): LogSearch => ({
    ...next,
    ...writeLiftFilter(filter),
  });
  const step = findStep(
    search,
    logged,
    ownLifts,
    (liftId) => recordsFor(liftId)[0],
    newLiftId
  );

  // Moves forward to a later step, as a new history entry. The page
  // transition's direction comes from the steps' order (LIV-A1).
  const pushStep = (next: LogSearch) =>
    navigate({ search: withFilter(next), state: { stepBefore: step.name } });

  // Swaps this history entry for another step, so Back skips the step being
  // left. Used after logging, so Back never offers the same set again.
  const replaceStep = (next: LogSearch, nextLogged?: LogResult) =>
    navigate({
      search: withFilter(next),
      replace: true,
      state: { stepBefore, logged: nextLogged },
    });

  // Keeps what is typed in this history entry, so Back then Forward, or a
  // reload, brings it back (NAV-13). No transition: the step is the same.
  const keepTyped = (typed: LogSearch) => {
    const isSame = Object.entries(typed).every(
      ([key, value]) => search[key as keyof LogSearch] === value
    );
    if (isSame) return Promise.resolve();
    return navigate({
      search: { ...search, ...typed },
      replace: true,
      state: { stepBefore, logged },
      viewTransition: false,
      resetScroll: false,
    });
  };

  // Filters apply at once and stay in this history entry (LIV-F7, LIV-F8).
  const changeFilter = (next: LiftFilter) =>
    navigate({
      search: { ...search, ...writeLiftFilter(next) },
      replace: true,
      state: { stepBefore, logged },
      viewTransition: false,
      resetScroll: false,
    });

  // An in-app Back button goes back through history when the entry before
  // is the step it names, so the phone's Forward still works. Otherwise,
  // such as after a reload of a shared link, it replaces this entry (NAV-14).
  const backTo = (target: LogStepName, next: LogSearch) => {
    if (stepBefore === target && router.history.canGoBack()) {
      router.history.back();
    } else {
      replaceStep(next);
    }
  };

  if (hasLoadFailed) {
    return (
      <div className={styles.page} data-theme='red' data-surface='gradient'>
        <StepLayout
          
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
          filter={filter}
          onFilterChange={changeFilter}
          onPick={(lift) => pushStep({ step: "set", lift: lift.id })}
          onNew={() => pushStep({ step: "new" })}
        />
      )}
      {step.name === "new" && (
        <NewLift
          initialName={step.typedName}
          initialArea={step.typedArea}
          initialCompound={step.typedCompound}
          ownLifts={ownLifts}
          onBack={() => backTo("pick", {})}
          onContinue={async (typed) => {
            const named = { name: typed.name, area: typed.area, isCompound: typed.isCompound || undefined };
            await keepTyped(named);
            pushStep({ step: "set", ...named });
          }}
          onPickMatch={(lift) => pushStep({ step: "set", lift: lift.id })}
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
          onTyped={(weight, reps) => keepTyped({ weight, reps })}
          onBack={() =>
            step.cameFromNew
              ? backTo("new", {
                  step: "new",
                  name: step.lift.name,
                  area: step.lift.area,
                  isCompound: step.lift.isCompound || undefined,
                })
              : backTo("pick", {})
          }
          onLogged={(result) =>
            replaceStep({ step: "done", lift: step.lift.id }, result)
          }
        />
      )}
      {step.name === "done" && (
        <LoggedStep
          lift={step.lift}
          logged={step.logged}
          onPickAnother={() => backTo("pick", {})}
          onLogAnother={() => replaceStep({ step: "set", lift: step.lift.id })}
          // Undo on a new lift's first set removes the lift too, so go back to
          // its name. If something else now uses the lift it stays (LIV-L5).
          onUndone={(isLiftRemoved) =>
            isLiftRemoved
              ? replaceStep({
                  step: "new",
                  name: step.lift.name,
                  area: step.lift.area,
                  isCompound: step.lift.isCompound || undefined,
                })
              : replaceStep({
                  step: "set",
                  lift: step.lift.id,
                  weight: String(step.logged.weight),
                  reps: String(step.logged.reps),
                })
          }
        />
      )}
    </div>
  );
}
