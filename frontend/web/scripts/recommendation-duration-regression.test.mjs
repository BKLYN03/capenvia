import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";

const source = readFileSync(new URL(
  "../lib/format/recommendation-duration.ts", import.meta.url
), "utf8");
const { formatRecommendationDurationText: format, presentRecommendationDuration: present } =
  await import(`data:text/javascript;base64,${Buffer.from(stripTypeScriptTypes(source)).toString("base64")}`);
const pairs = [
  ["Accessibilité cohérente pour une semaine de voyage", "Accessibilité cohérente avec la durée prévue"],
  ["Distance raisonnable pour une semaine de voyage", "Distance raisonnable pour la durée prévue"],
  ["Transport à vérifier pour une semaine de voyage", "Transport à vérifier pour la durée prévue"],
  ["Destination lointaine pour une semaine de voyage", "Destination lointaine pour la durée prévue"],
];
for (const [before, after] of pairs) {
  test(`Duration wording: ${before}`, () => assert.equal(format(before), after));
}
function fixture() {
  return {
    destinationId: "porto", slug: "porto", score: 42,
    reasons: [pairs[0][0], "Autre raison", pairs[1][0], pairs[0][0]],
    tradeoffs: [pairs[2][0], pairs[3][0]],
    accessibilitySummary: {
      level: "warning", label: "Transport à anticiper", description: pairs[3][0],
      tradeoffs: [pairs[2][0], "Autre réserve"],
      geographicContext: { originMode: "legacy_country_reference", approximateDistanceKm: 8100 },
    },
    scoreBreakdown: { wishlistFit: 4, evidenceScore: 70 },
    presentationImage: { imageUrl: "https://images.unsplash.com/photo-fixture" },
    travelerSignals: { analyzedReviewCount: 12 }, matchedTags: ["Culture"],
  };
}
function freeze(value) {
  if (value && typeof value === "object") {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}
test("Only exact known messages change; legitimate week wording stays intact", () => {
  for (const text of ["", "Une semaine à Porto", "Séjour de deux semaines",
    "toString", "__proto__", `${pairs[0][0]}.`]) assert.equal(format(text), text);
});
test("Reasons, reserves and accessibility use the same wording, preserving order and duplicates", () => {
  const input = fixture();
  const output = present(input);
  assert.deepEqual(output.reasons, [pairs[0][1], "Autre raison", pairs[1][1], pairs[0][1]]);
  assert.deepEqual(output.tradeoffs, [pairs[2][1], pairs[3][1]]);
  assert.equal(output.accessibilitySummary.description, pairs[3][1]);
  assert.deepEqual(output.accessibilitySummary.tradeoffs, [pairs[2][1], "Autre réserve"]);
});
test("Frozen API data stays unchanged; score, photo, geography and all non-text fields survive", () => {
  const input = freeze(fixture());
  const snapshot = JSON.stringify(input);
  const output = present(input);
  assert.equal(JSON.stringify(input), snapshot);
  for (const key of Object.keys(input).filter(key => !["reasons", "tradeoffs", "accessibilitySummary"].includes(key)))
    assert.equal(output[key], input[key], key);
  for (const key of ["level", "label", "geographicContext"])
    assert.equal(output.accessibilitySummary[key], input.accessibilitySummary[key], key);
});
test("Empty arrays and null or absent legacy summaries remain usable", () => {
  for (const summary of [null, undefined]) {
    const input = { ...fixture(), reasons: [], tradeoffs: [], accessibilitySummary: summary };
    const output = present(input);
    assert.deepEqual(output.reasons, []);
    assert.deepEqual(output.tradeoffs, []);
    assert.equal(output.accessibilitySummary, summary);
  }
});
test("Applying presentation twice does not change data or result ordering", () => {
  const input = [fixture(), { ...fixture(), destinationId: "tokyo", score: 88 }];
  const once = input.map(present);
  assert.deepEqual(once.map(present), once);
  assert.deepEqual(once.map(r => [r.destinationId, r.score]), [["porto", 42], ["tokyo", 88]]);
});
test("The page presents results before sharing them with cards, details and map tools", () => {
  const page = readFileSync(new URL(
    "../app/(public)/recommendations/[sessionId]/page.tsx", import.meta.url
  ), "utf8");
  assert.match(page, /const results = recommendations\.results\.map\(presentRecommendationDuration\);/);
  assert.match(page, /const topResults = results\.slice\(0, 3\);/);
  assert.match(page, /const alternatives = results\.slice\(3\);/);
  assert.match(page, /<RecommendationTools[\s\S]*?results=\{topResults\}/);
});
