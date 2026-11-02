export type MapPosition = { lat: number; lng: number };
const RADIUS_KM = 6371;
const rad = (degrees: number) => (degrees * Math.PI) / 180;
const deg = (radians: number) => (radians * 180) / Math.PI;
export const wrapLongitude = (value: number) =>
  ((((value + 180) % 360) + 360) % 360) - 180;
export const mercatorLatitude = (value: number) =>
  Math.max(-85.051129, Math.min(85.051129, value));

export function isValidPosition(point: MapPosition): boolean {
  return (
    Number.isFinite(point.lat) &&
    Math.abs(point.lat) <= 90 &&
    Number.isFinite(point.lng) &&
    Math.abs(point.lng) <= 180
  );
}

export function distanceKm(from: MapPosition, to: MapPosition): number {
  const h =
    Math.sin(rad(to.lat - from.lat) / 2) ** 2 +
    Math.cos(rad(from.lat)) *
      Math.cos(rad(to.lat)) *
      Math.sin(rad(to.lng - from.lng) / 2) ** 2;
  const clamped = Math.max(0, Math.min(1, h));
  return Math.round(
    RADIUS_KM * 2 * Math.atan2(Math.sqrt(clamped), Math.sqrt(1 - clamped)),
  );
}

// Fit the smallest longitude interval, including destinations across the date line.
export function geographicBounds(
  points: MapPosition[],
): [[number, number], [number, number]] | null {
  const valid = points.filter(isValidPosition);
  if (!valid.length) return null;
  const longitudes = valid
    .map((p) => (p.lng + 360) % 360)
    .sort((a, b) => a - b);
  let largestGap = -1;
  let start = 0;
  for (let i = 0; i < longitudes.length; i++) {
    const next =
      longitudes[(i + 1) % longitudes.length] +
      (i === longitudes.length - 1 ? 360 : 0);
    if (next - longitudes[i] > largestGap) {
      largestGap = next - longitudes[i];
      start = (i + 1) % longitudes.length;
    }
  }
  const west = wrapLongitude(longitudes[start]);
  return [
    [west, Math.min(...valid.map((p) => mercatorLatitude(p.lat)))],
    [
      west + 360 - largestGap,
      Math.max(...valid.map((p) => mercatorLatitude(p.lat))),
    ],
  ];
}

// Spherical interpolation, not a straight Mercator line or a transport route.
export function geodesicSegments(
  from: MapPosition,
  to: MapPosition,
): number[][][] {
  if (!isValidPosition(from) || !isValidPosition(to)) return [];
  const vector = (p: MapPosition) => [
    Math.cos(rad(p.lat)) * Math.cos(rad(p.lng)),
    Math.cos(rad(p.lat)) * Math.sin(rad(p.lng)),
    Math.sin(rad(p.lat)),
  ];
  const a = vector(from),
    b = vector(to);
  const dot = Math.max(
    -1,
    Math.min(
      1,
      a.reduce((sum, v, i) => sum + v * b[i], 0),
    ),
  );
  const angle = Math.acos(dot);
  if (angle < 1e-8) return [];
  const tangent = b.map((v, i) => v - dot * a[i]);
  let norm = Math.hypot(...tangent);
  if (norm < 1e-8) {
    // Antipodal points have no unique shortest arc. Pick a stable orthogonal plane.
    const axis = Math.abs(a[2]) < 0.9 ? [0, 0, 1] : [0, 1, 0];
    const projection = axis.reduce((sum, v, i) => sum + v * a[i], 0);
    axis.forEach((v, i) => {
      tangent[i] = v - projection * a[i];
    });
    norm = Math.hypot(...tangent);
  }
  const direction = tangent.map((v) => v / norm);
  const samples: number[][] = [];
  for (let i = 0; i <= 64; i++) {
    const t = (angle * i) / 64;
    const v = a.map((x, j) => x * Math.cos(t) + direction[j] * Math.sin(t));
    samples.push([
      wrapLongitude(deg(Math.atan2(v[1], v[0]))),
      mercatorLatitude(deg(Math.atan2(v[2], Math.hypot(v[0], v[1])))),
    ]);
  }
  const segments: number[][][] = [[samples[0]]];
  for (let i = 1; i < samples.length; i++) {
    const previous = samples[i - 1],
      next = samples[i];
    if (Math.abs(next[0] - previous[0]) > 180) {
      const unwrapped = next[0] + (next[0] < previous[0] ? 360 : -360);
      const boundary = unwrapped > previous[0] ? 180 : -180;
      const ratio = (boundary - previous[0]) / (unwrapped - previous[0]);
      const latitude = previous[1] + ratio * (next[1] - previous[1]);
      segments[segments.length - 1].push([boundary, latitude]);
      segments.push([[-boundary, latitude]]);
    }
    segments[segments.length - 1].push(next);
  }
  return segments.filter((segment) => segment.length > 1);
}

export function openStreetMapUrl(point: MapPosition, zoom = 11): string | null {
  if (!isValidPosition(point)) return null;
  return `https://www.openstreetmap.org/?mlat=${point.lat}&mlon=${point.lng}#map=${zoom}/${point.lat}/${point.lng}`;
}
