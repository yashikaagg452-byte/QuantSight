import { Progress } from "@/components/ui/progress";
import type { ReviewResult } from "@/reviewer";
import { Info, ShieldAlert } from "lucide-react";

interface AIReviewerCardProps {
  review: ReviewResult;
}

export default function AIReviewerCard({ review }: AIReviewerCardProps) {
  const scoreColor =
    review.confidenceScore >= 70
      ? "text-teal"
      : review.confidenceScore >= 50
        ? "text-yellow-accent"
        : "text-red-accent";

  return (
    <div className="card-surface p-5" data-ocid="reviewer.card">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-yellow-accent" />
          <h3 className="text-sm font-semibold text-foreground">AI Reviewer</h3>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-lg font-bold ${scoreColor}`}>
            {review.confidenceScore}%
          </span>
          <Info className="w-4 h-4 text-muted-foreground" />
        </div>
      </div>

      <div className="mb-1">
        <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
          <span>Confidence Score</span>
          <span className={scoreColor}>
            {review.confidenceScore >= 70
              ? "High"
              : review.confidenceScore >= 50
                ? "Medium"
                : "Low"}
          </span>
        </div>
        <Progress value={review.confidenceScore} className="h-2 bg-white/5" />
      </div>

      <div className="mt-4 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] text-xs text-muted-foreground leading-relaxed">
        {review.challengeStatement}
      </div>

      <p className="mt-4 text-xs text-foreground/80 italic leading-relaxed pb-4 border-b border-white/5">
        {review.verdict}
      </p>

      <div className="mt-4">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Risk Warnings
        </p>
        <div className="space-y-3">
          {review.risks.map((risk) => (
            <div
              key={risk.title}
              className="flex gap-3"
              data-ocid="reviewer.item.1"
            >
              <div
                className="w-1 rounded-full bg-red-accent flex-shrink-0 opacity-70"
                style={{ minHeight: "2.5rem" }}
              />
              <div>
                <p className="text-sm font-semibold text-foreground">
                  {risk.title}
                </p>
                <p className="text-xs text-muted-foreground leading-relaxed mt-0.5">
                  {risk.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
