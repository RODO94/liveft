import { CSSProperties } from "react";
import styles from "./SkeletonList.module.css";

// A pulsing list in the shape of the rows to come (STA-05, MOT-10, MOT-11).
// Hidden from screen readers: pair it with status text saying what is loading.
export default function SkeletonList({
  nameWidths,
  rowHeight,
  hasWeight = true,
}: {
  nameWidths: number[];
  rowHeight: string;
  hasWeight?: boolean;
}) {
  return (
    <div
      className={styles.skeleton}
      style={{ "--row-height": rowHeight } as CSSProperties}
      aria-hidden='true'
    >
      {nameWidths.map((width, index) => (
        <div
          key={index}
          className={styles.row}
          style={{ "--delay": `${index * 120}ms` } as CSSProperties}
        >
          <div>
            <div className={styles.name} style={{ width }} />
            <div className={styles.detail} />
          </div>
          {hasWeight && <div className={styles.weight} />}
        </div>
      ))}
    </div>
  );
}
