export type Trend = "bullish" | "bearish" | "sideways";
export type Crossover = "golden" | "death" | "none";
export type RsiZone = "oversold" | "neutral" | "overbought";

export interface Catalyst {
  title: string;
  description: string;
}

export interface AnalysisResult {
  trend: Trend;
  crossover: Crossover;
  rsiZone: RsiZone;
  summary: string;
  catalysts: Catalyst[];
}

export function analyzeTrend(
  ticker: string,
  prices: number[],
  rsi: number,
  sma50: number,
  sma200: number,
): AnalysisResult {
  // Trend classification
  let trend: Trend;
  if (sma50 > sma200 && rsi > 50) {
    trend = "bullish";
  } else if (sma50 < sma200 && rsi < 50) {
    trend = "bearish";
  } else {
    trend = "sideways";
  }

  // Crossover detection (check if sma50/sma200 recently crossed)
  let crossover: Crossover = "none";
  if (prices.length >= 201) {
    // Compute SMA50 and SMA200 from 5 days ago to detect recent crossover
    const pastSlice = prices.slice(5);
    const pastSma50 = pastSlice.slice(0, 50).reduce((a, b) => a + b, 0) / 50;
    const pastSma200 = pastSlice.slice(0, 200).reduce((a, b) => a + b, 0) / 200;
    if (sma50 > sma200 && pastSma50 <= pastSma200) {
      crossover = "golden";
    } else if (sma50 < sma200 && pastSma50 >= pastSma200) {
      crossover = "death";
    }
  }

  // RSI zone
  let rsiZone: RsiZone;
  if (rsi > 70) {
    rsiZone = "overbought";
  } else if (rsi < 30) {
    rsiZone = "oversold";
  } else {
    rsiZone = "neutral";
  }

  // Natural language summary
  const smaRelation = sma50 > sma200 ? "above" : "below";
  const sentiment = sma50 > sma200 ? "bullish" : "bearish";
  const rsiComment =
    rsiZone === "overbought"
      ? "though RSI signals the stock may be overextended"
      : rsiZone === "oversold"
        ? "with RSI indicating a potential reversal opportunity"
        : "with RSI in a neutral range";

  const summary = `Based on current indicators, ${ticker} shows ${trend} momentum. The 50-day moving average ($${sma50.toFixed(2)}) is ${smaRelation} the 200-day average ($${sma200.toFixed(2)}), suggesting ${sentiment} institutional sentiment, ${rsiComment}. Current price action at RSI ${rsi} reflects ${trend === "sideways" ? "indecision among market participants" : `${trend} conviction in the near term`}.`;

  // Catalysts
  const catalysts: Catalyst[] = [];

  if (trend === "bullish") {
    catalysts.push({
      title: "Positive Moving Average Alignment",
      description: `The 50-day SMA ($${sma50.toFixed(2)}) trading above the 200-day SMA ($${sma200.toFixed(2)}) is a classic bullish configuration favored by institutional traders.`,
    });
    catalysts.push({
      title: "Momentum Confirmation",
      description: `RSI at ${rsi} sits in bullish territory, indicating sustained buying pressure without extreme overextension.`,
    });
    if (crossover === "golden") {
      catalysts.push({
        title: "Golden Cross Signal",
        description:
          "A recent golden cross has occurred, a historically significant bullish signal that often precedes sustained upside moves.",
      });
    }
  } else if (trend === "bearish") {
    catalysts.push({
      title: "Bearish Moving Average Configuration",
      description: `The 50-day SMA ($${sma50.toFixed(2)}) is trading below the 200-day SMA ($${sma200.toFixed(2)}), signaling deteriorating long-term momentum.`,
    });
    catalysts.push({
      title: "Momentum Weakness",
      description: `RSI at ${rsi} reflects bearish momentum. Continued selling pressure may push the stock toward key support levels.`,
    });
    if (crossover === "death") {
      catalysts.push({
        title: "Death Cross Warning",
        description:
          "A recent death cross has formed — a historically bearish signal that can precede extended downtrends.",
      });
    }
  } else {
    catalysts.push({
      title: "Consolidation Phase",
      description:
        "The stock is in a consolidation range with moving averages converging, often a precursor to a significant directional move.",
    });
    catalysts.push({
      title: "Mixed Signals",
      description: `With RSI at ${rsi} and MAs converging, the market is undecided. Watch for a breakout in either direction.`,
    });
  }

  // Always at least 2 catalysts
  if (catalysts.length < 2) {
    catalysts.push({
      title: "Monitor Key Levels",
      description:
        "Watch support and resistance levels closely for confirmation of the next directional move.",
    });
  }

  return { trend, crossover, rsiZone, summary, catalysts };
}
