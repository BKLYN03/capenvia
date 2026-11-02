import type { DepartureCity } from "./api/public";

export type TransportDestination = { id: string; name: string; countryName: string | null };
export type TransportDeparture = { countryCode: string; city: DepartureCity | null };
export const TRANSPORT_COUNTRIES: Readonly<Record<string, string>> = Object.freeze({
  FR: "France", BE: "Belgique", CH: "Suisse", CA: "Canada", US: "États-Unis", MA: "Maroc",
});
export const ROME2RIO_HOME = "https://www.rome2rio.com/fr/";
export function isTransportSessionId(value: unknown): value is string {
  return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}
function record(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown> : null;
}
function placePart(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const text = value.normalize("NFC").trim().replace(/\s+/g, " ");
  return text.length > 0 && text.length <= 160
    && !/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069/\\?#<>:|]/u.test(value) ? text : null;
}
export function transportCountry(value: unknown): string {
  const code = typeof value === "string" ? value.trim().toUpperCase() : "";
  return Object.hasOwn(TRANSPORT_COUNTRIES, code) ? code : "";
}
export function readTransportDeparture(value: unknown): TransportDeparture {
  const intent = record(value);
  const countryCode = transportCountry(intent?.departureCountryCode);
  const c = record(intent?.departureCity);
  const valid = c && countryCode && c.countryCode === countryCode
    && typeof c.id === "number" && Number.isSafeInteger(c.id) && c.id > 0
    && placePart(c.name) && (c.regionName === null || typeof c.regionName === "string")
    && typeof c.latitude === "number" && Number.isFinite(c.latitude) && Math.abs(c.latitude) <= 90
    && typeof c.longitude === "number" && Number.isFinite(c.longitude) && Math.abs(c.longitude) <= 180;
  return { countryCode, city: valid ? c as DepartureCity : null };
}
export function transportCityLabel(city: DepartureCity | null): string {
  if (!city) return "";
  return [city.name, city.regionName, TRANSPORT_COUNTRIES[city.countryCode]].filter(Boolean).join(", ");
}
function segment(parts: unknown[]): string | null {
  const clean = parts.filter((part) => part !== null && part !== undefined && part !== "").map(placePart);
  if (!clean.length || clean.some((part) => part === null)) return null;
  const text = [...new Set(clean)].join("-").replace(/[\s,]+/g, "-");
  return encodeURIComponent(text).replace(/[!'()*]/g, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`);
}
export function buildTransportSearchUrl(departure: TransportDeparture, destination: TransportDestination): string | null {
  const { city, countryCode } = readTransportDeparture({
    departureCountryCode: departure.countryCode, departureCity: departure.city,
  });
  if (!city || !placePart(destination.name) || !placePart(destination.countryName)) return null;
  const origin = segment([city.name, city.regionName, TRANSPORT_COUNTRIES[countryCode]]);
  const target = segment([destination.name, destination.countryName]);
  return origin && target ? `${ROME2RIO_HOME}s/${origin}/${target}` : null;
}
export async function loadTransportDeparture(
  sessionId: string, destinationId: string,
  loaders: { session: (id: string) => Promise<unknown>; intent: (id: string) => Promise<unknown> },
  isCurrent: () => boolean = () => true,
): Promise<TransportDeparture> {
  if (!isTransportSessionId(sessionId)) throw new Error("Invalid session");
  const session = record(await loaders.session(sessionId));
  if (!isCurrent()) throw new Error("Cancelled");
  if (!session || typeof session.sessionId !== "string"
      || session.sessionId.toLowerCase() !== sessionId.toLowerCase()
      || !isTransportSessionId(session.tripIntentId) || !Array.isArray(session.results)
      || !session.results.some((result) => record(result)?.destinationId === destinationId)) {
    throw new Error("Unrelated session");
  }
  const intent = record(await loaders.intent(session.tripIntentId));
  if (!isCurrent()) throw new Error("Cancelled");
  if (!intent || typeof intent.id !== "string" || intent.id.toLowerCase() !== session.tripIntentId.toLowerCase()) {
    throw new Error("Unrelated intent");
  }
  return readTransportDeparture(intent);
}
