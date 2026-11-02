"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

type RecommendationFactorsDialogProps = {
  reasons: string[];
  tradeoffs: string[];
  visibleReasonCount: number;
};

export function RecommendationFactorsDialog({
  reasons,
  tradeoffs,
  visibleReasonCount,
}: Readonly<RecommendationFactorsDialogProps>) {
  const hiddenReasons = reasons.slice(visibleReasonCount);
  const hiddenReasonCount = hiddenReasons.length;

  if (hiddenReasonCount <= 0 && tradeoffs.length === 0) {
    return null;
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className="inline-flex items-center rounded-full border border-emerald-500/15 bg-emerald-500/5 px-3 py-1 text-xs font-medium text-emerald-950/70 transition hover:border-emerald-500/30 hover:bg-emerald-500/10 hover:text-emerald-950"
        >
          +{hiddenReasonCount} autre
          {hiddenReasonCount > 1 ? "s" : ""} facteur
          {hiddenReasonCount > 1 ? "s" : ""} intégré
          {hiddenReasonCount > 1 ? "s" : ""} au score
        </button>
      </DialogTrigger>

      <DialogContent className="max-h-[85vh] overflow-y-auto rounded-2xl p-6 sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-3xl">
            Tous les facteurs intégrés au score
          </DialogTitle>

          <DialogDescription className="leading-6">
            Ces éléments complètent les signaux principaux déjà affichés sur la
            page. Ils aident à comprendre pourquoi cette destination ressort dans
            votre sélection.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-6 space-y-6">
          {hiddenReasons.length > 0 && (
            <section>
              <div className="mb-3 inline-flex rounded-full border border-emerald-500/20 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-950">
                Signaux favorables
              </div>

              <ul className="space-y-3">
                {hiddenReasons.map((reason, index) => (
                  <li
                    key={`${reason}-${index}`}
                    className="flex gap-3 rounded-2xl border bg-white/80 p-4 text-sm leading-6"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-xs font-semibold text-emerald-700">
                      {index + 1}
                    </span>

                    <span>{reason}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {tradeoffs.length > 0 && (
            <section>
              <div className="mb-3 inline-flex rounded-full border border-amber-500/20 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-950">
                À garder en tête
              </div>

              <ul className="space-y-3">
                {tradeoffs.map((tradeoff, index) => (
                  <li
                    key={`${tradeoff}-${index}`}
                    className="flex gap-3 rounded-2xl border border-amber-500/20 bg-amber-50/70 p-4 text-sm leading-6 text-amber-950"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-500/10 text-xs font-semibold text-amber-800">
                      {index + 1}
                    </span>

                    <span>{tradeoff}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
