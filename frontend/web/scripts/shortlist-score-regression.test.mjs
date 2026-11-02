import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Script } from "node:vm";

// Source-level guard of the actual metric definition and render expression.
// This is not a full React/Next.js rendering test.
const frontend = readFileSync(new URL(
  "../app/(public)/recommendations/[sessionId]/page.tsx", import.meta.url
), "utf8").replace(/\r\n/g, "\n");
const backend = readFileSync(new URL(
  "../../../backend/src/main/java/com/destimatch/recommendations/service/RecommendationService.java",
  import.meta.url
), "utf8").replace(/\r\n/g, "\n");

const backendMethod = backend.match(
  /private int calculateWishlistAdjustment\([\s\S]*?\n    \}/
)?.[0];
assert.ok(backendMethod, "Wishlist calculation not found; review this source guard.");
const capMatch = backendMethod.match(/return Math\.clamp\(adjustment,\s*0,\s*(\d+)\);/);
assert.ok(capMatch, "Backend wishlist cap not found; review the actual rule.");
const backendCap = Number(capMatch[1]);

const scoreBlock = frontend.match(/function ScoreBreakdown\([\s\S]*?\n\}(?=\n|$)/)?.[0];
assert.ok(scoreBlock, "ScoreBreakdown component not found; review this source guard.");
const itemsExpression = scoreBlock.match(
  /\bconst items\s*=\s*(\[[\s\S]*?\]\.filter\([\s\S]*?\));/
)?.[1];
assert.ok(itemsExpression, "Metric array/filter not found; review this source guard.");
const definitions = [...scoreBlock.matchAll(/\{[^}]*\bvalue:\s*breakdown\.wishlistFit\b[^}]*\}/g)];
assert.equal(definitions.length, 1, "Expected exactly one saved-destination metric definition.");
const label = definitions[0][0].match(/\blabel:\s*"([^"]+)"/)?.[1];
assert.ok(label, "Saved-destination metric label not found.");
const displayExpression = scoreBlock.match(/<dd>\s*\{([\s\S]*?)\}\s*<\/dd>/)?.[1];
assert.ok(displayExpression, "Metric render expression not found; review this source guard.");
const configureMetrics = new Script(`(${itemsExpression})`);
const renderValue = new Script(`(${displayExpression})`);

function breakdown(wishlistFit) {
  return { tagAffinity: 60, contextFit: 5, dataConfidence: 14,
    evidenceScore: 0, profileFit: 0, feedbackFit: 0, wishlistFit };
}
function getItems(value) {
  return configureMetrics.runInNewContext({ breakdown: breakdown(value) }, { timeout: 1000 });
}
function getSavedItems(value) {
  return getItems(value).filter(item => item.label === label);
}
function displayScore(item) {
  return renderValue.runInNewContext({ item }, { timeout: 1000 });
}

test("Saved-destination metric maximum matches the actual backend cap", () => {
  const items = getSavedItems(1);
  assert.equal(items.length, 1);
  assert.equal(items[0].max, backendCap);
});
test("Zero and missing adjustments do not create a saved-destination metric", () => {
  for (const value of [0, null, undefined]) assert.equal(getSavedItems(value).length, 0);
});
for (const value of new Set([1, 4, backendCap])) {
  test(`Saved-destination adjustment ${value} keeps its actual value and denominator`, () => {
    const items = getSavedItems(value);
    assert.equal(items.length, 1);
    assert.equal(items[0].value, value, "Do not rescale the backend value.");
    assert.equal(displayScore(items[0]), `${value}/${backendCap}`);
  });
}
test("The display does not silently clamp a supplied positive value", () => {
  const value = backendCap + 1;
  assert.equal(displayScore(getSavedItems(value)[0]), `${value}/${backendCap}`);
});
test("Other capped metrics retain their formatting", () => {
  for (const [value, max] of [[60, 60], [5, 25], [14, 15]])
    assert.equal(displayScore({ value, max }), `${value}/${max}`);
});
test("Uncapped adjustments retain signed formatting", () => {
  for (const [value, expected] of [[2, "+2"], [-2, "-2"], [0, "0"]])
    assert.equal(displayScore({ value, max: null }), expected);
});
test("Building metric items does not mutate the supplied breakdown", () => {
  const input = breakdown(4);
  const before = structuredClone(input);
  configureMetrics.runInNewContext({ breakdown: input }, { timeout: 1000 });
  assert.deepEqual(input, before);
});
