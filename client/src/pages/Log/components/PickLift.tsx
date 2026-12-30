import { useState } from "react";
import { filterLifts, LiftFilter } from "../../../lifts/LiftFilters/filterLifts";
import LiftFilters from "../../../lifts/LiftFilters/LiftFilters";
import { formatAreaName } from "../../../lifts/liftAreas";
import { Lift } from "../../../types/lifts";
import { cx } from "../../../ui/cx";
import shared from "../../../ui/shared.module.css";
import {
  filterPickRows,
  PickRow,
  SEARCH_FROM_LIFT_COUNT,
} from "../pickRows";
import StepLayout, { BackToAllLifts, StepHeading } from "./StepLayout";
import styles from "./PickLift.module.css";

interface PickLiftProps {
  rows: PickRow[];
  filter: LiftFilter;
  onFilterChange: (filter: LiftFilter) => void;
  onPick: (lift: Lift) => void;
  onNew: () => void;
}

// Step 1 (LIV-L1): which lift? One thing per screen. The same filters as
// "All lifts" (LIV-F3 to LIV-F8), with a search box on top (LIV-L6).
export default function PickLift({ rows, filter, onFilterChange, onPick, onNew }: PickLiftProps) {
  const [query, setQuery] = useState("");
  const hasSearch = rows.length >= SEARCH_FROM_LIFT_COUNT; // LIV-L6
  const lifts = rows.map((row) => row.lift);
  const filtered = rows.filter((row) => filterLifts(lifts, filter).includes(row.lift));
  const shown = filterPickRows(filtered, query);

  return (
    <StepLayout
      header={
        <>
          <BackToAllLifts />
          <StepHeading documentTitle='Which lift?'>Which lift?</StepHeading>
        </>
      }
      footer={
        <button
          type='button'
          className={cx(shared.button, shared.outlineButton, shared.fullWidth)}
          onClick={onNew}
        >
          Add a new lift
        </button>
      }
    >
      <main className={styles.main}>
        {hasSearch && (
          <div className={styles.search}>
            <label htmlFor='lift-search' className={styles.searchLabel}>
              Search lifts
            </label>
            <input
              id='lift-search'
              type='search'
              autoComplete='off'
              className={styles.searchInput}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
        )}
        <div className={styles.filters}>
          <LiftFilters lifts={lifts} filter={filter} onChange={onFilterChange} />
        </div>
        <div role='status'>
          {filtered.length > 0 && shown.length === 0 && (
            <>
              <p className={cx(shared.muted, styles.none)}>
                {`No lifts match “${query.trim()}”.`}
              </p>
              <button type='button' className={styles.clear} onClick={() => setQuery("")}>
                Clear search
              </button>
            </>
          )}
        </div>
        <ul className={styles.list}>
          {shown.map(({ lift, last }) => (
            <li key={lift.id} className={styles.item}>
              <button type='button' className={styles.row} onClick={() => onPick(lift)}>
                <span className={styles.name}>
                  <span className={styles.liftName}>{lift.name}</span>
                  <span className={styles.last}>{`${formatAreaName(lift.area)} · ${last}`}</span>
                </span>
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
                  <path d='M8 5l5 5-5 5' />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      </main>
    </StepLayout>
  );
}
