import type { Crossover, RsiZone, Trend } from "./analysis";

export interface Risk {
  title: string;
  description: string;
}

export interface ReviewResult {
  confidenceScore: number;
  challengeStatement: string;
  risks: Risk[];
  verdict: string;
}

export function reviewAnalysis(
  ticker: string,
  trend: Trend,
  rsiZone: RsiZone,
  crossover: Crossover,
  volatility: number,
  rsi: number,
  _sma50: number,
  _sma200: number,
): ReviewResult {
  let score = 70;

  const bullishAgreement =
    trend === "bullish" && (rsiZone === "neutral" || rsiZone === "oversold");
  const bearishAgreement =
    trend === "bearish" && (rsiZone === "neutral" || rsiZone === "overbought");
  if (bullishAgreement || bearishAgreement) score += 15;

  const conflictBullish = trend === "bullish" && rsiZone === "overbought";
  const conflictBearish = trend === "bearish" && rsiZone === "oversold";
  if (conflictBullish || conflictBearish) score -= 15;

  if (crossover === "golden") score += 10;
  if (crossover === "death") score -= 10;

  const isHighVolatility = volatility > 0.02;
  if (isHighVolatility) score -= 10;

  if (trend === "sideways") score -= 5;

  score = Math.max(0, Math.min(100, score));

  let challengeStatement = "";
  if (conflictBullish) {
    challengeStatement = `⚠️ Signal conflict detected: ${ticker} shows a bullish moving average setup but RSI at ${rsi} is in overbought territory. Buyers may be exhausted — the bullish thesis could be challenged by near-term profit-taking or a reversal.`;
  } else if (conflictBearish) {
    challengeStatement = `⚠️ Signal conflict detected: ${ticker} shows a bearish moving average configuration but RSI at ${rsi} is oversold. This suggests potential exhaustion of sellers — a short-term bounce is possible even within a larger downtrend.`;
  } else if (trend === "sideways") {
    challengeStatement = `📊 Neutral assessment: ${ticker} lacks a clear directional signal. With MA's converging and RSI at ${rsi}, the stock could break in either direction. Additional confirmation is required before taking a position.`;
  } else {
    challengeStatement = `✅ Signals are broadly aligned for a ${trend} thesis on ${ticker}. However, markets can reverse unexpectedly — always validate with broader market context and news catalysts.`;
  }

  const risks: Risk[] = [
    {
      title: "Market & Macro Risk",
      description:
        "Broader market conditions (interest rates, inflation, geopolitical events) can override technical signals. No analysis is immune to macro shocks.",
    },
    {
      title: "Rate Limit & Data Freshness",
      description:
        "This analysis uses daily closing prices and may not reflect intraday movements. Free API tier data may be delayed or rate-limited.",
    },
    {
      title: "Historical Pattern Limitations",
      description:
        "Technical indicators are based on historical price action and do not guarantee future results. Past performance is not indicative of future performance.",
    },
  ];

  if (isHighVolatility) {
    risks.push({
      title: "Elevated Volatility",
      description: `${ticker} is exhibiting above-average volatility (${(volatility * 100).toFixed(2)}% daily std dev). This increases risk on both long and short positions significantly.`,
    });
  }

  if (rsi > 75 || rsi < 25) {
    risks.push({
      title: "Extreme RSI Reading",
      description: `RSI at ${rsi} is at an extreme level. Mean reversion risk is elevated — these readings often precede sharp price corrections.`,
    });
  }

  if (crossover === "death") {
    risks.push({
      title: "Death Cross Formation",
      description:
        "A death cross can accelerate selling pressure as algorithmic and institutional strategies respond to the signal with position reductions.",
    });
  }

  const verdictMap: Record<string, string> = {
    bullish: `The reviewer finds a moderately ${score >= 70 ? "strong" : "weak"} case for ${ticker}'s bullish thesis — proceed with disciplined position sizing and stop-loss management.`,
    bearish: `The reviewer identifies ${score >= 70 ? "credible" : "mixed"} bearish signals for ${ticker} — consider defensive positioning or avoid new long entries until trend reversal confirmation.`,
    sideways: `${ticker} lacks conviction in either direction — the reviewer recommends patience and waiting for a confirmed breakout before committing capital.`,
  };
  const verdict = verdictMap[trend];

  return { confidenceScore: score, challengeStatement, risks, verdict };
}
