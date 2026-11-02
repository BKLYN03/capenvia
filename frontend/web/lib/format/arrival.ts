import type { PublicDestinationArrivalPoint } from "../api/public";

export function arrivalKindLabel(kind: string): string | null {
  switch (kind) {
    case "airport": return "Aéroport";
    case "train_station": return "Gare";
    case "port": return "Port";
    default: return null;
  }
}

export function arrivalSourceUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const text = value.trim();
  if (!text || /\s/u.test(text)) return null;
  try {
    const url = new URL(text);
    return url.protocol === "https:" && !url.username && !url.password
      ? url.href : null;
  } catch { return null; }
}

export function arrivalDateLabel(value: unknown): string | null {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/u.test(value)) return null;
  const date = new Date(`${value}T00:00:00Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) return null;
  return new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "UTC" }).format(date);
}

export function visibleArrivalPoints(
  points: readonly PublicDestinationArrivalPoint[] | null | undefined,
): PublicDestinationArrivalPoint[] {
  if (!Array.isArray(points)) return [];
  return points.filter((point) => point && typeof point.kind === "string"
    && arrivalKindLabel(point.kind) !== null
    && typeof point.name === "string" && point.name.trim().length > 0
    && typeof point.sourceName === "string" && point.sourceName.trim().length > 0
    && arrivalSourceUrl(point.sourceUrl) !== null
    && arrivalDateLabel(point.verifiedOn) !== null);
}
