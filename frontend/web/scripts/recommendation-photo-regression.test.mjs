import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { stripTypeScriptTypes } from "node:module";
const root = path.resolve(import.meta.dirname, "..");
const text = fs.readFileSync(path.join(root, "lib/recommendation-photo.ts"), "utf8");
const { safePhotoUrl, safePhotoCredit } = await import(
  "data:text/javascript;base64," + Buffer.from(stripTypeScriptTypes(text)).toString("base64")
);

test("existing allowed hosts and local asset", () => {
  for (const s of ["https://images.unsplash.com/photo-1?w=800", "/images/cap.webp",
    "https://yavctqljahvdtnetukco.supabase.co/storage/v1/object/public/destinations/a.webp"])
    assert.equal(safePhotoUrl(s), s);
});
test("absent, malformed and disallowed images are omitted", () => {
  for (const s of [null, undefined, "", "  ", {}, "javascript:alert(1)", "data:image/svg+xml,a",
    "http://images.unsplash.com/a", "https://evil.test/a", "//images.unsplash.com/a",
    "https://images.unsplash.com@evil.test/a", "https://u:p@images.unsplash.com/a",
    "https://images.unsplash.com:8443/a", "/api/private", "/\\evil.test/a", "/a\nb"])
    assert.equal(safePhotoUrl(s), null, String(s));
});
test("credit URLs cannot carry scripts, credentials or insecure protocols", () => {
  assert.equal(safePhotoCredit("https://unsplash.com/@author"), "https://unsplash.com/@author");
  for (const s of [null, "javascript:alert(1)", "http://example.com", "https://u:p@example.com",
    "//example.com", "https://example.com/\npath"])
    assert.equal(safePhotoCredit(s), null);
});
test("allowed photo hosts remain aligned with Next configuration", () => {
  const config = fs.readFileSync(path.join(root, "next.config.ts"), "utf8");
  const hosts = [...config.matchAll(/hostname:\s*"([^"]+)"/g)].map(m => m[1]).sort();
  assert.deepEqual(hosts, ["images.unsplash.com", "yavctqljahvdtnetukco.supabase.co"].sort());
});
