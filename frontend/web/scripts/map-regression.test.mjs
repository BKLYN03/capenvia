// Run from frontend/web with Node 24: node --test scripts/map-regression.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  geographicBounds,
  geodesicSegments,
  distanceKm,
  isValidPosition,
  openStreetMapUrl,
} from "../lib/maps/geometry.ts";
import { mapStyleConfig } from "../lib/maps/config.ts";
const read = (path) =>
  readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const paris = { lat: 48.8566, lng: 2.3522 };
const tokyo = { lat: 35.6762, lng: 139.6503 };

test("coordinates: zero and edges are valid, incomplete/invalid numbers are not", () => {
  for (const point of [
    { lat: 0, lng: 0 },
    { lat: 90, lng: 180 },
    { lat: -90, lng: -180 },
  ])
    assert.ok(isValidPosition(point));
  for (const point of [
    { lat: NaN, lng: 0 },
    { lat: 0, lng: Infinity },
    { lat: 91, lng: 0 },
    { lat: 0, lng: -181 },
    { lat: null, lng: 0 },
  ])
    assert.equal(isValidPosition(point), false);
});
test("Haversine distances preserve the rounded kilometre contract", () => {
  assert.equal(distanceKm(paris, paris), 0);
  assert.equal(distanceKm(paris, tokyo), 9712);
  assert.equal(distanceKm(paris, tokyo), distanceKm(tokyo, paris));
  assert.equal(distanceKm({ lat: 0, lng: 0 }, { lat: 0, lng: 180 }), 20015);
});
test("bounds ignore invalid points and handle empty/single destinations", () => {
  assert.equal(geographicBounds([]), null);
  assert.equal(geographicBounds([{ lat: 100, lng: 0 }]), null);
  const single = geographicBounds([paris]);
  for (const corner of single) {
    assert.ok(Math.abs(corner[0] - paris.lng) < 1e-9);
    assert.equal(corner[1], paris.lat);
  }
});
test("bounds cross the antimeridian on the short side", () => {
  const bounds = geographicBounds([
    { lat: 35, lng: 179 },
    { lat: -20, lng: -179 },
  ]);
  assert.deepEqual(bounds, [
    [179, -20],
    [181, 35],
  ]);
});
test("world-spanning bounds contain every point modulo 360", () => {
  const points = [
    paris,
    tokyo,
    { lat: 37.77, lng: -122.42 },
    { lat: -17, lng: 179 },
  ];
  const [[w, s], [e, n]] = geographicBounds(points);
  for (const p of points) {
    const x = w + ((((p.lng - w) % 360) + 360) % 360);
    assert.ok(x >= w - 1e-9 && x <= e + 1e-9);
    assert.ok(p.lat >= s && p.lat <= n);
  }
});
test("Mercator bounds clamp poles without changing the source coordinates", () => {
  const input = [
    { lat: -90, lng: 0 },
    { lat: 90, lng: 0 },
  ];
  const bounds = geographicBounds(input);
  assert.equal(bounds[0][1], -85.051129);
  assert.equal(bounds[1][1], 85.051129);
  assert.equal(input[0].lat, -90);
});
test("geodesics have finite samples and do not draw a line across the whole world", () => {
  for (const [a, b] of [
    [paris, tokyo],
    [
      { lat: 20, lng: 179 },
      { lat: 20, lng: -179 },
    ],
    [
      { lat: 0, lng: 0 },
      { lat: 0, lng: 180 },
    ],
    [
      { lat: 90, lng: 10 },
      { lat: -90, lng: 10 },
    ],
  ]) {
    const lines = geodesicSegments(a, b);
    assert.ok(lines.length);
    for (const line of lines) {
      assert.ok(line.length >= 2);
      line.forEach(([lng, lat], i) => {
        assert.ok(Number.isFinite(lng) && Number.isFinite(lat));
        assert.ok(Math.abs(lng) <= 180 && Math.abs(lat) <= 85.051129);
        if (i) assert.ok(Math.abs(lng - line[i - 1][0]) <= 180 + 1e-7);
      });
    }
  }
});
test("geodesic is empty for identical/invalid points, split for date-line crossings", () => {
  assert.deepEqual(geodesicSegments(paris, paris), []);
  assert.deepEqual(geodesicSegments({ lat: 100, lng: 0 }, paris), []);
  assert.equal(
    geodesicSegments({ lat: 20, lng: 179 }, { lat: 20, lng: -179 }).length,
    2,
  );
});
test("external link is coordinate-based and rejects invalid coordinates", () => {
  assert.equal(
    openStreetMapUrl({ lat: 0, lng: 0 }),
    "https://www.openstreetmap.org/?mlat=0&mlon=0#map=11/0/0",
  );
  assert.equal(openStreetMapUrl({ lat: 0, lng: NaN }), null);
});
test("style configuration is opt-in: no demo endpoint or automatic fallback provider", () => {
  for (const value of [
    undefined,
    "",
    "  ",
    "https://user:secret@example.com/style.json",
    "//example.com/style.json",
    "javascript:alert(1)",
    "data:application/json,{}",
    "http://example.com/style.json",
    "/\\evil/style.json",
    "/\n/evil",
  ])
    assert.equal(mapStyleConfig(value), null);
});
test("HTTPS, same-origin and explicitly local HTTP styles are accepted", () => {
  assert.deepEqual(mapStyleConfig("/maps/brand.json"), {
    url: "/maps/brand.json",
    mapTiler: false,
  });
  assert.equal(
    mapStyleConfig("http://localhost:8080/style.json").url,
    "http://localhost:8080/style.json",
  );
  assert.equal(
    mapStyleConfig(
      "https://api.maptiler.com/maps/example/style.json?key=public",
    ).mapTiler,
    true,
  );
  assert.equal(
    mapStyleConfig("https://api.maptiler.com.evil.test/style.json").mapTiler,
    false,
  );
});
test("Google rendering is removed from all three rendering call sites", () => {
  for (const path of [
    "components/maps/decision-map.tsx",
    "app/(public)/recommendations/[sessionId]/_components/recommendation-map.tsx",
    "app/(public)/destinations/[slug]/page.tsx",
    "app/(admin)/admin/destinations/_components/create-destination-form.tsx",
  ]) {
    const text = read(path);
    assert.doesNotMatch(
      text,
      /@vis\.gl\/react-google-maps|google\.maps|google\.com\/maps|GOOGLE_MAPS_API_KEY/,
    );
  }
});
test("country reverse geocoding is still present and explicitly separate", () => {
  assert.match(
    read("app/(public)/trip-intent/_components/departure-country-locator.tsx"),
    /useMapsLibrary\("geocoding"\)/,
  );
});
test("navigation keeps encoded session context", () => {
  const text = read(
    "app/(public)/recommendations/[sessionId]/_components/recommendation-map.tsx",
  );
  assert.match(text, /encodeURIComponent\(result\.slug\)/);
  assert.match(text, /fromSession=\$\{encodeURIComponent\(sessionId\)\}/);
});
test("geolocation is explicit, cancellable and ignores stale callbacks", () => {
  const text = read(
    "app/(public)/recommendations/[sessionId]/_components/recommendation-map.tsx",
  );
  assert.match(text, /onClick=\{requestLocation\}/);
  assert.match(text, /id !== locationRequest\.current/);
  assert.match(text, /Retirer ma position/);
  assert.match(text, /Annuler/);
  assert.doesNotMatch(text, /watchPosition|localStorage|sessionStorage/);
});
test("SDK loading, cleanup and attribution are not removed", () => {
  const text = read("components/maps/decision-map.tsx");
  assert.match(text, /import\("maplibre-gl"\)/);
  assert.match(text, /map\.remove\(\)/);
  assert.match(text, /observer\?\.disconnect\(\)/);
  assert.match(text, /attributionControl: \{ compact: false \}/);
  assert.match(text, /api\.maptiler\.com\/resources\/logo\.svg/);
  assert.doesNotMatch(text, /innerHTML|dangerouslySetInnerHTML/);
});
test("destination embedded map only mounts after disclosure opens", () => {
  const text = read("components/maps/location-map.tsx");
  assert.match(text, /onToggle=/);
  assert.match(text, /\{open &&/);
});
test("security targets are pinned and the shadcn CLI is not an app dependency", () => {
  const manifest = JSON.parse(read("package.json"));

  assert.equal(manifest.dependencies["maplibre-gl"], "6.16.0");
  assert.equal(manifest.dependencies.next, "16.4.3");
  assert.equal(manifest.devDependencies["eslint-config-next"], "16.4.3");
  assert.equal(manifest.dependencies.shadcn, undefined);
  assert.equal(manifest.devDependencies.shadcn, undefined);
});
test("MapLibre loading uses ESM namespace exports without a v5 default export", () => {
  const text = read("components/maps/decision-map.tsx");

  assert.match(text, /\.then\(\(sdk\) =>/);
  assert.match(text, /\.then\(\(\{ Marker: MapMarker \}\) =>/);
  assert.doesNotMatch(text, /module\.default|require\(["']maplibre-gl["']\)/);
});
test("the bundler emits the matching MapLibre 6 worker before map creation", () => {
  const text = read("components/maps/decision-map.tsx");

  assert.match(
    text,
    /sdk\.setWorkerUrl\(\s*new URL\(\s*"maplibre-gl\/dist\/maplibre-gl-worker\.mjs",\s*import\.meta\.url,/,
  );

  assert.ok(
    text.indexOf("sdk.setWorkerUrl(") < text.indexOf("new sdk.Map("),
  );

  assert.doesNotMatch(
    text,
    /https?:\/\/[^"'\s]*maplibre-gl[^"'\s]*\.m?js/,
  );
});
test("removing the shadcn CLI preserves its CSS through a local import", () => {
  const globals = read("app/globals.css");
  const compat = read("app/shadcn-compat.css");

  assert.doesNotMatch(globals, /@import\s+["']shadcn(?:\/|["'])/);
  assert.match(globals, /@import\s+["']\.\/shadcn-compat\.css["']/);

  for (const variant of [
    "open", "closed", "checked", "unchecked", "selected",
    "disabled", "active", "horizontal", "vertical",
  ]) {
    assert.ok(compat.includes(`@custom-variant data-${variant}`));
  }

  assert.match(compat, /@keyframes accordion-down/);
  assert.match(compat, /@keyframes accordion-up/);
  assert.match(compat, /@utility no-scrollbar/);
});
