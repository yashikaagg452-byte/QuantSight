interface RSIGaugeProps {
  value: number;
}

export default function RSIGauge({ value }: RSIGaugeProps) {
  const cx = 110;
  const cy = 100;
  const r = 80;
  const strokeWidth = 14;

  function polarToCartesian(angle: number) {
    const rad = (angle * Math.PI) / 180;
    return {
      x: cx + r * Math.cos(rad),
      y: cy - r * Math.sin(rad),
    };
  }

  const start = polarToCartesian(180);
  const end = polarToCartesian(0);
  const arcPath = `M ${start.x} ${start.y} A ${r} ${r} 0 0 1 ${end.x} ${end.y}`;

  const needleAngle = 180 - (value / 100) * 180;
  const needleRad = (needleAngle * Math.PI) / 180;
  const needleLength = 65;
  const nx = cx + needleLength * Math.cos(needleRad);
  const ny = cy - needleLength * Math.sin(needleRad);

  const zone =
    value >= 70 ? "Overbought" : value <= 30 ? "Oversold" : "Neutral";
  const zoneColor =
    value >= 70
      ? "oklch(0.59 0.22 25)"
      : value <= 30
        ? "oklch(0.66 0.15 260)"
        : "oklch(0.7 0.14 185)";

  return (
    <div className="flex flex-col items-center">
      <svg
        width="220"
        height="130"
        viewBox="0 0 220 130"
        aria-label={`RSI gauge showing ${value}`}
        role="img"
      >
        <defs>
          <linearGradient id="rsiArc" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="oklch(0.66 0.15 260)" />
            <stop offset="40%" stopColor="oklch(0.7 0.14 185)" />
            <stop offset="75%" stopColor="oklch(0.75 0.16 75)" />
            <stop offset="100%" stopColor="oklch(0.59 0.22 25)" />
          </linearGradient>
        </defs>

        <path
          d={arcPath}
          fill="none"
          stroke="oklch(0.25 0.02 240)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
        <path
          d={arcPath}
          fill="none"
          stroke="url(#rsiArc)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          opacity="0.9"
        />

        {[30, 70].map((pct) => {
          const angle = 180 - (pct / 100) * 180;
          const inner = polarToCartesian(angle);
          const outer = {
            x: cx + (r + strokeWidth) * Math.cos((angle * Math.PI) / 180),
            y: cy - (r + strokeWidth) * Math.sin((angle * Math.PI) / 180),
          };
          return (
            <line
              key={pct}
              x1={inner.x}
              y1={inner.y}
              x2={outer.x}
              y2={outer.y}
              stroke="oklch(0.3 0.015 240)"
              strokeWidth={2}
            />
          );
        })}

        <text
          x="18"
          y="115"
          fontSize="9"
          fill="oklch(0.62 0.01 240)"
          textAnchor="middle"
        >
          OS
        </text>
        <text
          x="202"
          y="115"
          fontSize="9"
          fill="oklch(0.62 0.01 240)"
          textAnchor="middle"
        >
          OB
        </text>

        <line
          x1={cx}
          y1={cy}
          x2={nx}
          y2={ny}
          stroke="oklch(0.9 0.005 240)"
          strokeWidth={2.5}
          strokeLinecap="round"
        />
        <circle cx={cx} cy={cy} r={5} fill="oklch(0.9 0.005 240)" />
        <circle cx={cx} cy={cy} r={3} fill="oklch(0.16 0.022 240)" />

        <text
          x={cx}
          y={cy + 20}
          fontSize="26"
          fontWeight="700"
          fill={zoneColor}
          textAnchor="middle"
          fontFamily="Inter, sans-serif"
        >
          {value}
        </text>
      </svg>

      <div className="mt-1 text-center">
        <span
          className="text-xs font-semibold px-2 py-0.5 rounded-full"
          style={{ color: zoneColor, background: `${zoneColor}22` }}
        >
          {zone}
        </span>
      </div>
    </div>
  );
}
