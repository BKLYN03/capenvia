import type { RecommendationResult } from "@/lib/api/public";

// Presentation only: keep historical API data and all scoring rules unchanged.
const DURATION_LABELS = new Map<string, string>([
  ["Accessibilité cohérente pour une semaine de voyage",
    "Accessibilité cohérente avec la durée prévue"],
  ["Distance raisonnable pour une semaine de voyage",
    "Distance raisonnable pour la durée prévue"],
  ["Transport à vérifier pour une semaine de voyage",
    "Transport à vérifier pour la durée prévue"],
  ["Destination lointaine pour une semaine de voyage",
    "Destination lointaine pour la durée prévue"],
]);

export function formatRecommendationDurationText(text: string): string {
  return DURATION_LABELS.get(text) ?? text;
}

export function presentRecommendationDuration(
  result: RecommendationResult,
): RecommendationResult {
  const summary = result.accessibilitySummary;
  return {
    ...result,
    reasons: result.reasons.map(formatRecommendationDurationText),
    tradeoffs: result.tradeoffs.map(formatRecommendationDurationText),
    accessibilitySummary: summary ? {
      ...summary,
      description: formatRecommendationDurationText(summary.description),
      tradeoffs: summary.tradeoffs.map(formatRecommendationDurationText),
    } : summary,
  };
}
