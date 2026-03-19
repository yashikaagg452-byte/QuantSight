interface SparklineProps {
  values: number[];
  positive?: boolean;
  width?: number;
  height?: number;
}

export default function Sparkline({
  values,
  positive = true,
  width = 60,
  height = 24,
}: SparklineProps) {
  if (values.length < 2) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const scaleX = (i: number) => (i / (values.length - 1)) * width;
  const scaleY = (v: number) => height - ((v - min) / range) * height;
  const points = values.map((v, i) => `${scaleX(i)},${scaleY(v)}`).join(" ");
  const color = positive ? "oklch(0.7 0.14 185)" : "oklch(0.59 0.22 25)";
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
    >
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
