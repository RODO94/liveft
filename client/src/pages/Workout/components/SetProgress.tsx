import styles from "./SetProgress.module.css";

interface SetProgressProps {
  totalSets: number;
  currentSet: number;
  doneSets: number[];
}

// One box per set. Done sets have a tick and the current one is filled, so
// colour is never the only signal (CORE-02).
export default function SetProgress({ totalSets, currentSet, doneSets }: SetProgressProps) {
  const sets = Array.from({ length: totalSets }, (_, index) => index + 1);
  return (
    <ol className={styles.list} aria-label='Sets'>
      {sets.map((set) => {
        const isDone = doneSets.includes(set);
        const isCurrent = !isDone && set === currentSet;
        return (
          <li
            key={set}
            className={styles.set}
            data-current={isCurrent}
            aria-label={`Set ${set}${isDone ? ", done" : isCurrent ? ", now" : ""}`}
          >
            {isDone ? (
              <svg aria-hidden='true' width='20' height='20' viewBox='0 0 20 20' fill='none' stroke='currentColor' strokeWidth='2.5' strokeLinecap='round' strokeLinejoin='round'>
                <path d='M4 10.5l4 4 8-9' />
              </svg>
            ) : (
              <span aria-hidden='true'>{set}</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
