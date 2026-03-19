interface MovingAveragesChartProps {
  prices: number[];
  sma50: number;
  sma200: number;
}

export default function MovingAveragesChart({
  prices,
  sma50,
  sma200,
}: MovingAveragesChartProps) {
  const recentPrices = prices.slice(0, 60).reverse();
  const w = 260;
  const h = 110;
  const pad = { top: 10, right: 10, bottom: 20, left: 36 };

  const innerW = w - pad.left - pad.right;
  const innerH = h - pad.top - pad.bottom;

  const minP = Math.min(...recentPrices) * 0.995;
  const maxP = Math.max(...recentPrices) * 1.005;

  const scaleX = (i: number) =>
    pad.left + (i / (recentPrices.length - 1)) * innerW;
  const scaleY = (v: number) =>
    pad.top + innerH - ((v - minP) / (maxP - minP)) * innerH;

  const pricePath = recentPrices
    .map((p, i) => `${scaleX(i)},${scaleY(p)}`)
    .join(" ");

  const sma50Y = scaleY(Math.max(minP, Math.min(maxP, sma50)));
  const sma200Y = scaleY(Math.max(minP, Math.min(maxP, sma200)));

  const yTicks = [minP, (minP + maxP) / 2, maxP];

  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      className="w-full"
      aria-label="Moving averages chart"
      role="img"
    >
      <defs>
        <linearGradient id="priceGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="oklch(0.7 0.14 185)" stopOpacity="0.3" />
          <stop offset="100%" stopColor="oklch(0.7 0.14 185)" stopOpacity="0" />
        </linearGradient>
      </defs>

      {yTicks.map((tick) => (
        <g key={tick}>
          <line
            x1={pad.left}
            y1={scaleY(tick)}
            x2={w - pad.right}
            y2={scaleY(tick)}
            stroke="oklch(0.3 0.015 240 / 30%)"
            strokeDasharray="3,3"
          />
          <text
            x={pad.left - 4}
            y={scaleY(tick) + 4}
            fontSize="8"
            fill="oklch(0.55 0.01 240)"
            textAnchor="end"
            fontFamily="Inter, monospace"
          >
            {tick > 999 ? `${(tick / 1000).toFixed(1)}k` : tick.toFixed(0)}
          </text>
        </g>
      ))}

      <polygon
        points={`${pad.left},${h - pad.bottom} ${pricePath} ${w - pad.right},${h - pad.bottom}`}
        fill="url(#priceGrad)"
      />

      <line
        x1={pad.left}
        y1={sma200Y}
        x2={w - pad.right}
        y2={sma200Y}
        stroke="oklch(0.75 0.16 75)"
        strokeWidth={1.5}
        strokeDasharray="4,3"
        opacity="0.8"
      />
      <line
        x1={pad.left}
        y1={sma50Y}
        x2={w - pad.right}
        y2={sma50Y}
        stroke="oklch(0.66 0.15 260)"
        strokeWidth={1.5}
        strokeDasharray="4,3"
        opacity="0.8"
      />

      <polyline
        points={pricePath}
        fill="none"
        stroke="oklch(0.7 0.14 185)"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
