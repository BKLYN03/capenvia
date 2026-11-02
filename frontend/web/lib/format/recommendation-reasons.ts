// Presentation only: never changes scores, persisted reasons or card summaries.
function isLimitedReviewNotice(text: string): boolean {
  const normalized = text.normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase().trim().replace(/\s+/gu, " ").replace(/[.!]$/, "");
  return normalized === "avis voyageurs encore limites sur cette destination"
    || normalized === "avis voyageurs encore limites pour confirmer ce match";
}

export function classifyRecommendationReasons(
  reasons: readonly string[],
  tradeoffs: readonly string[],
): { favorableReasons: string[]; warnings: string[] } {
  const favorableReasons: string[] = [];
  const warnings = [...new Set(tradeoffs)];
  let reviewLimitAlreadyShown = warnings.some(isLimitedReviewNotice);

  for (const reason of new Set(reasons)) {
    if (!isLimitedReviewNotice(reason)) {
      favorableReasons.push(reason);
    } else if (!reviewLimitAlreadyShown) {
      warnings.push(reason);
      reviewLimitAlreadyShown = true;
    }
  }
  return { favorableReasons, warnings };
}
