import { CSSProperties } from "react";
import styles from "./CelebrationRing.module.css";

// Gold for a new max, white for a new lift (LIV-A2, LIV-A4). Render nothing
// for an ordinary set (LIV-A5): pass no kind.
export default function CelebrationRing({
  kind,
  radius = 8,
}: {
  kind: "max" | "new" | null | undefined;
  radius?: number;
}) {
  if (!kind) return null;
  return (
    <svg
      className={styles.ring}
      data-kind={kind}
      aria-hidden='true'
      style={{ "--ring-radius": `${radius}px` } as CSSProperties}
    >
      <rect className={styles.glow} x='1' y='1' pathLength={1} />
      <rect className={styles.line} x='1' y='1' pathLength={1} />
    </svg>
  );
}
