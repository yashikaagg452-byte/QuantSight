import { analyzeTrend } from "@/analysis";
import type { AnalysisResult } from "@/analysis";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFetchStockData } from "@/hooks/useQueries";
import {
  calcRSI,
  calcSMA,
  calcSupportResistance,
  calcVolatility,
  parseAlphaVantageData,
} from "@/indicators";
import type { PriceData } from "@/indicators";
import { reviewAnalysis } from "@/reviewer";
import type { ReviewResult } from "@/reviewer";
import {
  AlertTriangle,
  Minus,
  Search,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import AIAnalysisCard from "./AIAnalysisCard";
import AIReviewerCard from "./AIReviewerCard";
import CardSkeleton from "./CardSkeleton";
import MovingAveragesChart from "./MovingAveragesChart";
import PopularTickers from "./PopularTickers";
import RSIGauge from "./RSIGauge";

type AnalysisResultWithLevels = AnalysisResult & {
  supports: number[];
  resistances: number[];
};

interface StockResult {
  ticker: string;
  priceData: PriceData[];
  rsi: number;
  sma50: number;
  sma200: number;
  volatility: number;
  analysis: AnalysisResultWithLevels;
  review: ReviewResult;
}

interface DashboardProps {
  isReady: boolean;
}

export default function Dashboard({ isReady }: DashboardProps) {
  const [ticker, setTicker] = useState("");
  const [result, setResult] = useState<StockResult | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const { mutate: fetchStock, isPending } = useFetchStockData();

  const handleSearch = () => {
    const sym = ticker.trim().toUpperCase();
    if (!sym) return;
    setParseError(null);
    fetchStock(sym, {
      onSuccess: (json) => {
        try {
          const priceData = parseAlphaVantageData(json);
          const prices = priceData.map((d) => d.close);
          const rsi = calcRSI(prices);
          const sma50 = calcSMA(prices, 50);
          const sma200 = calcSMA(prices, 200);
          const volatility = calcVolatility(prices);
          const { supports, resistances } = calcSupportResistance(priceData);
          const baseAnalysis = analyzeTrend(sym, prices, rsi, sma50, sma200);
          const analysis: AnalysisResultWithLevels = {
            ...baseAnalysis,
            supports,
            resistances,
          };
          const review = reviewAnalysis(
            sym,
            analysis.trend,
            analysis.rsiZone,
            analysis.crossover,
            volatility,
            rsi,
            sma50,
            sma200,
          );
          setResult({
            ticker: sym,
            priceData,
            rsi,
            sma50,
            sma200,
            volatility,
            analysis,
            review,
          });
        } catch (err) {
          setParseError(
            err instanceof Error ? err.message : "Failed to parse stock data.",
          );
        }
      },
      onError: (err) => {
        setParseError(
          err instanceof Error ? err.message : "Failed to fetch stock data.",
        );
      },
    });
  };

  const trendConfig = {
    bullish: {
      label: "BULLISH ↗",
      color: "text-teal",
      icon: TrendingUp,
      bg: "bg-teal/10",
    },
    bearish: {
      label: "BEARISH ↘",
      color: "text-red-accent",
      icon: TrendingDown,
      bg: "bg-red-accent/10",
    },
    sideways: {
      label: "SIDEWAYS →",
      color: "text-yellow-accent",
      icon: Minus,
      bg: "bg-yellow-accent/10",
    },
  };

  const current = result ? trendConfig[result.analysis.trend] : null;
  const currentPrice = result ? result.priceData[0]?.close : null;
  const prevPrice = result ? result.priceData[1]?.close : null;
  const priceChange =
    currentPrice && prevPrice
      ? ((currentPrice - prevPrice) / prevPrice) * 100
      : null;

  return (
    <div className="relative z-10 max-w-[1200px] mx-auto px-6 py-8">
      {/* Hero row */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-10">
        <div>
          <div className="text-xs font-semibold text-muted-foreground tracking-widest uppercase mb-2">
            TREND INDICATOR
          </div>
          <AnimatePresence mode="wait">
            {result && current ? (
              <motion.div
                key={result.ticker}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.3 }}
              >
                <h1
                  className={`font-display text-5xl md:text-6xl font-extrabold ${
                    current.color
                  } leading-none`}
                >
                  {current.label}
                </h1>
                <p className="text-muted-foreground text-sm mt-2">
                  {result.ticker} · ${currentPrice?.toFixed(2)}
                  {priceChange !== null && (
                    <span
                      className={
                        priceChange >= 0 ? " text-teal" : " text-red-accent"
                      }
                    >
                      {" "}
                      {priceChange >= 0 ? "+" : ""}
                      {priceChange.toFixed(2)}%
                    </span>
                  )}
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="default"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <h1 className="font-display text-5xl md:text-6xl font-extrabold text-teal leading-none">
                  BULLISH ↗
                </h1>
                <p className="text-muted-foreground text-sm mt-2">
                  Professional stock analysis dashboard
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Search */}
        <div className="w-full md:w-80">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search for ticker (e.g., AAPL)"
              value={ticker}
              onChange={(e) => setTicker(e.target.value.toUpperCase())}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              className="pl-10 h-12 bg-card border-white/10 text-foreground placeholder:text-muted-foreground/50"
              data-ocid="search.input"
            />
          </div>
          <Button
            onClick={handleSearch}
            disabled={isPending || !ticker.trim() || !isReady}
            className="w-full mt-2 h-10 bg-teal text-primary-foreground hover:bg-teal-bright font-semibold"
            data-ocid="search.primary_button"
          >
            {isPending ? "Analyzing..." : "Analyze Stock"}
          </Button>
        </div>
      </div>

      {/* Error */}
      <AnimatePresence>
        {parseError && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mb-6 p-4 rounded-xl bg-red-accent/10 border border-red-accent/30 flex items-start gap-3"
            data-ocid="search.error_state"
          >
            <AlertTriangle className="w-5 h-5 text-red-accent flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-red-accent">
                Analysis Failed
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {parseError}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Loading skeletons */}
      {isPending && (
        <div className="space-y-6" data-ocid="dashboard.loading_state">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <CardSkeleton className="h-64" />
            <CardSkeleton className="h-64" />
          </div>
        </div>
      )}

      {/* Results */}
      {result && !isPending && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="space-y-5"
        >
          {/* Row 1: Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* RSI Card */}
            <div className="card-surface p-5" data-ocid="rsi.card">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-foreground">
                  RSI (14-Period)
                </h3>
                <span className="text-xs text-muted-foreground">
                  Relative Strength
                </span>
              </div>
              <RSIGauge value={result.rsi} />
              <div className="mt-2 text-center text-xs text-muted-foreground">
                RSI {result.rsi} ·{" "}
                {result.analysis.rsiZone === "overbought"
                  ? "Overbought zone"
                  : result.analysis.rsiZone === "oversold"
                    ? "Oversold zone"
                    : "Neutral zone"}
              </div>
            </div>

            {/* Moving Averages Card */}
            <div className="card-surface p-5" data-ocid="ma.card">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-foreground">
                  Moving Averages
                </h3>
                <span className="text-xs text-muted-foreground">
                  50 / 200 Day
                </span>
              </div>
              <MovingAveragesChart
                prices={result.priceData.map((d) => d.close)}
                sma50={result.sma50}
                sma200={result.sma200}
              />
              <div className="mt-3 flex gap-4 text-xs">
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-0.5 bg-blue-accent rounded" />
                  <span className="text-muted-foreground">
                    SMA50{" "}
                    <span className="text-foreground">
                      ${result.sma50.toFixed(2)}
                    </span>
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-0.5 bg-yellow-accent rounded" />
                  <span className="text-muted-foreground">
                    SMA200{" "}
                    <span className="text-foreground">
                      ${result.sma200.toFixed(2)}
                    </span>
                  </span>
                </div>
              </div>
              {result.analysis.crossover !== "none" && (
                <div
                  className={`mt-2 text-xs font-semibold ${
                    result.analysis.crossover === "golden"
                      ? "text-teal"
                      : "text-red-accent"
                  }`}
                >
                  {result.analysis.crossover === "golden"
                    ? "✨ Golden Cross Detected"
                    : "💀 Death Cross Detected"}
                </div>
              )}
            </div>

            {/* Support & Resistance */}
            <div className="card-surface p-5" data-ocid="sr.card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-foreground">
                  Support & Resistance
                </h3>
                <span className="text-xs text-muted-foreground">
                  60-Day Levels
                </span>
              </div>
              <div className="space-y-2">
                {result.analysis.resistances.slice(0, 3).map((level, i) => (
                  <div
                    key={`r-${level}`}
                    className="flex items-center justify-between py-1.5 px-2 rounded-lg bg-red-accent/5"
                    data-ocid={`sr.item.${i + 1}`}
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-1 h-6 rounded-full bg-red-accent opacity-70" />
                      <span className="text-xs text-muted-foreground">
                        Resistance {i + 1}
                      </span>
                    </div>
                    <span className="text-sm font-semibold text-foreground">
                      ${level.toFixed(2)}
                    </span>
                  </div>
                ))}
                {result.analysis.supports.slice(0, 3).map((level, i) => (
                  <div
                    key={`s-${level}`}
                    className="flex items-center justify-between py-1.5 px-2 rounded-lg bg-teal/5"
                    data-ocid={`sr.item.${i + 4}`}
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-1 h-6 rounded-full bg-teal opacity-70" />
                      <span className="text-xs text-muted-foreground">
                        Support {i + 1}
                      </span>
                    </div>
                    <span className="text-sm font-semibold text-foreground">
                      ${level.toFixed(2)}
                    </span>
                  </div>
                ))}
                {result.analysis.resistances.length === 0 &&
                  result.analysis.supports.length === 0 && (
                    <p className="text-xs text-muted-foreground text-center py-4">
                      Insufficient data to calculate levels
                    </p>
                  )}
              </div>
            </div>
          </div>

          {/* Row 2: Analysis */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <AIAnalysisCard analysis={result.analysis} ticker={result.ticker} />
            <AIReviewerCard review={result.review} />
          </div>

          {/* Row 3: Insights + Popular */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="md:col-span-2">
              <MarketInsightsCard
                ticker={result.ticker}
                trend={result.analysis.trend}
              />
            </div>
            <PopularTickers
              activeTicker={result.ticker}
              priceChange={priceChange}
            />
          </div>
        </motion.div>
      )}

      {/* Default state */}
      {!result && !isPending && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-5"
        >
          <DefaultMetricCard
            title="RSI (14-Period)"
            desc="Relative Strength Index measures momentum. Below 30 = oversold opportunity. Above 70 = overbought risk."
          />
          <DefaultMetricCard
            title="Moving Averages"
            desc="50-day and 200-day SMAs reveal trend direction. Golden Cross (50>200) signals bullish momentum."
          />
          <DefaultMetricCard
            title="Support & Resistance"
            desc="Key price levels where buying and selling pressure historically converge. Critical for entry/exit decisions."
          />
          <DefaultMetricCard
            title="AI Trend Analysis"
            desc="Multi-signal trend classification engine using RSI, SMA alignment, and crossover detection for structured reasoning."
          />
          <DefaultMetricCard
            title="AI Reviewer Layer"
            desc="Independent signal verification layer that detects contradictions, calculates confidence, and generates risk warnings."
          />
          <PopularTickers activeTicker="" priceChange={null} />
        </motion.div>
      )}

      {/* Disclaimer */}
      <div className="mt-10 mb-4 text-center">
        <p className="text-xs text-muted-foreground/60">
          ⚠️ This tool provides educational insights only. It is not financial
          advice. Invest at your own risk.
        </p>
      </div>
    </div>
  );
}

function DefaultMetricCard({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="card-surface p-5">
      <h3 className="text-sm font-semibold text-foreground mb-2">{title}</h3>
      <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
    </div>
  );
}

function MarketInsightsCard({
  ticker,
  trend,
}: {
  ticker: string;
  trend: string;
}) {
  const insights = [
    {
      title: "Volume Analysis",
      body: `Strong volume confirmation is critical for validating ${ticker}'s ${trend} signal. Price moves on weak volume are often false breakouts.`,
    },
    {
      title: "Sector Context",
      body: "Individual stock analysis is most effective when viewed within broader sector trends. Sector rotation can override individual stock technicals.",
    },
    {
      title: "Earnings Calendar",
      body: `Check ${ticker}'s upcoming earnings dates. Earnings releases can cause significant gap-ups or gap-downs that override technical signals entirely.`,
    },
  ];
  return (
    <div className="card-surface p-5" data-ocid="insights.card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-foreground">
          Market Insights
        </h3>
        <span className="text-xs text-muted-foreground">
          Context & Considerations
        </span>
      </div>
      <div className="space-y-3">
        {insights.map((item) => (
          <div key={item.title} className="flex gap-3">
            <div
              className="w-1 rounded-full bg-blue-accent flex-shrink-0"
              style={{ minHeight: "2.5rem" }}
            />
            <div>
              <p className="text-sm font-medium text-foreground">
                {item.title}
              </p>
              <p className="text-xs text-muted-foreground leading-relaxed mt-0.5">
                {item.body}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
