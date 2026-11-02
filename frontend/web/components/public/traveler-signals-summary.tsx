import { Sparkles } from "lucide-react";

function formatCompactScore(score: number | null | undefined) {
  if (score === null || score === undefined || Number.isNaN(score)) {
    return "-";
  }

  return Math.round(score).toString();
}

type TravelerSignalsSummaryProps = {
  analyzedReviewCount: number | null | undefined;
  vibeScore: number | null | undefined;
  priceScore: number | null | undefined;
  cleanlinessScore: number | null | undefined;
};

function SignalPill({
  label,
  value,
}: {
  label: string;
  value: number | null | undefined;
}) {
  return (
    <div className="rounded-xl bg-white/65 px-2.5 py-2 text-center">
      <p className="text-[10px] font-medium uppercase tracking-wide text-emerald-950/55">
        {label}
      </p>

      <p className="mt-0.5 text-xs font-semibold tabular-nums text-emerald-950">
        {formatCompactScore(value)}
      </p>
    </div>
  );
}

export function TravelerSignalsSummary({
  analyzedReviewCount,
  vibeScore,
  priceScore,
  cleanlinessScore,
}: TravelerSignalsSummaryProps) {
  const reviewCount = analyzedReviewCount ?? 0;

  if (reviewCount <= 0) {
    return null;
  }

  return (
    <div className="min-h-[94px] rounded-2xl border border-emerald-500/15 bg-emerald-500/8 p-3 text-xs text-emerald-950/80">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 font-medium text-emerald-950">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Preuves voyageurs</span>
        </div>

        <span className="shrink-0 rounded-full bg-white/65 px-2 py-0.5 text-[10px] font-medium text-emerald-950/70">
          {reviewCount} avis
        </span>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2">
        <SignalPill label="Ambiance" value={vibeScore} />
        <SignalPill label="Prix" value={priceScore} />
        <SignalPill label="Propreté" value={cleanlinessScore} />
      </div>
    </div>
  );
}
