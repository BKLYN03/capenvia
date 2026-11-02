import { isDepartureCity, type DepartureCity } from "@/lib/api/public";

export function formatDepartureLabel(
  city: DepartureCity | null | undefined,
  countryCode: string | null | undefined,
  countryLabel: string | null | undefined,
): string {
  if (!isDepartureCity(city) || city.countryCode !== countryCode) return countryLabel ?? "";
  const place = city.regionName ? `${city.name} (${city.regionName})` : city.name;
  return [place, countryLabel].filter(Boolean).join(", ");
}
