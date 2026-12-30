import dayjs from "dayjs";
import { MonthlyBest } from "../../../lifts/liftMaths";
import { cx } from "../../../ui/cx";
import shared from "../../../ui/shared.module.css";
import { CHART_MONTH_COUNT, keepChartMonths, pickLabelledPoints } from "../utils";
import styles from "./ProgressChart.module.css";

const WIDTH = 342;
const HEIGHT = 196;
// Labels closer than this would touch: "152.25" or "Mar 2026" is about 60
// units wide at 14px.
const LABEL_GAP = 72;

type TextAnchor = "start" | "middle" | "end";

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
  const shownBests = keepChartMonths(monthlyBests);
  const isTrimmed = shownBests.length < monthlyBests.length;

  // One month is a single dot, which cannot say whether the max is going up.
  if (shownBests.length < 2) {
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

  const weights = shownBests.map((best) => best.weight);
  const low = Math.min(...weights) - 20;
  const high = Math.max(...weights) + 5;
  const yFor = (weight: number) => 152 - ((weight - low) / (high - low)) * 124;
  const lastIndex = shownBests.length - 1;
  const crossesYears =
    shownBests[0].month.slice(0, 4) !== shownBests[lastIndex].month.slice(0, 4);

  const points = shownBests.map((best, index) => ({
    ...best,
    x: 32 + (index * 278) / lastIndex,
    y: yFor(best.weight),
  }));
  // Only the first, highest and latest points are labelled, so labels never
  // overlap however many months there are.
  const labels = pickLabelledPoints(points, LABEL_GAP).map((index) => {
    const point = points[index];
    return {
      ...point,
      // The end labels line up with the chart's edges instead of spilling out.
      anchor: (index === 0 ? "start" : index === lastIndex ? "end" : "middle") as TextAnchor,
      labelX: index === 0 ? point.x - 8 : index === lastIndex ? point.x + 8 : point.x,
      name: dayjs(`${point.month}-01`).format(crossesYears ? "MMM YYYY" : "MMM"),
    };
  });

  const note =
    reps === 1
      ? `Heaviest ${liftName.toLowerCase()} each month`
      : `Heaviest ${liftName.toLowerCase()} for ${reps} or more reps each month`;
  const period = isTrimmed ? ` for the last ${CHART_MONTH_COUNT} months` : "";

  return (
    <section aria-labelledby='progress'>
      <h2 id='progress' className={shared.heading}>
        {`Is your ${reps}-rep max going up?`}
      </h2>
      <p className={cx(shared.muted, styles.note)}>{`${note}${period}, in kg`}</p>
      <svg className={styles.chart} aria-hidden='true' viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
        <polyline
          points={points.map((point) => `${point.x},${point.y}`).join(" ")}
          fill='none'
          className={styles.line}
        />
        {points.map((point) => (
          <circle key={point.month} cx={point.x} cy={point.y} r={6} className={styles.dot} />
        ))}
        {labels.map((label) => (
          <g key={label.month}>
            <text x={label.labelX} y={label.y - 12} textAnchor={label.anchor} className={styles.value}>
              {label.weight}
            </text>
            <text x={label.labelX} y={188} textAnchor={label.anchor} className={styles.month}>
              {label.name}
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
