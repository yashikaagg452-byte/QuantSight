import Sparkline from "./Sparkline";

const POPULAR = [
  {
    ticker: "AAPL",
    name: "Apple",
    change: 1.24,
    sparkData: [178, 180, 179, 182, 185, 183, 186],
  },
  {
    ticker: "MSFT",
    name: "Microsoft",
    change: 0.87,
    sparkData: [415, 418, 416, 420, 422, 421, 424],
  },
  {
    ticker: "GOOGL",
    name: "Alphabet",
    change: -0.43,
    sparkData: [175, 174, 173, 175, 172, 171, 173],
  },
  {
    ticker: "TSLA",
    name: "Tesla",
    change: -2.15,
    sparkData: [240, 238, 235, 232, 228, 230, 226],
  },
  {
    ticker: "NVDA",
    name: "NVIDIA",
    change: 3.67,
    sparkData: [870, 890, 885, 900, 910, 905, 920],
  },
];

interface PopularTickersProps {
  activeTicker: string;
  priceChange: number | null;
}

export default function PopularTickers({
  activeTicker,
  priceChange,
}: PopularTickersProps) {
  return (
    <div className="card-surface p-5" data-ocid="popular.card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-foreground">
          Popular Tickers
        </h3>
        <span className="text-xs text-muted-foreground">Top Movers</span>
      </div>
      <div className="space-y-3">
        {POPULAR.map((item, i) => {
          const isActive = item.ticker === activeTicker;
          const change =
            isActive && priceChange !== null ? priceChange : item.change;
          const isPositive = change >= 0;
          return (
            <div
              key={item.ticker}
              className={`flex items-center justify-between py-1.5 rounded-lg transition-colors ${
                isActive ? "bg-teal/5 px-2" : ""
              }`}
              data-ocid={`popular.item.${i + 1}`}
            >
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-foreground">
                  {item.ticker}
                </span>
                <span className="text-xs text-muted-foreground">
                  {item.name}
                </span>
              </div>
              <Sparkline
                values={item.sparkData}
                positive={isPositive}
                width={52}
                height={22}
              />
              <span
                className={`text-sm font-semibold tabular-nums ${
                  isPositive ? "text-teal" : "text-red-accent"
                }`}
              >
                {isPositive ? "+" : ""}
                {change.toFixed(2)}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
