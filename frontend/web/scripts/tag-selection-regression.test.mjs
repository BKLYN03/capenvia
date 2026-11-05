import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";

const source = readFileSync(new URL("../lib/trip-intent/tag-selection.ts", import.meta.url), "utf8");
const { isVisibleTripIntentTag: visible, isRetiredTripIntentTag: retired, selectionGuidance: guidance,
  climateSelectionGuidance: climateGuidance } =
  await import(`data:text/javascript;base64,${Buffer.from(stripTypeScriptTypes(source)).toString("base64")}`);
const retiredTag = { id: "old", slug: "depaysant" };
const culture = { id: "culture", slug: "culture" };

test("A new search does not offer the retired tag", () => assert.equal(visible(retiredTag, new Set()), false));
test("A resumed search can keep, remove, and reselect its previous tag", () => assert.equal(visible(retiredTag, new Set(["old"])), true));
test("Retired tag identity uses slug and exact saved ID", () => {
  assert.equal(retired({ ...retiredTag, slug: "DEPAYSANT" }), true);
  assert.equal(visible(retiredTag, new Set(["other"])), false);
});
test("Other tags remain available", () => assert.equal(visible(culture, new Set()), true));
test("Guidance only begins above six and does not impose a limit", () => {
  assert.equal(guidance(0), null);
  assert.equal(guidance(6), null);
  assert.match(guidance(7), /7 envies sélectionnées/);
  assert.match(guidance(7), /ordre ne définit pas une priorité/);
  assert.match(guidance(100), /100 envies sélectionnées/);
});
const climate = (...slugs) => slugs.map((slug) => ({ slug }));
test("Cold with a warm climate is explained, without treating sun as warmth", () => {
  for (const warm of ["chaud-sec", "chaud-humide", "tropical"]) {
    const messages = climateGuidance(climate("froid", warm));
    assert.equal(messages.length, 1);
    assert.match(messages[0], /pas comme des alternatives/);
  }
  assert.deepEqual(climateGuidance(climate("froid", "soleil")), []);
});
test("Dry and humid choices get separate guidance", () => {
  assert.equal(climateGuidance(climate("chaud-sec", "chaud-humide")).length, 1);
  assert.equal(climateGuidance(climate("froid", "chaud-sec", "chaud-humide")).length, 2);
});
test("Compatible or unknown choices are left alone", () => {
  for (const slugs of [[], ["culture", "plage"], ["tropical", "chaud-humide"], ["froid"], ["froid", "mediterraneen"]]) {
    assert.deepEqual(climateGuidance(climate(...slugs)), []);
  }
  assert.equal(climateGuidance(climate("FROID", "CHAUD-SEC")).length, 1);
});
test("Guidance is advisory and does not modify the selected tags", () => {
  const tags = climate("froid", "chaud-sec");
  const before = structuredClone(tags);
  climateGuidance(tags);
  assert.deepEqual(tags, before);
});
test("The form filters display only, retains initial selections and sends the original IDs", () => {
  const form = readFileSync(new URL("../app/(public)/trip-intent/_components/trip-intent-experience.tsx", import.meta.url), "utf8");
  assert.match(form, /isVisibleTripIntentTag\(tag, initialTagIds\)/);
  assert.match(form, /initialTripIntent\?\.selectedTags[\s\S]*?\.filter\(\(tag\) => !isAudienceTag\(tag\)\)/);
  assert.match(form, /toggleItem\(current, tag\.id\)/);
  assert.match(form, /selectedTagIds,/);
  assert.match(form, /role="status"/);
  assert.match(form, /climateSelectionGuidance\(selectedTags\)/);
  assert.match(form, /À vérifier pour le climat/);
  assert.match(form, /ancien choix/);
});


test("Budget guidance explains both inputs without changing selections", () => {
  const form = readFileSync(new URL("../app/(public)/trip-intent/_components/trip-intent-experience.tsx", import.meta.url), "utf8");
  assert.match(form, /categoryTags\.some\(\(tag\) =>/);
  assert.match(form, /\["petit-budget", "budget-moyen", "premium"\]/);
  assert.match(form, /Le budget choisi plus haut correspond à votre niveau de dépense sur place/);
  assert.match(form, /influencent aussi le classement/);
  assert.match(form, /toggleItem\(current, tag\.id\)/);
  assert.match(form, /selectedTagIds,/);
});


test("Visa tag is hidden in new searches and retained for the exact resumed selection", () => {
  const visa = { id: "visa-id", slug: "sans-visa-ue" };
  assert.equal(retired(visa), true);
  assert.equal(retired({ ...visa, slug: "SANS-VISA-UE" }), true);
  assert.equal(visible(visa, new Set()), false);
  assert.equal(visible(visa, new Set(["other"])), false);
  assert.equal(visible(visa, new Set(["visa-id"])), true);
});

test("Retired visa selection is editable and includes a separate formalities warning", () => {
  const form = readFileSync(new URL("../app/(public)/trip-intent/_components/trip-intent-experience.tsx", import.meta.url), "utf8");
  assert.match(form, /isVisibleTripIntentTag\(tag, initialTagIds\)/);
  assert.match(form, /toggleItem\(current, tag\.id\)/);
  assert.match(form, /selectedTagIds,/);
  assert.match(form, /tag\.slug\.toLowerCase\(\) === "sans-visa-ue"/);
  assert.match(form, /Il ne garantit pas l’absence de visa/);
  assert.match(form, /autorités officielles selon votre passeport et votre séjour/);
  assert.match(form, /tag\.slug\.toLowerCase\(\) === "depaysant"/);
});
