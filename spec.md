# StockMind — Decision Intelligence System

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- Stock ticker input with search UI
- Alpha Vantage HTTP outcall integration (backend proxies API calls to protect key)
- API key entry UI (stored in backend session state)
- Indicator Engine: RSI (14-period), 50-day SMA, 200-day SMA, support/resistance (swing highs/lows)
- Analysis Engine: trend classification (bullish/bearish/sideways), golden cross/death cross detection, RSI zone interpretation, natural language signal summary
- AI Reviewer Layer: contradiction detection, volatility warnings, confidence score (0-100%), challenge statements
- Structured output display: Trend, Explanation, Verification, Risks, Confidence Score sections
- Disclaimer: educational only, not financial advice

### Modify
N/A

### Remove
N/A

## Implementation Plan
1. Backend (Motoko): store API key in stable var, expose `setApiKey`, `getAnalysis(ticker)` which calls Alpha Vantage daily time series endpoint via HTTP outcall and returns raw OHLCV JSON
2. Frontend: fetch raw data from backend, run all indicator calculations client-side (RSI, SMA, support/resistance)
3. Analysis engine (frontend): classify trend, detect crossovers, interpret RSI zones, generate natural language output
4. AI Reviewer (frontend): run contradiction checks, compute confidence score, generate review commentary
5. Display results in structured dashboard cards
6. API key setup flow: if no key set, show prompt before analysis
