import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve, join } from "node:path";
import { createFlightController, FLIGHT_DURATION_MS } from "../lib/brand/flight-controller.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const read = (path) => readFileSync(resolve(root, path), "utf8");
const css = read("app/globals.css");
const component = read("components/public/brand-flight.tsx");

// No real-time sleeps, DOM dependency, npm package or Node TypeScript loader.
function harness(t, { reduced = false, visible = true, supported = true } = {}) {
  let now = 0;
  let sequence = 0;
  const timers = new Map();
  t.mock.method(globalThis, "setTimeout", (fn, delay) => {
    const id = ++sequence;
    timers.set(id, { due: now + delay, fn });
    return id;
  });
  t.mock.method(globalThis, "clearTimeout", (id) => timers.delete(id));
  const svg = { paused: true, time: 0 };
  if (supported) {
    svg.pauseAnimations = () => { svg.paused = true; };
    svg.unpauseAnimations = () => { svg.paused = false; };
    svg.setCurrentTime = (time) => { svg.time = time; };
  }
  const states = [];
  const preferences = { reduced, visible };
  const controller = createFlightController({
    svg,
    onPlayingChange: (playing) => states.push(playing),
    reducedMotion: () => preferences.reduced,
    isVisible: () => preferences.visible,
  });
  function advance(ms) {
    now += ms;
    for (const [id, timer] of timers) {
      if (timer.due <= now) {
        timers.delete(id);
        timer.fn();
      }
    }
  }
  return { controller, states, svg, timers, preferences, advance };
}

test("three 800ms wing cycles, then the static logo", (t) => {
  const h = harness(t);
  assert.equal(FLIGHT_DURATION_MS, 2400);
  h.controller.play();
  assert.equal(h.svg.paused, false);
  assert.equal(h.states.at(-1), true);
  h.advance(2399);
  assert.equal(h.states.at(-1), true);
  h.advance(1);
  assert.equal(h.states.at(-1), false);
  assert.equal(h.svg.paused, true);
  assert.equal(h.svg.time, 0);
  assert.equal(h.timers.size, 0);
});

test("replay restarts from zero without stacking timers", (t) => {
  const h = harness(t);
  h.controller.play();
  h.advance(1000);
  h.svg.time = 1;
  h.controller.play();
  assert.equal(h.svg.time, 0);
  assert.equal(h.timers.size, 1);
  h.advance(1400);
  assert.equal(h.states.at(-1), true);
  h.advance(1000);
  assert.equal(h.states.at(-1), false);
});

test("manual stop cancels motion and restores the approved resting pose", (t) => {
  const h = harness(t);
  h.controller.play();
  h.svg.time = 0.4;
  h.controller.stop();
  assert.equal(h.svg.paused, true);
  assert.equal(h.svg.time, 0);
  assert.equal(h.states.at(-1), false);
  assert.equal(h.timers.size, 0);
});

test("reduced motion blocks playback", (t) => {
  const h = harness(t, { reduced: true });
  h.controller.play();
  assert.equal(h.svg.paused, true);
  assert.equal(h.timers.size, 0);
  assert.ok(!h.states.includes(true));
});

test("hidden tabs cannot start playback", (t) => {
  const h = harness(t, { visible: false });
  h.controller.play();
  assert.equal(h.timers.size, 0);
  assert.ok(!h.states.includes(true));
});

test("preference/visibility stop can interrupt an active flight", (t) => {
  const h = harness(t);
  h.controller.play();
  h.preferences.reduced = true;
  h.controller.stop();
  h.controller.play();
  assert.equal(h.states.at(-1), false);
  assert.equal(h.timers.size, 0);
});

test("unmount cleanup cancels timers and prevents further playback", (t) => {
  const h = harness(t);
  h.controller.play();
  h.controller.dispose();
  h.controller.play();
  assert.equal(h.timers.size, 0);
  assert.equal(h.states.at(-1), false);
});

test("unsupported SVG animation APIs retain the static fallback", (t) => {
  const h = harness(t, { supported: false });
  assert.doesNotThrow(() => { h.controller.play(); h.controller.dispose(); });
  assert.ok(!h.states.includes(true));
});

test("component wires cleanup, visibility and motion preference changes", () => {
  assert.match(component, /useState\(false\)/);
  assert.match(component, /useState\(true\)/);
  assert.match(component, /prefers-reduced-motion: reduce/);
  assert.match(component, /visibilitychange/);
  assert.match(component, /removeEventListener\("change", onPreferenceChange\)/);
  assert.match(component, /removeEventListener\("visibilitychange", onVisibilityChange\)/);
  assert.match(component, /controller\.dispose\(\)/);
  assert.match(component, /disabled=\{reducedMotion\}/);
  assert.match(component, /aria-label=\{label\}/);
  assert.match(component, /useId\(\)/);
});

test("finite SMIL cycles stay synchronized with the controller", () => {
  const shape = read("lib/brand/eclaireur.ts");
  const cycle = Number(shape.match(/FLIGHT_CYCLE_SECONDS = ([\d.]+)/)[1]);
  const count = Number(shape.match(/FLIGHT_CYCLES = (\d+)/)[1]);
  assert.equal(Math.round(cycle * count * 1000), FLIGHT_DURATION_MS);
  assert.match(component, /repeatCount=\{FLIGHT_CYCLES\}/);
  assert.match(component, /keyTimes="0;0.5;1"/);
  assert.doesNotMatch(component, /indefinite|infinite|requestAnimationFrame\(.*requestAnimationFrame/s);
});

test("CSS has a static no-JS fallback, reduced motion and 44px controls", () => {
  assert.match(css, /\.capenvia-flight-moving\s*\{ display: none;/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(css, /\.capenvia-flight-moving \{ display: none !important;/);
  assert.match(css, /\.capenvia-flight-static \{ display: inline !important;/);
  assert.match(css, /width: 44px;\s*height: 44px;/);
  assert.doesNotMatch(css, /infinite/);
  assert.doesNotMatch(read("app/(public)/page.tsx"), /animate-pulse/);
});

test("Inter, Playfair Display and Geist Mono are retained", () => {
  const layout = read("app/layout.tsx");
  assert.match(layout, /Geist_Mono, Inter, Playfair_Display/);
  for (const variable of ["inter", "playfair", "geist-mono"]) {
    assert.ok(layout.includes(`--font-${variable}`));
  }
  assert.match(css, /--font-sans: var\(--font-inter\)/);
  assert.match(css, /--font-heading: var\(--font-playfair\)/);
});

test("approved V04 colors and shared geometry are included", () => {
  for (const hex of ["#371847", "#7843CF", "#F06E69", "#FFB76B"]) {
    assert.ok(component.includes(hex));
    assert.ok(css.includes(hex));
    assert.ok(read("public/brand/eclaireur.svg").includes(hex));
  }
  assert.match(component, /shape\.BODY\} fill="#371847"/);
  assert.match(component, /shape\.UP\} to=\{shape\.DOWN\} fill="#7843CF"/);
  assert.match(component, /strokeWidth="3.5"/);
});

test("metadata and icon references use CapEnvia; deployment origin is unchanged", () => {
  const layout = read("app/layout.tsx");
  assert.match(layout, /applicationName: "CapEnvia"/);
  assert.match(layout, /https:\/\/destimatch-frontend-staging\.vercel\.app/);
  assert.match(layout, /\/brand\/favicon\.svg/);
  assert.match(layout, /\/brand\/apple-touch-icon\.png/);
  assert.match(read("public/brand/favicon.svg"), /<svg/);
  assert.equal(readFileSync(resolve(root, "app/favicon.ico")).readUInt16LE(2), 1);
  assert.equal(readFileSync(resolve(root, "public/brand/apple-touch-icon.png")).readUInt32BE(16), 180);
});

test("login, admin and saved recommendation identifiers remain compatible", () => {
  assert.match(read("lib/auth/session.ts"), /destimatch\.auth\.token/);
  assert.match(read("lib/api/admin-server.ts"), /destimatch\.admin\.token/);
  assert.match(read("app/api/admin/session/route.ts"), /destimatch\.admin\.token/);
  assert.match(read("app/(public)/recommendations/_components/recommendations-results.tsx"), /destimatch:lastRecommendations/);
  assert.match(read("app/(public)/trip-intent/_components/trip-intent-experience.tsx"), /destimatch:lastRecommendations/);
});

function sourceFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? sourceFiles(path) : path.endsWith(".tsx") ? [path] : [];
  });
}

test("visible TSX brand references and logo paths are migrated", () => {
  for (const file of [...sourceFiles(resolve(root, "app")), ...sourceFiles(resolve(root, "components"))]) {
    const contents = readFileSync(file, "utf8");
    assert.doesNotMatch(contents, /DestiMatch|\/logo\.png/, file);
  }
});

function luminance(hex) {
  const rgb = hex.replace("#", "").match(/../g).map((c) => parseInt(c, 16) / 255);
  const linear = rgb.map((c) => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
}
function contrast(a, b) {
  const [lo, hi] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (hi + 0.05) / (lo + 0.05);
}

test("new text and control tokens meet their contrast thresholds", () => {
  for (const background of ["#FFF8F2", "#FFFFFF", "#F4EDF7", "#EEE4F9"]) {
    assert.ok(contrast("#371847", background) >= 4.5);
    assert.ok(contrast("#68576F", background) >= 4.5);
  }
  assert.ok(contrast("#927E9B", "#FFF8F2") >= 3);
  assert.ok(contrast("#7843CF", "#FFF8F2") >= 3);
});
