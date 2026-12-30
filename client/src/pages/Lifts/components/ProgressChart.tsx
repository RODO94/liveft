import dayjs from "dayjs";
import { MonthlyBest } from "../../../lifts/liftMaths";
import { cx } from "../../../ui/cx";
import shared from "../../../ui/shared.module.css";
import styles from "./ProgressChart.module.css";

const WIDTH = 342;
const HEIGHT = 196;

// Chart-plus-words: the SVG is decorative, the list says the same in text (CORE-01, CORE-02).
export default function ProgressChart({
  reps,
  liftName,
  monthlyBests,
}: {
  reps: number;
  liftName: string;
  monthlyBests: MonthlyBest[];
}) {
  // One month is a single dot, which cannot say whether the max is going up.
  if (monthlyBests.length < 2) {
    return (
      <section aria-labelledby='progress'>
        <h2 id='progress' className={shared.heading}>
          {`Is your ${reps}-rep max going up?`}
        </h2>
        <p className={cx(shared.muted, styles.note)}>
          Log a set in another month to see your progress.
        </p>
      </section>
    );
  }

  const weights = monthlyBests.map((best) => best.weight);
  const low = Math.min(...weights) - 20;
  const high = Math.max(...weights) + 5;
  const yFor = (weight: number) => 152 - ((weight - low) / (high - low)) * 124;

  const points = monthlyBests.map((best, index) => {
    const x = 32 + (index * 278) / (monthlyBests.length - 1);
    const y = yFor(best.weight);
    const isDip =
      index > 0 &&
      index < monthlyBests.length - 1 &&
      best.weight < monthlyBests[index - 1].weight &&
      best.weight < monthlyBests[index + 1].weight;
    return {
      ...best,
      x,
      y,
      labelY: isDip ? y + 22 : y - 12,
      name: dayjs(`${best.month}-01`).format("MMM"),
    };
  });

  const note =
    reps === 1
      ? `Heaviest ${liftName.toLowerCase()} each month, in kg`
      : `Heaviest ${liftName.toLowerCase()} for ${reps} or more reps each month, in kg`;

  return (
    <section aria-labelledby='progress'>
      <h2 id='progress' className={shared.heading}>
        {`Is your ${reps}-rep max going up?`}
      </h2>
      <p className={cx(shared.muted, styles.note)}>{note}</p>
      <svg className={styles.chart} aria-hidden='true' viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
        <polyline
          points={points.map((point) => `${point.x},${point.y}`).join(" ")}
          fill='none'
          className={styles.line}
        />
        {points.map((point) => (
          <g key={point.month}>
            <circle cx={point.x} cy={point.y} r={6} className={styles.dot} />
            <text x={point.x} y={point.labelY} textAnchor='middle' className={styles.value}>
              {point.weight}
            </text>
            <text x={point.x} y={188} textAnchor='middle' className={styles.month}>
              {point.name}
            </text>
          </g>
        ))}
      </svg>
      <ul className={shared.visuallyHidden}>
        {points.map((point) => (
          <li key={point.month}>
            {`${dayjs(`${point.month}-01`).format("MMMM YYYY")}: ${point.weight} kg`}
          </li>
        ))}
      </ul>
    </section>
  );
}
