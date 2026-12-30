import { useLayoutEffect, useRef, useState } from "react";
import styles from "./CelebrationRing.module.css";

const INSET = 1; // half the 2px stroke, so the line stays inside the parent

// Gold for a new max, white for a new lift (LIV-A2, LIV-A4). Render nothing
// for an ordinary set (LIV-A5): pass no kind.
//
// The rectangle is sized from the measured parent and set as attributes, not
// CSS width, height and rx: older iOS Safari does not support those as CSS
// properties on SVG shapes, and most use is on a phone.
export default function CelebrationRing({
  kind,
  radius = 8,
}: {
  kind: "max" | "new" | null | undefined;
  radius?: number;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useLayoutEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const measure = () =>
      setSize({ width: svg.clientWidth, height: svg.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(svg);
    return () => observer.disconnect();
  }, [kind]);

  if (!kind) return null;

  const rect = {
    x: INSET,
    y: INSET,
    width: Math.max(0, size.width - INSET * 2),
    height: Math.max(0, size.height - INSET * 2),
    rx: radius,
    pathLength: 1,
  };

  return (
    <svg ref={svgRef} className={styles.ring} data-kind={kind} aria-hidden='true'>
      <rect className={styles.glow} {...rect} />
      <rect className={styles.line} {...rect} />
    </svg>
  );
}
