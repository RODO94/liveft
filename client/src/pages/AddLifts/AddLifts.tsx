import { getRouteApi, useNavigate, useRouter } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import AreaFields from "../../lifts/AreaFields/AreaFields";
import { formatAreaName, LiftArea } from "../../lifts/liftAreas";
import { useLiftStore } from "../../store/liftStore";
import { Lift } from "../../types/lifts";
import { cx } from "../../ui/cx";
import shared from "../../ui/shared.module.css";
import { slugify } from "../../utils";
import StepLayout, { BackToAllLifts, StepHeading } from "../Log/components/StepLayout";
import page from "../Log/Log.module.css";
import { COMMON_LIFTS, LiftChoice } from "./commonLifts";
import { checkTypedName, groupChoices, toChoiceKey } from "./groupChoices";
import styles from "./AddLifts.module.css";

const route = getRouteApi("/add-lifts");

const toLift = (choice: LiftChoice): Lift => ({
  id: crypto.randomUUID(),
  name: choice.name,
  slug: slugify(choice.name),
  area: choice.area,
  isCompound: choice.isCompound,
});

// LIV-F10: add several lifts at once, before logging any (LIV-L4). Tick
// them from a list grouped by area, or type a name and choose its area.
export default function AddLifts() {
  const haveLiftsLoaded = route.useLoaderData();
  const ownLifts = useLiftStore((state) => state.ownLifts);
  const addLifts = useLiftStore((state) => state.addLifts);
  const navigate = useNavigate();
  const router = useRouter();

  const [typed, setTyped] = useState<LiftChoice[]>([]);
  const [ticked, setTicked] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [area, setArea] = useState<LiftArea | null>(null);
  const [isCompound, setIsCompound] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);
  const [areaError, setAreaError] = useState<string | null>(null);
  const [typedStatus, setTypedStatus] = useState("");
  const [saveError, setSaveError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const groups = useMemo(
    () => groupChoices(COMMON_LIFTS, typed, ownLifts),
    [typed, ownLifts]
  );
  const rows = groups.flatMap((group) => group.rows);
  const chosen = rows.filter((row) => !row.isOwned && ticked.includes(row.key));

  const toggle = (key: string) =>
    setTicked((keys) => (keys.includes(key) ? keys.filter((k) => k !== key) : [...keys, key]));

  const addTyped = () => {
    const check = checkTypedName(name, rows, ownLifts);
    const nextNameError =
      check.result === "empty"
        ? "Enter the name of the lift"
        : check.result === "owned"
          ? `You already have ${check.name.toLowerCase()}`
          : null;
    const nextAreaError = check.result === "new" && !area ? "Choose the main area" : null;
    setNameError(nextNameError);
    setAreaError(nextAreaError);
    // ERR-07: focus the first field with an error.
    if (nextNameError) {
      document.getElementById("typed-name")?.focus();
      return;
    }
    if (check.result === "listed") {
      if (!ticked.includes(check.key)) toggle(check.key);
      setTypedStatus(`${name.trim()} is in the list under ${formatAreaName(check.area)}, and ticked`);
      setName("");
      return;
    }
    if (check.result !== "new" || !area) {
      document.querySelector<HTMLInputElement>("#typed-lift input[type=radio]")?.focus();
      return;
    }
    setTyped((list) => [...list, { name: check.name, area, isCompound }]);
    setTicked((keys) => [...keys, toChoiceKey(check.name)]);
    setTypedStatus(`${check.name} added to the list under ${formatAreaName(area)}, and ticked`);
    setName("");
    setArea(null);
    setIsCompound(false);
  };

  const save = async () => {
    if (!chosen.length) {
      setSaveError("Tick at least one lift to add");
      return;
    }
    setIsSaving(true);
    setSaveError("");
    const result = await addLifts(chosen.map(toLift));
    setIsSaving(false);
    if (result === "added") {
      // LIV-F10: afterwards clear the filters. The notice offers Undo.
      navigate({ to: "/home", search: {} });
      return;
    }
    // CORE-04: the ticks stay, so trying again loses nothing.
    setSaveError(
      result === "taken"
        ? "You already have one of these lifts. Nothing was added. Reload the page to see your list."
        : "We could not add your lifts. Nothing was added. Check your connection, then try again."
    );
  };

  const header = (
    <>
      <BackToAllLifts />
      <StepHeading documentTitle='Add lifts'>Add lifts</StepHeading>
    </>
  );

  if (!haveLiftsLoaded) {
    return (
      <div className={page.page} data-theme='red' data-surface='gradient'>
        <StepLayout header={header}>
          <section role='alert' className={page.failed}>
            <h2 className={shared.heading}>We could not load your lifts</h2>
            <p className={cx(shared.muted, page.failedText)}>
              They are needed to check what you have already. Check your connection,
              then try again.
            </p>
            <button
              type='button'
              className={cx(shared.button, shared.primaryButton, page.retry)}
              onClick={() => router.invalidate()}
            >
              Try again
            </button>
          </section>
        </StepLayout>
      </div>
    );
  }

  return (
    <div className={page.page} data-theme='red' data-surface='gradient'>
      <StepLayout
        header={header}
        footer={
          <>
            <p role='alert' className={styles.saveError}>
              {saveError}
            </p>
            <button
              type='button'
              className={cx(shared.button, shared.primaryButton)}
              disabled={isSaving}
              onClick={save}
            >
              {isSaving
                ? "Adding…"
                : chosen.length === 1
                  ? `Add ${chosen[0].name.toLowerCase()}`
                  : chosen.length
                    ? `Add ${chosen.length} lifts`
                    : "Add lifts"}
            </button>
          </>
        }
      >
        <main className={styles.main}>
          <p className={shared.muted}>
            Tick the lifts you do. You can log them later.{" "}
            <a href='#typed-lift' className={styles.skip}>
              Not in the list?
            </a>
          </p>

          {groups.map((group) => (
            <fieldset key={group.area} className={styles.group}>
              <legend className={styles.legend}>{formatAreaName(group.area)}</legend>
              {group.rows.map((row) => (
                <label key={row.key} className={styles.row} data-owned={row.isOwned}>
                  <input
                    type='checkbox'
                    checked={row.isOwned || ticked.includes(row.key)}
                    disabled={row.isOwned}
                    onChange={() => toggle(row.key)}
                  />
                  <span className={styles.rowName}>
                    {row.name}
                    <span className={styles.rowDetail}>
                      {row.isOwned ? "Already in your lifts" : row.isCompound ? "Compound" : ""}
                    </span>
                  </span>
                </label>
              ))}
            </fieldset>
          ))}

          <section id='typed-lift' className={styles.typed} aria-labelledby='typed-title'>
            <h2 id='typed-title' className={shared.heading}>
              Not in the list?
            </h2>
            <label htmlFor='typed-name' className={styles.label}>
              Name of the lift
            </label>
            {nameError && (
              <p id='typed-name-error' className={styles.error}>
                {nameError}
              </p>
            )}
            <input
              id='typed-name'
              type='text'
              autoComplete='off'
              autoCapitalize='sentences'
              className={styles.input}
              value={name}
              aria-invalid={Boolean(nameError)}
              aria-describedby={nameError ? "typed-name-error" : undefined}
              onChange={(event) => {
                setName(event.target.value);
                setNameError(null);
              }}
            />
            <AreaFields
              area={area}
              isCompound={isCompound}
              error={areaError}
              onAreaChange={(next) => {
                setArea(next);
                setAreaError(null);
              }}
              onCompoundChange={setIsCompound}
            />
            <button
              type='button'
              className={cx(shared.button, shared.outlineButton, styles.addTyped)}
              onClick={addTyped}
            >
              Add to the list
            </button>
            <p role='status' className={shared.muted}>
              {typedStatus}
            </p>
          </section>
        </main>
      </StepLayout>
    </div>
  );
}
