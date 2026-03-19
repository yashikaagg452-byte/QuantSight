export interface PriceData {
  date: string;
  close: number;
  open: number;
  high: number;
  low: number;
}

/** Calculate RSI (14-period). Input: prices newest-first */
export function calcRSI(prices: number[], period = 14): number {
  if (prices.length < period + 1) return 50;

  const reversed = [...prices].reverse();
  const gains: number[] = [];
  const losses: number[] = [];

  for (let i = 1; i < reversed.length; i++) {
    const change = reversed[i] - reversed[i - 1];
    gains.push(change > 0 ? change : 0);
    losses.push(change < 0 ? Math.abs(change) : 0);
  }

  let avgGain = gains.slice(0, period).reduce((a, b) => a + b, 0) / period;
  let avgLoss = losses.slice(0, period).reduce((a, b) => a + b, 0) / period;

  for (let i = period; i < gains.length; i++) {
    avgGain = (avgGain * (period - 1) + gains[i]) / period;
    avgLoss = (avgLoss * (period - 1) + losses[i]) / period;
  }

  if (avgLoss === 0) return 100;
  const rs = avgGain / avgLoss;
  return Math.round((100 - 100 / (1 + rs)) * 10) / 10;
}

/** Calculate SMA. Input: prices newest-first */
export function calcSMA(prices: number[], period: number): number {
  if (prices.length < period) return prices[0] ?? 0;
  const slice = prices.slice(0, period);
  return slice.reduce((a, b) => a + b, 0) / period;
}

export interface SupportResistance {
  supports: number[];
  resistances: number[];
}

/** Find swing highs/lows in recent 60 days for support/resistance levels */
export function calcSupportResistance(
  priceData: PriceData[],
): SupportResistance {
  const recent = priceData.slice(0, 60);
  const highs: number[] = [];
  const lows: number[] = [];

  for (let i = 1; i < recent.length - 1; i++) {
    const prev = recent[i - 1];
    const curr = recent[i];
    const next = recent[i + 1];
    if (curr.high > prev.high && curr.high > next.high) {
      highs.push(curr.high);
    }
    if (curr.low < prev.low && curr.low < next.low) {
      lows.push(curr.low);
    }
  }

  const mergedResistances = mergeLevels(highs.sort((a, b) => b - a));
  const mergedSupports = mergeLevels(lows.sort((a, b) => a - b));

  return {
    resistances: mergedResistances.slice(0, 3),
    supports: mergedSupports.slice(0, 3),
  };
}

function mergeLevels(sortedLevels: number[]): number[] {
  const merged: number[] = [];
  for (const level of sortedLevels) {
    const last = merged[merged.length - 1];
    if (last === undefined || Math.abs(level - last) / last > 0.005) {
      merged.push(Math.round(level * 100) / 100);
    }
  }
  return merged;
}

/** Calculate volatility as std dev of last 20 daily returns */
export function calcVolatility(prices: number[]): number {
  const slice = prices.slice(0, 21);
  if (slice.length < 2) return 0;
  const returns: number[] = [];
  for (let i = 0; i < slice.length - 1; i++) {
    returns.push((slice[i] - slice[i + 1]) / slice[i + 1]);
  }
  const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
  const variance =
    returns.reduce((a, b) => a + (b - mean) ** 2, 0) / returns.length;
  return Math.sqrt(variance);
}

/** Parse Alpha Vantage TIME_SERIES_DAILY_ADJUSTED response */
export function parseAlphaVantageData(jsonStr: string): PriceData[] {
  const data = JSON.parse(jsonStr) as Record<string, unknown>;

  if (data["Error Message"] || data.Note || data.Information) {
    const msg =
      (data["Error Message"] as string) ||
      (data.Note as string) ||
      (data.Information as string);
    throw new Error(msg);
  }

  const series = data["Time Series (Daily)"] as
    | Record<string, Record<string, string>>
    | undefined;
  if (!series) throw new Error("No daily time series data found.");

  return Object.entries(series)
    .map(([date, vals]) => ({
      date,
      close: Number.parseFloat(vals["5. adjusted close"] || vals["4. close"]),
      open: Number.parseFloat(vals["1. open"]),
      high: Number.parseFloat(vals["2. high"]),
      low: Number.parseFloat(vals["3. low"]),
    }))
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}
