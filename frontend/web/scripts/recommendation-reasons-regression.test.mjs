// Node 24: node --test scripts/recommendation-reasons-regression.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { classifyRecommendationReasons as classify } from "../lib/format/recommendation-reasons.ts";

const limited = "Avis voyageurs encore limités sur cette destination";
const existing = "Avis voyageurs encore limités pour confirmer ce match";

test("limited reviews are a reservation, not a favorable reason", () => {
  assert.deepEqual(classify(["Bonne option pour un voyage solo", limited], []), {
    favorableReasons: ["Bonne option pour un voyage solo"], warnings: [limited],
  });
});

test("the existing review warning is reused without a redundant second line", () => {
  assert.deepEqual(classify([limited], ["Transport à anticiper", existing]), {
    favorableReasons: [], warnings: ["Transport à anticiper", existing],
  });
});

test("both known wordings are classified, including harmless text variations", () => {
  for (const text of [limited, existing, "  AVIS voyageurs encore LIMITES sur cette destination.  ",
    "Avis voyageurs encore limite\u0301s pour confirmer ce match!", limited.replaceAll(" ", "  ")]) {
    assert.deepEqual(classify([text], []), { favorableReasons: [], warnings: [text] });
  }
});

test("positive review signals and unrelated factors are not reclassified", () => {
  const reasons = ["Plusieurs avis voyageurs confirment les points forts", "Données destination très complètes",
    "Bonne option pour un voyage solo", "Les retours disponibles sont favorables"];
  assert.deepEqual(classify(reasons, []), { favorableReasons: reasons, warnings: [] });
});

test("ordering and original text are preserved", () => {
  assert.deepEqual(classify(["B", limited, "A", "B"], ["Transport", "Budget", "Transport"]), {
    favorableReasons: ["B", "A"], warnings: ["Transport", "Budget", limited],
  });
});

test("source arrays are not mutated and all other information is kept", () => {
  const reasons = Object.freeze(["Culture", limited, "Données complètes"]);
  const warnings = Object.freeze(["Budget à vérifier"]);
  assert.deepEqual(classify(reasons, warnings), {
    favorableReasons: ["Culture", "Données complètes"], warnings: ["Budget à vérifier", limited],
  });
  assert.equal(reasons[1], limited);
  assert.deepEqual(warnings, ["Budget à vérifier"]);
});

test("empty data and a limitation without favorable reasons remain usable", () => {
  assert.deepEqual(classify([], []), { favorableReasons: [], warnings: [] });
  assert.deepEqual(classify([limited, existing], []), { favorableReasons: [], warnings: [limited] });
});
