import test from "node:test";
import assert from "node:assert/strict";
import { arrivalDateLabel, arrivalKindLabel, arrivalSourceUrl, visibleArrivalPoints } from "../lib/format/arrival.ts";

const point = (overrides = {}) => ({ id: "test", kind: "airport", name: "Point de test",
  code: null, accessNote: null, sourceName: "Source de test",
  sourceUrl: "https://example.org/access", verifiedOn: "2026-01-15", ...overrides });

test("older backend and an empty collection remain supported", () => {
  for (const value of [undefined, null, [], {}]) assert.deepEqual(visibleArrivalPoints(value), []);
});
test("only supported point kinds receive a public label", () => {
  assert.equal(arrivalKindLabel("airport"), "Aéroport");
  assert.equal(arrivalKindLabel("train_station"), "Gare");
  assert.equal(arrivalKindLabel("port"), "Port");
  assert.equal(arrivalKindLabel("__proto__"), null);
});
test("unsafe or incomplete links are excluded", () => {
  for (const url of [null, "", "http://example.org", "javascript:alert(1)", "//example.org",
    "https://user:secret@example.org", "https://exa mple.org", "https://example.org/\naccess"]) {
    assert.equal(arrivalSourceUrl(url), null);
  }
  assert.equal(arrivalSourceUrl(" https://example.org/access#rail "), "https://example.org/access#rail");
});
test("verification date is a real ISO date formatted without timezone drift", () => {
  assert.equal(arrivalDateLabel("2026-01-15"), "15 janvier 2026");
  assert.equal(arrivalDateLabel("2024-02-29"), "29 février 2024");
  for (const value of [null, "", "2026-02-29", "2026-02-30", "2026-13-01", "15/01/2026"]) {
    assert.equal(arrivalDateLabel(value), null);
  }
});
test("all complete points keep their order without mutating the input", () => {
  const input = Object.freeze([Object.freeze(point()), Object.freeze(point({ id: "rail", kind: "train_station" }))]);
  assert.deepEqual(visibleArrivalPoints(input), input);
  assert.notEqual(visibleArrivalPoints(input), input);
});
test("missing editorial data and unknown kinds are not presented as verified", () => {
  const bad = [null, point({ kind: "unknown" }), point({ name: " " }), point({ sourceName: null }),
    point({ sourceUrl: "javascript:alert(1)" }), point({ verifiedOn: "2026-02-30" })];
  assert.deepEqual(visibleArrivalPoints(bad), []);
});
test("optional code and access note do not invent a route or a travel time", () => {
  const [result] = visibleArrivalPoints([point()]);
  assert.equal(result.code, null); assert.equal(result.accessNote, null);
  assert.equal("durationMinutes" in result, false); assert.equal("price" in result, false);
});
