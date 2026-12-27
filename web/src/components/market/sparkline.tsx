import { cn } from "cn";
import { useId } from "react";
import { trendColour } from "./trend";

const WIDTH = 160;
const HEIGHT = 40;

/** The shape of a day. Decorative: the change is written next to it. */
export function Sparkline({ values }: { values: number[] }) {
  const fill = useId();
  const low = Math.min(...values);
  const range = Math.max(...values) - low || 1;
  const points = values
    .map((value, index) => {
      const x = (index / (values.length - 1)) * WIDTH;
      const y = HEIGHT - 2 - ((value - low) / range) * (HEIGHT - 4);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className={cn("h-10 w-40", trendColour(values.at(-1)! - values[0]!))}
    >
      <linearGradient id={fill} x1="0" x2="0" y1="0" y2="1">
        <stop stopColor="currentColor" stopOpacity="0.28" />
        <stop offset="1" stopColor="currentColor" stopOpacity="0" />
      </linearGradient>
      <polygon
        points={`0,${HEIGHT} ${points} ${WIDTH},${HEIGHT}`}
        fill={`url(#${fill})`}
      />
      <polyline
        points={points}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}
