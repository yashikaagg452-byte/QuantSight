import type { AnalysisResult } from "@/analysis";
import { Brain, Info } from "lucide-react";

interface AIAnalysisCardProps {
  analysis: AnalysisResult;
  ticker: string;
}

export default function AIAnalysisCard({
  analysis,
  ticker,
}: AIAnalysisCardProps) {
  const trendColors = {
    bullish: "text-teal bg-teal/10 border-teal/20",
    bearish: "text-red-accent bg-red-accent/10 border-red-accent/20",
    sideways: "text-yellow-accent bg-yellow-accent/10 border-yellow-accent/20",
  };

  return (
    <div className="card-surface p-5" data-ocid="analysis.card">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Brain className="w-4 h-4 text-teal" />
          <h3 className="text-sm font-semibold text-foreground">AI Analysis</h3>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`text-xs font-semibold px-2.5 py-1 rounded-full border capitalize ${
              trendColors[analysis.trend]
            }`}
          >
            {analysis.trend}
          </span>
          <Info className="w-4 h-4 text-muted-foreground" />
        </div>
      </div>

      <p className="text-sm text-muted-foreground leading-relaxed mb-5 pb-5 border-b border-white/5">
        {analysis.summary}
      </p>

      <div>
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          {analysis.trend === "bullish"
            ? "Positive Catalysts"
            : analysis.trend === "bearish"
              ? "Bearish Signals"
              : "Key Observations"}
        </p>
        <div className="space-y-3">
          {analysis.catalysts.map((cat) => (
            <div
              key={cat.title}
              className="flex gap-3"
              data-ocid="analysis.item.1"
            >
              <div
                className="w-1 rounded-full bg-teal flex-shrink-0"
                style={{ minHeight: "2.5rem" }}
              />
              <div>
                <p className="text-sm font-semibold text-foreground">
                  {cat.title}
                </p>
                <p className="text-xs text-muted-foreground leading-relaxed mt-0.5">
                  {cat.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {analysis.crossover !== "none" && (
        <div
          className={`mt-4 p-3 rounded-xl text-xs font-medium ${
            analysis.crossover === "golden"
              ? "bg-teal/10 border border-teal/20 text-teal"
              : "bg-red-accent/10 border border-red-accent/20 text-red-accent"
          }`}
        >
          {analysis.crossover === "golden"
            ? `✨ Golden Cross confirmed on ${ticker} — historically bullish signal`
            : `💀 Death Cross confirmed on ${ticker} — historically bearish signal`}
        </div>
      )}
    </div>
  );
}
