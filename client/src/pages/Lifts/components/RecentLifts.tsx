import dayjs from "dayjs";
import { useState } from "react";
import { LiftRecord } from "../../../types/lifts";
import { formatReps, isRepMax, RepMax } from "../../../lifts/liftMaths";
import { cx } from "../../../ui/cx";
import shared from "../../../ui/shared.module.css";
import { pluraliseLiftName } from "../utils";
import SetDrawer from "./SetDrawer";
import styles from "./RecentLifts.module.css";

const FEWER_COUNT = 5;

interface RecentLiftsProps {
  liftName: string;
  records: LiftRecord[]; // newest first
  repMaxes: RepMax[];
}

export default function RecentLifts({
  liftName,
  records,
  repMaxes,
}: RecentLiftsProps) {
  const [isShowingAll, setIsShowingAll] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editedRecord, setEditedRecord] = useState<LiftRecord | null>(null);

  const shown = isShowingAll ? records : records.slice(0, FEWER_COUNT);
  const things = pluraliseLiftName(liftName);

  return (
    <section aria-labelledby='recent'>
      <h2 id='recent' className={shared.heading}>
        {`Recent ${things}`}
      </h2>
      <ul className={styles.list}>
        {shown.map((record) => {
          const isMax = isRepMax(record, repMaxes);
          const date = dayjs(record.date).format("D MMM YYYY");
          const reps = record.reps ? formatReps(record.reps) : "No reps";
          return (
            <li key={record.id} className={styles.item}>
              <button
                className={styles.row}
                type='button'
                aria-label={`Edit ${date}, ${record.weight} kg${record.reps ? `, ${reps}` : ""}${isMax ? ", max" : ""}`}
                onClick={() => {
                  setEditedRecord(record);
                  setIsDrawerOpen(true);
                }}
              >
                {/* Day and month stay together if the date has to wrap. */}
                <span className={styles.date}>{date.replace(" ", "\u00a0")}</span>
                <span className={styles.weight}>{`${record.weight} kg`}</span>
                <span className={styles.max}>{isMax ? "Max" : ""}</span>
                <span className={styles.reps}>{reps}</span>
                <svg
                  className={styles.chevron}
                  aria-hidden='true'
                  width='20'
                  height='20'
                  viewBox='0 0 20 20'
                  fill='none'
                  strokeWidth='2'
                  strokeLinecap='round'
                  strokeLinejoin='round'
                >
                  <path d='M8 5l5 5-5 5' />
                </svg>
              </button>
            </li>
          );
        })}
      </ul>
      {records.length > FEWER_COUNT && (
        <button
          className={cx(shared.button, shared.outlineButton, styles.more)}
          type='button'
          onClick={() => setIsShowingAll((current) => !current)}
        >
          {isShowingAll ? "Show fewer" : `Show all ${records.length} ${things}`}
        </button>
      )}
      <SetDrawer
        session={editedRecord ? { mode: "edit", record: editedRecord } : null}
        open={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onExited={() => setEditedRecord(null)}
      />
    </section>
  );
}
