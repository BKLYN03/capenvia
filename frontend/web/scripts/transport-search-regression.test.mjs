import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildTransportSearchUrl, readTransportDeparture, loadTransportDeparture, transportCountry } from "../lib/transport-search.ts";
const city = { id: 6173331, name: "Vancouver", regionName: "British Columbia", countryCode: "CA", latitude: 49.24966, longitude: -123.11934 };
const departure = { countryCode: "CA", city };
const destination = { id: "porto", name: "Porto", countryName: "Portugal" };
const sid = "0b47fb1c-d54a-447d-9b76-a5cc930819c5", tid = "11111111-2222-4333-8444-555555555555";
const snapshot = (c = city) => ({ id: tid, departureCountryCode: "CA", departureCity: c });
const session = () => ({ sessionId: sid, tripIntentId: tid, results: [{ destinationId: "porto" }] });
const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
test("Vancouver → Porto : lieux uniquement, hôte fixe, sans date ni identifiant", () => {
  const url = new URL(buildTransportSearchUrl(departure, destination));
  assert.equal(url.href, "https://www.rome2rio.com/fr/s/Vancouver-British-Columbia-Canada/Porto-Portugal");
  assert.equal(url.search, ""); assert.equal(url.hash, ""); assert.equal(url.username, "");
  for (const secret of [sid, tid, String(city.id), String(city.latitude), String(city.longitude)]) assert.ok(!url.href.includes(secret));
});
test("Paris → Le Cap et Anvers du catalogue → Porto", () => {
  const paris = { ...city, name: "Paris", regionName: "Île-de-France", countryCode: "FR" };
  assert.equal(buildTransportSearchUrl({ countryCode: "FR", city: paris }, { ...destination, name: "Le Cap", countryName: "Afrique du Sud" }), "https://www.rome2rio.com/fr/s/Paris-%C3%8Ele-de-France-France/Le-Cap-Afrique-du-Sud");
  assert.equal(buildTransportSearchUrl({ countryCode: "BE", city: { ...city, name: "Antwerp", regionName: "Flanders", countryCode: "BE" } }, destination), "https://www.rome2rio.com/fr/s/Antwerp-Flanders-Belgique/Porto-Portugal");
});
test("Pays seul, ancien JSON ou origine absente : aucune ville inventée", () => {
  for (const value of [null, {}, [], { departureCountryCode: "CA" }, { departureCountryCode: "DE", departureCity: city }]) {
    const parsed = readTransportDeparture(value); assert.equal(parsed.city, null); assert.equal(buildTransportSearchUrl(parsed, destination), null);
  }
  assert.equal(readTransportDeparture(snapshot()).city, city); assert.equal(transportCountry(" ca "), "CA");
  assert.equal(transportCountry("__proto__"), "");
});
test("Instantanés invalides rejetés sans perdre le pays", () => {
  for (const patch of [{ id: 0 }, { id: 2 ** 53 }, { name: " " }, { countryCode: "US" }, { latitude: NaN }, { latitude: 91 }, { longitude: Infinity }, { longitude: -181 }, { regionName: 123 }]) {
    assert.deepEqual(readTransportDeparture(snapshot({ ...city, ...patch })), { countryCode: "CA", city: null });
  }
});
test("Encodage Unicode et apostrophes, région facultative, pas d’injection de chemin", () => {
  const from = { countryCode: "CA", city: { ...city, name: "L'Assomption", regionName: null } };
  assert.equal(buildTransportSearchUrl(from, destination), "https://www.rome2rio.com/fr/s/L%27Assomption-Canada/Porto-Portugal");
  for (const name of ["https://evil.test", "x/y", "x\\y", "x?token=1", "x#y", "\u202eabc", "x\ny", " ", "x".repeat(161)]) assert.equal(buildTransportSearchUrl(departure, { ...destination, name }), null);
  assert.equal(buildTransportSearchUrl(departure, { ...destination, countryName: null }), null);
  assert.equal(buildTransportSearchUrl({ ...departure, city: { ...city, regionName: "x/y" } }, destination), null);
});
test("La préparation ne modifie pas les données enregistrées", () => {
  const before = JSON.stringify({ departure, destination }); buildTransportSearchUrl(departure, destination);
  assert.equal(JSON.stringify({ departure, destination }), before);
});
test("Fiche liée : session puis projet correspondant uniquement", async () => {
  const calls = []; const result = await loadTransportDeparture(sid, "porto", {
    session: async (id) => { calls.push(id); return session(); }, intent: async (id) => { calls.push(id); return snapshot(); },
  }); assert.deepEqual(calls, [sid, tid]); assert.equal(result.city.name, "Vancouver");
});
test("Identifiant invalide : aucun appel ; session étrangère : pas d’appel au projet", async () => {
  let calls = 0; const fail = async () => { calls++; throw Error("unexpected"); };
  await assert.rejects(loadTransportDeparture("../../x", "porto", { session: fail, intent: fail })); assert.equal(calls, 0);
  for (const value of [null, { ...session(), sessionId: tid }, { ...session(), tripIntentId: "x" }, { ...session(), results: [{ destinationId: "other" }] }]) {
    await assert.rejects(loadTransportDeparture(sid, "porto", { session: async () => value, intent: fail }));
  } assert.equal(calls, 0);
});
test("Projet différent ou réseau indisponible : rejet sans origine trompeuse", async () => {
  await assert.rejects(loadTransportDeparture(sid, "porto", { session: async () => session(), intent: async () => ({ ...snapshot(), id: sid }) }));
  await assert.rejects(loadTransportDeparture(sid, "porto", { session: async () => { throw Error("offline"); }, intent: async () => snapshot() }));
});
test("Pays seul conservé après récupération ; réponses périmées ignorées", async () => {
  const result = await loadTransportDeparture(sid, "porto", { session: async () => session(), intent: async () => snapshot(null) });
  assert.deepEqual(result, { countryCode: "CA", city: null }); let calls = 0;
  await assert.rejects(loadTransportDeparture(sid, "porto", { session: async () => session(), intent: async () => { calls++; return snapshot(); } }, () => false));
  assert.equal(calls, 0); let current = true;
  await assert.rejects(loadTransportDeparture(sid, "porto", { session: async () => session(), intent: async () => { current = false; return snapshot(); } }, () => current));
});
test("Intégration : trois emplacements, dates externes, aucune écriture ni GPS", () => {
  const modal = source("../components/public/transport-search-dialog.tsx");
  assert.match(modal, /target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer"/);
  assert.match(modal, /Dates et conditions à préciser sur Rome2Rio/); assert.match(modal, /transportOnly/);
  assert.doesNotMatch(modal, /navigator\.geolocation|localStorage|sessionStorage|method:\s*["']POST|type="date"/);
  const results = source("../app/(public)/recommendations/[sessionId]/page.tsx");
  assert.match(results, /initialDeparture=\{departure\}/); assert.equal((results.match(/departure=\{transportDeparture\}/g) ?? []).length, 2);
  assert.match(source("../app/(public)/destinations/[slug]/page.tsx"), /sessionId=\{fromSession\}/);
  assert.match(source("../app/(public)/trip-intent/_components/departure-city-selector.tsx"), /transportOnly = false/);
});
