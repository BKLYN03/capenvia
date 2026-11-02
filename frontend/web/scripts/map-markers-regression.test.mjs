import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) =>
  readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

const renderer = read("components/maps/decision-map.tsx");
const css = read("components/maps/decision-map.module.css");
const recommendations = read(
  "app/(public)/recommendations/[sessionId]/_components/recommendation-map.tsx",
);

test("map labels show rank only, while accessible names retain the score", () => {
  assert.match(recommendations, /markerLabel: String\(topResults\.findIndex/);
  assert.match(recommendations, /label:.*rang.*score.*sur 100/);
  assert.match(recommendations, /Les scores restent affichés dans la liste/);
  assert.doesNotMatch(recommendations, /function scoreColor|color: scoreColor/);
});

test("pins use safe SVG nodes, bottom anchors and no injected HTML", () => {
  assert.match(renderer, /document\.createElementNS\(ns, "svg"\)/);
  assert.match(renderer, /text\.textContent = label/);
  assert.match(renderer, /anchor: "bottom", offset: \[0, 1\]/);
  assert.doesNotMatch(
    renderer,
    /innerHTML|dangerouslySetInnerHTML|button\.style\.backgroundColor/,
  );
});

test("numbered pins and static destination pins share the same geometry", () => {
  assert.match(renderer, /if \(numbered\)/);
  assert.match(renderer, /document\.createElementNS\(ns, "circle"\)/);
  assert.match(
    renderer,
    /createMarkerGraphic\(point\.markerLabel, Boolean\(onSelect\)\)/,
  );
  assert.match(renderer, /button\.setAttribute\("role", "img"\)/);
});

test("targets, keyboard focus and high contrast are retained without marker animation", () => {
  assert.match(css, /width: 44px/);
  assert.match(css, /height: 48px/);
  assert.match(css, /button\.marker:focus-visible/);
  assert.match(css, /@media \(forced-colors: active\)/);
  assert.match(css, /\.marker\[role="img"\] \.markerShape/);
  assert.doesNotMatch(css, /@keyframes|animation:|transform:/);

  const marker = css.match(/\.marker \{([\s\S]*?)\n\}/)[1];
  assert.doesNotMatch(marker, /position:/);
});
