import { ReactNode, useId, useState } from "react";
import { cx } from "../../ui/cx";
import shared from "../../ui/shared.module.css";
import { formatAreaName, LIFT_AREAS, LiftArea } from "../liftAreas";
import {
  countActiveFilters,
  describeNoMatch,
  describeShown,
  FILTERS_FROM_LIFT_COUNT,
  filterLifts,
  LiftFilter,
  NO_LIFT_FILTER,
  toggleArea,
} from "./filterLifts";
import styles from "./LiftFilters.module.css";

interface LiftFiltersProps {
  // Every lift, before filtering: for the counts and the 8-lift threshold.
  lifts: { area: LiftArea; isCompound: boolean }[];
  filter: LiftFilter;
  onChange: (filter: LiftFilter) => void;
  // Shown on the same line as the Filters button, such as "Add lifts".
  action?: ReactNode;
}

const Tick = () => (
  <svg aria-hidden='true' width='16' height='16' viewBox='0 0 16 16' fill='none'
    stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
    <path d='M3 8.5l3 3 7-7' />
  </svg>
);

const Cross = () => (
  <svg aria-hidden='true' width='16' height='16' viewBox='0 0 16 16' fill='none'
    stroke='currentColor' strokeWidth='2' strokeLinecap='round'>
    <path d='M4 4l8 8M12 4l-8 8' />
  </svg>
);

// The filters "All lifts" and "Which lift?" share (LIV-F3 to LIV-F7). They
// apply at once (FLT-05); the parent keeps them in the URL (LIV-F8).
export default function LiftFilters({ lifts, filter, onChange, action }: LiftFiltersProps) {
  const [isOpen, setIsOpen] = useState(false); // LIV-F3: starts closed
  const panelId = useId();
  const areaLabelId = useId();
  const activeCount = countActiveFilters(filter);
  const shownCount = filterLifts(lifts, filter).length;
  const hasButton = lifts.length >= FILTERS_FROM_LIFT_COUNT || activeCount > 0;
  const countInArea = (area: LiftArea) => lifts.filter((lift) => lift.area === area).length;
  const compoundCount = filterLifts(lifts, { ...filter, isCompoundOnly: true }).length;

  return (
    <div className={styles.filters}>
      {(hasButton || action) && (
        <div className={styles.bar}>
          {hasButton && (
            <button
              type='button'
              className={cx(shared.button, shared.outlineButton)}
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setIsOpen(!isOpen)}
            >
              {activeCount ? `Filters (${activeCount})` : "Filters"}
            </button>
          )}
          {action}
        </div>
      )}

      <div id={panelId} hidden={!isOpen} className={styles.panel}>
        <p id={areaLabelId} className={styles.groupLabel}>Area</p>
        <div role='group' aria-labelledby={areaLabelId} className={styles.chips}>
          {LIFT_AREAS.map((area) => {
            const isChosen = filter.areas.includes(area);
            const count = countInArea(area);
            return (
              <button
                key={area}
                type='button'
                className={styles.chip}
                aria-pressed={isChosen}
                // FLT-08: an area with no lifts stays, but cannot be chosen.
                disabled={!isChosen && count === 0}
                onClick={() => onChange(toggleArea(filter, area))}
              >
                {isChosen && <Tick />}
                {formatAreaName(area)}
                <span className={styles.count}>{count}</span>
              </button>
            );
          })}
        </div>
        {/* LIV-F5: compound narrows the areas, so it has its own line. */}
        <div className={styles.chips}>
          <button
            type='button'
            className={styles.chip}
            aria-pressed={filter.isCompoundOnly}
            disabled={!filter.isCompoundOnly && compoundCount === 0}
            onClick={() => onChange({ ...filter, isCompoundOnly: !filter.isCompoundOnly })}
          >
            {filter.isCompoundOnly && <Tick />}
            Compound only
            <span className={styles.count}>{compoundCount}</span>
          </button>
        </div>
      </div>

      {/* LIV-F4, FLT-01: closed, each filter on stays visible and removable. */}
      {!isOpen && activeCount > 0 && (
        <ul className={styles.chips} aria-label='Filters on'>
          {filter.areas.map((area) => (
            <li key={area}>
              <button
                type='button'
                className={styles.chip}
                data-removable='true'
                aria-label={`Remove ${formatAreaName(area)} filter`}
                onClick={() => onChange(toggleArea(filter, area))}
              >
                {formatAreaName(area)}
                <Cross />
              </button>
            </li>
          ))}
          {filter.isCompoundOnly && (
            <li>
              <button
                type='button'
                className={styles.chip}
                data-removable='true'
                aria-label='Remove Compound only filter'
                onClick={() => onChange({ ...filter, isCompoundOnly: false })}
              >
                Compound only
                <Cross />
              </button>
            </li>
          )}
        </ul>
      )}

      {activeCount >= 2 && (
        <button type='button' className={styles.clear} onClick={() => onChange(NO_LIFT_FILTER)}>
          Clear all filters
        </button>
      )}

      {/* LIV-F7, FLT-11: the result, announced as it changes (LIV-03). */}
      <p role='status' className={styles.result}>
        {activeCount > 0 ? describeShown(shownCount, lifts.length) : ""}
      </p>
      {activeCount > 0 && shownCount === 0 && (
        <div className={styles.none}>
          <p className={shared.muted}>{describeNoMatch(filter)}</p>
          <button
            type='button'
            className={cx(shared.button, shared.outlineButton)}
            onClick={() => onChange(NO_LIFT_FILTER)}
          >
            {`Show all ${lifts.length} lifts`}
          </button>
        </div>
      )}
    </div>
  );
}
