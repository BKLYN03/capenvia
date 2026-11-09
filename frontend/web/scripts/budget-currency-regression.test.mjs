import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  convertToEuro,
  formatApproxEuroAmount,
  formatApproxEuroRange,
  formatBudgetLabel,
  formatDailyBudgetExcludingTransport,
} from "../lib/format/budget.ts";

// Run from frontend/web with Node 24:
// node --test scripts/budget-currency-regression.test.mjs
// This guard checks source parity, not live market rates.
const backend = readFileSync(
  new URL(
    "../../../backend/src/main/java/com/destimatch/recommendations/service/BudgetFitService.java",
    import.meta.url
  ),
  "utf8"
);
const method = backend.match(
  /private double eurRate\(String currencyCode\) \{([\s\S]*?)\r?\n    \}/
);
assert.ok(method, "Backend EUR-rate method not found; update this guard if its storage changes.");
const rates = new Map(
  [...method[1].matchAll(/case "([A-Z]{3})" -> ([\d.]+);/g)].map(
    ([, code, value]) => [code, Number(value)]
  )
);
assert.equal(rates.size, 35, "Currency coverage changed; review frontend/backend parity.");
const normalizeSpaces = (value) => value?.replace(/\s/gu, " ");

for (const [currency, expected] of rates) {
  test(`EUR conversion rate matches backend: ${currency}`, () => {
    assert.equal(convertToEuro(1, currency), expected);
  });
}

test("Reykjavik, low profile uses the expected displayed EUR estimate", () => {
  const result = formatApproxEuroAmount(24000, "ISK");
  assert.equal(normalizeSpaces(result), "≈ 161 €");
});

test("Reykjavik, general average uses the expected displayed EUR estimate", () => {
  const result = formatApproxEuroAmount(26000, "ISK");
  assert.equal(normalizeSpaces(result), "≈ 174 €");
});

test("Bergen, low profile uses the expected displayed EUR estimate", () => {
  const result = formatApproxEuroAmount(1120, "NOK");
  assert.equal(normalizeSpaces(result), "≈ 96 €");
});

test("Prague, low profile uses the expected displayed EUR estimate", () => {
  const result = formatApproxEuroAmount(1540, "CZK");
  assert.equal(normalizeSpaces(result), "≈ 62 €");
});

test("Copenhague, low profile uses the expected displayed EUR estimate", () => {
  const result = formatApproxEuroAmount(950, "DKK");
  assert.equal(normalizeSpaces(result), "≈ 124 €");
});

test("CHF coverage fixture, not a destination uses the expected displayed EUR estimate", () => {
  const result = formatApproxEuroAmount(100, "CHF");
  assert.equal(normalizeSpaces(result), "≈ 105 €");
});

test("Five-day Reykjavik total uses the unrounded daily estimate, not its display", () => {
  const daily = convertToEuro(24000, "ISK");
  assert.ok(Math.abs(daily - 160.8) < 1e-9);
  assert.equal(Math.round(daily * 5), 804);
});

test("EUR amount does not get a redundant approximate conversion", () => {
  assert.equal(convertToEuro(65, "EUR"), 65);
  assert.equal(formatApproxEuroAmount(65, "EUR"), null);
  assert.equal(
    normalizeSpaces(formatDailyBudgetExcludingTransport(65, "EUR", "low")),
    "65 €/jour · hors transport international"
  );
});

test("Missing amounts and missing currency remain null", () => {
  assert.equal(convertToEuro(null, "ISK"), null);
  assert.equal(convertToEuro(100, null), null);
});

test("Unknown currency is not silently treated as EUR", () => {
  assert.equal(convertToEuro(100, "ZZZ"), null);
  assert.equal(formatApproxEuroAmount(100, "ZZZ"), null);
});

test("A zero amount remains a valid conversion", () => {
  assert.equal(convertToEuro(0, "ISK"), 0);
});

test("Budget-level fallback remains unchanged", () => {
  assert.equal(formatDailyBudgetExcludingTransport(null, "ISK", "low"), "Budget doux");
  assert.equal(formatBudgetLabel(null), "Budget à préciser");
});

test("ISK range uses the aligned rate at both ends", () => {
  assert.equal(
    normalizeSpaces(formatApproxEuroRange(18000, 32000, "ISK")),
    "≈ 121 € - 214 €"
  );
});

test("CHF now has an explicit reference rate", () => {
  assert.equal(convertToEuro(100, "CHF"), 105);
  assert.equal(normalizeSpaces(formatApproxEuroAmount(100, "CHF")), "≈ 105 €");
});
