import test from "node:test";
import assert from "node:assert/strict";
import { createRecommendationMapStore } from "../lib/maps/recommendation-map-state.ts";

function fixture() {
  const values = new Map();

  const storage = () => ({
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  });

  return { values, storage };
}

test("SSR stays closed and does not read browser storage", () => {
  let calls = 0;

  const store = createRecommendationMapStore("session", () => {
    calls += 1;
    throw Error("unavailable");
  });

  assert.deepEqual(store.getServerSnapshot(), {
    open: false,
    selectedId: null,
  });
  assert.strictEqual(
    store.getServerSnapshot(),
    store.getServerSnapshot(),
  );
  assert.equal(calls, 0);
});

test("open state and selection resume only for the same session", () => {
  const { storage } = fixture();
  const store = createRecommendationMapStore("session/a", storage);

  store.update({ open: true, selectedId: "istanbul" });

  assert.deepEqual(
    createRecommendationMapStore("session/a", storage).getSnapshot(),
    { open: true, selectedId: "istanbul" },
  );
  assert.deepEqual(
    createRecommendationMapStore("session/b", storage).getSnapshot(),
    { open: false, selectedId: null },
  );

  store.update({ open: false });

  assert.deepEqual(
    createRecommendationMapStore("session/a", storage).getSnapshot(),
    { open: false, selectedId: "istanbul" },
  );
});

test("snapshots stay stable and subscribers can unsubscribe", () => {
  const { storage } = fixture();
  const store = createRecommendationMapStore("session", storage);

  assert.strictEqual(store.getSnapshot(), store.getSnapshot());

  let calls = 0;
  const unsubscribe = store.subscribe(() => {
    calls += 1;
  });

  store.update({ open: true });

  assert.strictEqual(store.getSnapshot(), store.getSnapshot());
  assert.equal(calls, 1);

  unsubscribe();
  store.update({ selectedId: "taipei" });

  assert.equal(calls, 1);
});

test("storage serializes only the UI whitelist, never personal location", () => {
  const { storage, values } = fixture();
  const store = createRecommendationMapStore("session", storage);

  store.update({
    open: true,
    selectedId: "osaka",
    position: { lat: 12, lng: 34 },
    distance: 10,
    permission: "granted",
    camera: { zoom: 5 },
    active: "comparison",
  });

  assert.deepEqual(JSON.parse([...values.values()][0]), {
    version: 1,
    open: true,
    selectedId: "osaka",
  });
});

test("invalid JSON, versions and field types safely fall back to closed", () => {
  for (const raw of [
    "{",
    "null",
    "[]",
    '{"version":2,"open":true,"selectedId":"osaka"}',
    '{"version":1,"open":"true","selectedId":"osaka"}',
    '{"version":1,"open":true,"selectedId":{"lat":12,"lng":34}}',
  ]) {
    const store = createRecommendationMapStore("session", () => ({
      getItem: () => raw,
      setItem() {},
    }));

    assert.deepEqual(store.getSnapshot(), {
      open: false,
      selectedId: null,
    });
  }
});

test("blocked reads or writes leave the controls usable in memory", () => {
  for (const blocked of ["read", "write"]) {
    const store = createRecommendationMapStore("session", () => ({
      getItem() {
        if (blocked === "read") throw Error("blocked");
        return null;
      },
      setItem() {
        throw Error("blocked");
      },
    }));

    store.update({ open: true, selectedId: "istanbul" });

    assert.deepEqual(store.getSnapshot(), {
      open: true,
      selectedId: "istanbul",
    });

    store.update({ open: false });

    assert.deepEqual(store.getSnapshot(), {
      open: false,
      selectedId: "istanbul",
    });
  }
});

test("without a session identifier, nothing is read or written", () => {
  const store = createRecommendationMapStore(undefined, () => {
    throw Error("must not touch storage");
  });

  store.update({ open: true, selectedId: "taipei" });

  assert.deepEqual(store.getSnapshot(), {
    open: true,
    selectedId: "taipei",
  });
});
