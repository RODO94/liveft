import styled from "styled-components";
import dayjs from "dayjs";
import { MonthlyBest } from "../liftMaths";
import { tokens } from "../../../ui/tokens";
import { Heading, MutedText, VisuallyHidden } from "../styles";

const WIDTH = 342;
const HEIGHT = 196;

const Chart = styled.svg`
  display: block;
  width: 100%;
  max-width: ${WIDTH}px;
  margin-top: ${tokens.spaceMd};
`;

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
  const weights = monthlyBests.map((best) => best.weight);
  const low = Math.min(...weights) - 20;
  const high = Math.max(...weights) + 5;
  const yFor = (weight: number) => 152 - ((weight - low) / (high - low)) * 124;

  const points = monthlyBests.map((best, index) => {
    const x =
      monthlyBests.length > 1
        ? 32 + (index * 278) / (monthlyBests.length - 1)
        : WIDTH / 2;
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
      <Heading id='progress'>{`Is your ${reps}-rep max going up?`}</Heading>
      <MutedText style={{ marginTop: tokens.spaceXs }}>{note}</MutedText>
      <Chart aria-hidden='true' viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
        <polyline
          points={points.map((point) => `${point.x},${point.y}`).join(" ")}
          fill='none'
          stroke={tokens.colorTextMuted}
          strokeWidth={3}
          strokeLinejoin='round'
          strokeLinecap='round'
        />
        {points.map((point) => (
          <g key={point.month}>
            <circle cx={point.x} cy={point.y} r={6} fill={tokens.colorTextDefault} />
            <text x={point.x} y={point.labelY} textAnchor='middle' fill={tokens.colorTextDefault} fontSize={14} fontWeight={600}>
              {point.weight}
            </text>
            <text x={point.x} y={188} textAnchor='middle' fill={tokens.colorTextMuted} fontSize={14}>
              {point.name}
            </text>
          </g>
        ))}
      </Chart>
      <VisuallyHidden>
        {points.map((point) => (
          <li key={point.month}>
            {`${dayjs(`${point.month}-01`).format("MMMM YYYY")}: ${point.weight} kg`}
          </li>
        ))}
      </VisuallyHidden>
    </section>
  );
}
