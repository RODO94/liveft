import styles from "./WorkoutHeader.module.css";

// The strip above a set or a rest. Ending keeps every set already logged.
export default function WorkoutHeader({ liftName, onEnd }: { liftName: string; onEnd: () => void }) {
  return (
    <div className={styles.header}>
      <span className={styles.name}>{`${liftName} workout`}</span>
      <button type='button' className={styles.end} onClick={onEnd}>
        End workout
      </button>
    </div>
  );
}
