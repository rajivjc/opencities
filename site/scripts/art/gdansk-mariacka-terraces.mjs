// Draws the raised terraces of Mariacka Street in Gdańsk: floors, steps, carved parapets, gutters that end in beasts, stone balls and iron rails.
// Floors, depths and the place of every flight of steps are measured in GUGiK's open 0.5 m surface model. Carvings, rails and colors are drawn by eye from open photos on Wikimedia Commons.
// People can climb the steps, because each step is low enough. The houses behind them are in gdansk-mariacka.mjs. Run with: node site/scripts/art/gdansk-mariacka-terraces.mjs, after that one.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join as path } from "node:path";
import { fromGrid } from "../../../packages/opencities/src/builder/poland.mjs";
import { front } from "./gdansk-houses.mjs";
import { ground, HOUSES, LASER, streetAt, UNITS } from "./gdansk-mariacka.mjs";
import { egg, join, lighten, mesh, noise, rod } from "./sculpt.mjs";
import { glb, shape } from "./tools.mjs";

const { PI, cos, sin, max, min, round, hypot, abs } = Math, PLACE = "places/pl/gdansk", { center: [LAT, LON] } = JSON.parse(readFileSync(`${PLACE}/place.json`, "utf8")), KX = 111320 * cos((LAT * PI) / 180);
// Its own spot lies lower down the street than every step, because corners below a model's spot are laid on the ground.
const SPOT = [477712, 720637], [LON0, LAT0] = fromGrid(...SPOT), FOOT = ground(...SPOT);
const s = shape(), pos = (e, n) => { const [lon, lat] = fromGrid(e, n); return [(lon - LON0) * KX, -(lat - LAT0) * 111320]; };
const PALE = "stone #b3aa97", SAND = "stone #a59a84", DUSK = "stone #8d8677", FLOOR = "ashlar #9b968b", IRON = "metal #2d3031", TEAL = "paint #3f6a68", OAK = "paint #5a4030", POT = "paint #a4583c", LEAF = "paint #4d6b3c", BRICK = "brick #96513e", GLASS = "lamp #ffe2ac";

/** A soft shape made once and then placed many times. Its points are along the wall, up and out. */
async function carving(list, soft, bounds, cell, error) {
  const f = (x, y, z) => { let d = Infinity; for (const q of list) { const v = q(x, y, z); d = d === Infinity ? v : join(d, v, soft); } return d + 0.002 * noise(x * 14, y * 14, z * 14); }, part = mesh(f, bounds, cell), light = await lighten({ ...part, color: Array(part.position.length / 3).fill([1, 1, 1]) }, error);
  return light.index.map((i) => light.position.slice(i * 3, i * 3 + 3));
}
const limb = (a, b, r, q = r) => (x, y, z) => rod(x, y, z, a, b, r, q), lump = (a, r) => (x, y, z) => egg(x - a[0], y - a[1], z - a[2], ...r), both = (a, r) => [lump(a, r), lump([-a[0], a[1], a[2]], r)], pair = (a, b, r, q) => [limb(a, b, r, q), limb([-a[0], a[1], a[2]], [-b[0], b[1], b[2]], r, q)];
const less = (f, g, k) => (x, y, z) => { const d = -g(x, y, z), a = f(x, y, z), h = max(k - abs(a - d), 0) / k; return max(a, d) + h * h * k * 0.25; };
// Heads look out over the street, along the third number.
const HEADS = await Promise.all([
  // A dragon with an open beak
  [[less(limb([0, 0, -0.25], [0, 0.04, 0.2], 0.17, 0.16), limb([0, 0, 0.12], [0, 0.0, 0.6], 0.03, 0.07), 0.02), limb([0, 0.1, 0.15], [0, 0.13, 0.52], 0.12, 0.07), limb([0, -0.1, 0.1], [0, -0.16, 0.46], 0.1, 0.055), limb([0, 0.13, 0.5], [0, 0.07, 0.58], 0.06, 0.035), ...both([0.1, 0.18, 0.2], [0.05, 0.05, 0.06]), ...pair([0.12, 0.16, 0.05], [0.2, 0.26, -0.15], 0.05, 0.02), ...both([0.05, 0.19, 0.48], [0.03, 0.03, 0.04])], [-0.32, -0.34, -0.3, 0.32, 0.4, 0.7]],
  // A lion with its mane
  [[lump([0, 0, 0], [0.22, 0.23, 0.2]), less(lump([0, -0.02, 0.2], [0.14, 0.13, 0.17]), lump([0, -0.09, 0.36], [0.07, 0.035, 0.1]), 0.02), lump([0, 0.03, 0.34], [0.05, 0.035, 0.05]), ...both([0.08, 0.08, 0.24], [0.035, 0.03, 0.035]), ...both([0.16, 0.19, 0.04], [0.05, 0.06, 0.04]), ...Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * 2 * PI + 0.35; return lump([cos(a) * 0.2, sin(a) * 0.2, 0.02], [0.075, 0.075, 0.09]); }), limb([0, 0, -0.3], [0, 0, 0], 0.17, 0.19)], [-0.36, -0.36, -0.3, 0.36, 0.36, 0.48]],
  // A fish with a round mouth
  [[limb([0, 0.02, -0.28], [0, 0, 0.2], 0.17, 0.16), less(lump([0, 0, 0.26], [0.13, 0.14, 0.17]), lump([0, 0, 0.44], [0.07, 0.08, 0.16]), 0.03), ...both([0.12, 0.09, 0.16], [0.045, 0.05, 0.05]), limb([0, 0.18, -0.2], [0, 0.24, 0.02], 0.03, 0.02), ...pair([0.15, -0.05, 0.02], [0.24, -0.1, -0.16], 0.045, 0.02)], [-0.32, -0.3, -0.3, 0.32, 0.36, 0.5]],
].map(([list, box]) => carving(list, 0.035, box, 0.03, 0.004)));
const ring = (n, r, at, size) => Array.from({ length: n }, (_, i) => lump(at((i + 0.5) / n), [size, size, r]));
// Reliefs for a panel 1.5 m wide and 0.6 m high, flat against the wall.
const RELIEFS = Object.fromEntries(await Promise.all(Object.entries({
  garland: [...ring(17, 0.05, (t) => [-0.55 + 1.1 * t, 0.13 - 0.24 * sin(PI * t), 0.02], 0.06), ...both([0.6, 0.15, 0.03], [0.07, 0.07, 0.05]), ...pair([0.6, 0.1, 0.02], [0.64, -0.2, 0.01], 0.045, 0.025), ...pair([0.56, 0.18, 0.02], [0.35, 0.22, 0.01], 0.03, 0.015)],
  figure: [limb([-0.22, 0.06, 0.03], [-0.02, -0.08, 0.03], 0.085, 0.09), lump([-0.27, 0.22, 0.04], [0.055, 0.07, 0.05]), limb([-0.02, -0.08, 0.03], [0.25, -0.05, 0.05], 0.08, 0.055), limb([0.25, -0.05, 0.05], [0.5, -0.2, 0.02], 0.055, 0.035), limb([-0.17, 0.12, 0.04], [0.1, 0.1, 0.04], 0.035, 0.028), limb([0.1, 0.1, 0.04], [0.2, 0.2, 0.03], 0.028, 0.02), limb([-0.3, 0.1, 0.02], [-0.4, -0.08, 0.02], 0.035, 0.03), limb([-0.42, -0.16, 0], [0.25, -0.2, 0], 0.07, 0.04), ...ring(5, 0.03, (t) => [0.4 + 0.2 * t, 0.08 + 0.12 * sin(PI * t), 0], 0.05), ...ring(4, 0.03, (t) => [-0.66 + 0.18 * t, 0.02 + 0.1 * t, 0], 0.05)],
  bull: [lump([0, 0, 0.03], [0.24, 0.13, 0.07]), lump([0.27, 0.1, 0.05], [0.09, 0.08, 0.06]), limb([0.31, 0.16, 0.04], [0.39, 0.22, 0.03], 0.018, 0.01), ...[-0.18, -0.1, 0.1, 0.18].map((x) => limb([x, -0.06, 0.03], [x + 0.02, -0.25, 0.02], 0.035, 0.024)), limb([-0.24, 0.05, 0.02], [-0.29, -0.14, 0.02], 0.02, 0.012), ...ring(9, 0.04, (t) => [-0.6 + 1.2 * t, 0.2 + 0.05 * sin(9 * t), 0.01], 0.055), ...ring(4, 0.04, (t) => [-0.55, 0.15 - 0.38 * t, 0.01], 0.06), ...ring(4, 0.04, (t) => [0.55, 0.12 - 0.35 * t, 0.01], 0.06)],
  fish: [lump([0, 0.06, 0.02], [0.27, 0.15, 0.05]), lump([-0.27, 0.05, 0.02], [0.08, 0.07, 0.045]), limb([0.22, 0.08, 0.01], [0.42, 0.13, 0.005], 0.045, 0.07), lump([0, 0.06, 0], [0.24, 0.21, 0.025]), ...[-0.17, -0.25].flatMap((y) => ring(13, 0.03, (t) => [-0.52 + 1.04 * t, y + 0.03 * sin(t * 25), 0], 0.045))],
}).map(async ([k, list]) => [k, await carving(list, 0.03, [-0.75, -0.32, -0.08, 0.75, 0.32, 0.16], 0.026, 0.0035)])));

/** Drawing tools for one house: u along its front, y above the map's zero, and d out. */
function pen(m) {
  const f = front(m), at = (u, y, d) => { const [x, z] = pos(...f.at(u, d)); return [x, y - FOOT, z]; };
  const w = {
    at, earth: (u, d) => ground(...f.at(u, d)),
    /** A block between two spots along the wall and two depths. `slope` lowers its outer end. */
    block(mat, u0, u1, d0, d1, y0, y1, slope = 0) { if (u1 - u0 < 0.01 || d1 - d0 < 0.01 || y1 - y0 < 0.01) return; const r = (y, dip) => [at(u0, y - dip, d1), at(u1, y - dip, d1), at(u1, y, d0), at(u0, y, d0)]; s.skin(mat, [r(y0, slope), r(y1, slope)], { base: true }); },
    bar(mat, a, b, t) { const q = at(...a), r = at(...b); s.bar(mat, r, q, t); },
    turned(mat, u, d, steps, n = 10) { const c = at(u, 0, d); s.skin(mat, steps.map(([r, y]) => Array.from({ length: n }, (_, i) => [c[0] + r * cos((i / n) * 2 * PI), y - FOOT, c[2] - r * sin((i / n) * 2 * PI)])), { base: true }); },
    ball(mat, u, y, d, r) { w.turned(mat, u, d, Array.from({ length: 8 }, (_, i) => { const a = -PI / 2 + (i / 7) * PI; return [max(0.01, r * cos(a)), y + r * sin(a)]; }), 14); },
    /** Puts a carving on the wall. `kx` and `ky` stretch it, and `side` turns it to face along the wall. */
    put(mat, tris, u, y, d, kx = 1, ky = kx, kd = 1) { for (let i = 0; i < tris.length; i += 3) s.tri(mat, ...[0, 1, 2].map((j) => { const [a, b, c] = tris[i + j]; return at(u + a * kx, y + b * ky, d + c * kd); })); },
  };
  return w;
}

/** A parapet along the street from u0 to u1: posts at its ends, a moulded cap, and between them what the photos show. */
function parapet(w, u0, u1, y, d, kind, stone, high = 0.98) {
  const W = u1 - u0; if (W < 0.12) return;
  const { block } = w, iron = kind === "iron";
  if (W < 0.45) { block(stone, u0, u1, d - 0.3, d, y - 0.02, y + high); block(stone, u0 - 0.04, u1 + 0.04, d - 0.34, d + 0.05, y + high, y + high + 0.09); return; }
  block(stone, u0, u1, d - 0.26, d + 0.03, y - 0.06, y + 0.12);
  if (iron) { for (let i = 0, n = round(W / 0.13); i <= n; i++) w.bar(IRON, [u0 + (W * i) / n, y + 0.12, d - 0.12], [u0 + (W * i) / n, y + high, d - 0.12], 0.018); for (const h of [0.25, high - 0.14, high]) w.bar(IRON, [u0, y + h, d - 0.12], [u1, y + h, d - 0.12], 0.035); return; }
  // Cap in three steps
  block(stone, u0 - 0.02, u1 + 0.02, d - 0.27, d + 0.04, y + high - 0.15, y + high - 0.08); block(stone, u0 - 0.05, u1 + 0.05, d - 0.31, d + 0.09, y + high - 0.08, y + high - 0.02); block(stone, u0 - 0.07, u1 + 0.07, d - 0.33, d + 0.12, y + high - 0.02, y + high + 0.05);
  const n = max(1, round(W / 1.75)), post = 0.24, gap = (W - post * (n + 1)) / n;
  for (let i = 0; i <= n; i++) { const a = u0 + i * (gap + post); block(stone, a, a + post, d - 0.27, d + 0.035, y + 0.1, y + high - 0.14); block(stone, a + 0.05, a + post - 0.05, d, d + 0.055, y + 0.2, y + high - 0.24); }
  for (let i = 0; i < n; i++) {
    const a = u0 + post + i * (gap + post), b = a + gap, c = (a + b) / 2, h = high - 0.26, mid = y + 0.12 + h / 2;
    if (kind === "posts") { const q = max(2, round(gap / 0.24)); for (let j = 0; j < q; j++) w.turned(stone, a + (gap * (j + 0.5)) / q, d - 0.12, [[0.075, y + 0.12], [0.075, y + 0.17], [0.045, y + 0.2], [0.09, y + 0.12 + h * 0.35], [0.045, y + 0.12 + h * 0.72], [0.045, y + 0.12 + h * 0.86], [0.075, y + 0.12 + h * 0.92], [0.075, y + 0.12 + h]], 7); continue; }
    if (kind === "wood") { const q = max(3, round(gap / 0.16)); for (let j = 0; j < q; j++) { const u = a + (gap * (j + 0.5)) / q; block(OAK, u - 0.045, u + 0.045, d - 0.15, d - 0.09, y + 0.12, y + high - 0.15); } continue; }
    block(stone, a, b, d - 0.22, d - 0.05, y + 0.1, y + high - 0.14);
    // A raised frame, and the carving inside it
    for (const [p, q, r, t] of [[a + 0.06, b - 0.06, y + 0.18, y + 0.215], [a + 0.06, b - 0.06, y + high - 0.235, y + high - 0.2], [a + 0.06, a + 0.095, y + 0.2, y + high - 0.22], [b - 0.095, b - 0.06, y + 0.2, y + high - 0.22]]) block(stone, p, q, d - 0.06, d - 0.02, r, t);
    if (RELIEFS[kind]) { const k = min((gap - 0.22) / 1.45, 1.1); if (k > 0.3) w.put(stone, RELIEFS[kind], c, mid, d - 0.05, k, max(0.6, min(1, k * 1.25)) * (h / 0.72)); }
    else if (gap > 0.5) block(stone, a + 0.18, b - 0.18, d - 0.06, d - 0.03, y + 0.3, y + high - 0.32);
  }
}

// What stands before each house: [floor's depth, steps from u to u, ornament]. `wall` is the height of its own stone or plaster, and `foot` what stands beside the lowest step.
const T = {
  52: { d: 2.6, at: [2.6, 4.2], kind: "panel" }, 51: { d: 2.25, at: [1.5, 3.5], kind: "garland" }, 50: { d: 2.25, at: [1.5, 3], kind: "iron" },
  49: { d: 2.75, at: [4.2, 5.9], kind: "panel", foot: "ball" }, 48: { d: 2.75, at: [1.9, 3.3], kind: "panel" }, 47: { d: 2.75, at: [1.3, 3.2], kind: "posts" }, 46: { d: 2.6, at: [1.2, 2.6], kind: "panel" },
  45: { d: 2.5, at: [1.6, 4], kind: "bull" }, 44: { d: 2.25, at: [2.5, 5], kind: "figure", foot: "lion" }, 43: { d: 2.4, at: [2.2, 4.2], kind: "garland", foot: "lion" },
  42: { d: 2.6, at: [3.4, 5.6], kind: "panel", foot: "ball", stone: PALE }, 41: { d: 2.25, at: [3, 5.3], kind: "panel", foot: "ball", stone: PALE }, 40: { d: 1.9, at: [2.7, 4.3], kind: "iron" },
  39: { d: 2.7, at: [2.5, 5], kind: "garland", foot: "ball" }, 38: { d: 2.7, at: [2.2, 4.4], kind: "posts" }, 37: { d: 2.6, at: [1.6, 3.8], kind: "iron" },
  36: { d: 2.75, at: [1.75, 4.3], kind: "wood", base: BRICK }, 35: { d: 2.75, at: [1.9, 4], kind: "figure", base: BRICK }, 34: { d: 2.75, at: [2.6, 5], kind: "panel" },
  33: { d: 2.75, at: [1.9, 4.5], kind: "posts", foot: "ball" }, 32: { d: 2.75, at: [1.5, 3], kind: "iron" }, 31: { d: 2.75, at: [1.8, 3.8], kind: "panel" },
  30: { d: 3.25, at: [2, 5.2], kind: "garland", foot: "post", stone: DUSK }, 29: { d: 2.75, at: [1.8, 3.8], kind: "iron" }, 28: { d: 2.6, at: [1.6, 3.4], kind: "panel" },
  1: { d: 3, at: [1.7, 3.3], kind: "panel", foot: "stela" }, 2: { d: 3, at: [2.4, 5.2], kind: "panel", foot: "post" }, 3: { d: 3.25, at: [2.9, 5], kind: "garland", foot: "ball" },
  4: { d: 3, at: [1.8, 3.8], kind: "iron" }, 5: { d: 3, at: [3.6, 5.2], kind: "posts" }, 6: { d: 3, at: [1.9, 3.5], kind: "figure", foot: "post" }, 7: { d: 3, at: [0.75, 2.8], kind: "posts", foot: "post", stone: DUSK },
  8: { d: 3.5, at: [1.4, 4.2], kind: "panel", foot: "ball" }, 9: { d: 3, at: [1, 3], kind: "bull" }, 10: { d: 3.5, at: [2.2, 4.8], kind: "garland" }, 11: { d: 3.5, at: [2.6, 4.4], kind: "panel", foot: "stela" },
  12: { d: 3.2, at: [2.2, 4.4], kind: "fish" }, 13: { d: 3.2, at: [1.5, 4], kind: "figure" }, 14: { d: 3, at: [1.8, 3.4], kind: "iron" }, 15: { d: 3, at: [3.2, 5.6], kind: "posts", foot: "ball" },
  16: { d: 2.8, at: [2, 3.8], kind: "panel" }, 17: { d: 3.25, at: [2.3, 4.8], kind: "garland" }, 18: { d: 2.75, at: [1.6, 3.8], kind: "panel" }, 19: { d: 3, at: [1.2, 3.5], kind: "posts", foot: "ball" },
  20: { d: 3.5, at: [2, 3.7], kind: "bull" }, 21: { d: 3.25, at: [1.2, 3.5], kind: "garland", foot: "lion" }, 22: { d: 3, at: [1.8, 4], kind: "panel" }, 23: { d: 2.9, at: [1.75, 4.2], kind: "posts", foot: "ball" }, 24: { d: 2.5, at: [4.2, 6], kind: "panel" },
};
const RUN = 0.29;
/** Plaster in a grayed tone of the house. */
const gray = (c) => `#${[1, 3, 5].map((i, j) => round(parseInt(c.slice(i, i + 2), 16) * 0.25 + [142, 136, 125][j] * 0.72).toString(16).padStart(2, "0")).join("")}`;

function terrace(m, left, right, nth) {
  const t = T[m.no], w = pen(m), { block } = w, W = m.w, D = t.d, floor = streetAt(m) + m.floor, stone = t.stone ?? SAND, wall = t.base ?? `stone ${gray(HOUSES[m.no].b ?? HOUSES[m.no].c)}`, [a, b] = t.at;
  const low = min(w.earth(0, D), w.earth(W, D), w.earth((a + b) / 2, 5)), under = low - 0.8, foot = w.earth((a + b) / 2, 4.8), n = max(1, round((floor - foot) / 0.17)), rise = (floor - foot) / n, end = max(4.9, 1.1 + n * RUN), start = min(D, end - (n - 1) * RUN);
  // The floor, with a slot for the steps
  for (const [p, q, d] of [[0, a, D], [a, b, start], [b, W, D]]) { block(wall, p, q, -0.1, d - 0.02, under, floor - 0.14); block(FLOOR, p, q, -0.1, d + (d === D ? 0.06 : 0), floor - 0.14, floor); }
  for (let i = 1; i < n; i++) { const y = floor - i * rise, d = start + (i - 1) * RUN; block(stone, a + 0.02, b - 0.02, d - 0.04, d + RUN, under, y - 0.05); block(stone, a, b, d - 0.05, d + RUN + 0.03, y - 0.05, y); }
  parapet(w, 0.16, a, floor, D, t.kind, stone); parapet(w, b, W - 0.16, floor, D, t.kind, stone);
  // Cheeks beside the steps, where they are cut into the terrace, and iron rails down to the street
  for (const [u, out] of [[a, -1], [b, 1]]) {
    if (D - start > 0.6) { block(stone, out < 0 ? u - 0.12 : u, out < 0 ? u : u + 0.12, start, D - 0.3, floor, floor + 0.12); w.bar(IRON, [u + out * 0.06, floor + 0.92, start], [u + out * 0.06, floor + 0.92, D - 0.3], 0.035); for (let i = 0; i <= 4; i++) { const d = start + ((D - 0.3 - start) * i) / 4; w.bar(IRON, [u + out * 0.06, floor, d], [u + out * 0.06, floor + 0.92, d], 0.02); } }
    const y = w.earth(u, end), e = end + 0.02, k = u + out * 0.12, tall = { stela: 1.75, post: 0.75, ball: 0.5, lion: 0.55 }[t.foot];
    if (n > 3) { const from = [k, floor + 0.86, D - 0.02], to = [k, y + (tall ? min(tall, 0.8) : 0.85), e - 0.1]; w.bar(IRON, from, to, 0.04); if (!tall) { w.bar(IRON, [k, y, e - 0.1], to, 0.035); w.ball(IRON, k, to[1] + 0.03, e - 0.1, 0.05); } const mid = from.map((v, i) => (v + to[i]) / 2); w.bar(IRON, [mid[0], max(w.earth(k, mid[2]), floor - ((mid[2] - start) / RUN) * rise) - 0.1, mid[2]], mid, 0.028); }
    if (tall) {
      const c = u + out * 0.22, r = t.foot === "stela" ? 0.24 : 0.2;
      block(stone, c - r - 0.05, c + r + 0.05, e - r * 2 - 0.05, e + 0.05, y - 0.5, y + 0.14); block(stone, c - r, c + r, e - r * 2, e, y + 0.14, y + tall);
      if (t.foot === "stela") { block(stone, c - r - 0.06, c + r + 0.06, e - r * 2 - 0.06, e + 0.06, y + tall, y + tall + 0.1); w.put(stone, HEADS[1], c, y + tall * 0.72, e - 0.06, 0.62, 0.62, 0.4); block(stone, c - r + 0.07, c + r - 0.07, e, e + 0.03, y + 0.3, y + tall * 0.5); w.ball(stone, c, y + tall + 0.24, e - r, 0.16); }
      else if (t.foot === "ball") { block(stone, c - r - 0.04, c + r + 0.04, e - r * 2 - 0.04, e + 0.04, y + tall, y + tall + 0.07); w.turned(stone, c, e - r, [[0.12, y + tall + 0.07], [0.1, y + tall + 0.14]]); w.ball(stone, c, y + tall + 0.37, e - r, 0.25); }
      else if (t.foot === "lion") { w.put(stone, HEADS[1], c, y + tall + 0.2, e - r - 0.05, 0.95, 0.95, 0.9); }
      else block(stone, c - r - 0.04, c + r + 0.04, e - r * 2 - 0.04, e + 0.04, y + tall, y + tall + 0.08);
    }
  }
  // Cellar doors and windows in the terrace wall
  for (const [p, q, side] of [[0.4, a - 0.3, 0], [b + 0.3, W - 0.4, 1]]) {
    if (q - p < 0.65 || m.floor < 0.85) continue;
    const c = (p + q) / 2, wide = min(1.05, q - p), y = w.earth(c, D), h = floor - 0.24 - y; if (h < 0.55) continue;
    const door = (nth + side) % 2 === 0; block(stone, c - wide / 2 - 0.1, c + wide / 2 + 0.1, D - 0.1, D + 0.03, y - 0.3, y + h);
    if (door) { block(nth % 3 ? OAK : TEAL, c - wide / 2, c + wide / 2, D - 0.1, D + 0.045, y - 0.3, y + h - 0.1); block(stone, c - 0.012, c + 0.012, D, D + 0.05, y, y + h - 0.1); for (const v of [0.25, 0.7]) block(IRON, c - wide / 2 + 0.04, c + wide / 2 - 0.04, D, D + 0.055, y + h * v, y + h * v + 0.035); }
    else { block("paint #22262a", c - wide * 0.4, c + wide * 0.4, D - 0.1, D + 0.04, y + h * 0.3, y + h - 0.12); for (let i = 1; i < 6; i++) w.bar(IRON, [c - wide * 0.4 + (wide * 0.8 * i) / 6, y + h * 0.3, D + 0.055], [c - wide * 0.4 + (wide * 0.8 * i) / 6, y + h - 0.12, D + 0.055], 0.018); }
  }
  // Flower boxes on some parapets
  if (nth % 2 && t.kind !== "iron") for (const [p, q] of [[0.16, a], [b, W - 0.16]]) if (q - p > 1.1) { const c = (p + q) / 2, y = floor + 1.03; block(POT, c - 0.36, c + 0.36, D - 0.2, D - 0.0, y, y + 0.17); for (let i = 0; i < 6; i++) w.turned(i % 3 ? LEAF : "paint #b5485a", c - 0.3 + i * 0.12, D - 0.1 + 0.03 * (i % 2), [[0.05, y + 0.14], [0.1, y + 0.22], [0.07, y + 0.31], [0.01, y + 0.36]], 6); }
  return { w, floor, D, stone, wall };
}
/** The wall between two terraces. A stone gutter runs along its top and ends in a beast over the street. */
function divide(w, u, floor, D, stone, wall, nth) {
  const top = floor + 1.42, out = D + 0.85, low = w.earth(u, out) - 0.8, dip = 0.16;
  w.block(wall, u - 0.15, u + 0.15, -0.1, out - 0.35, low, top - 0.02, 0); w.block(stone, u - 0.2, u + 0.2, D - 0.32, D + 0.52, low, floor + 1.04); w.block(stone, u - 0.24, u + 0.24, D - 0.36, D + 0.56, floor + 1.04, floor + 1.12);
  // Two lips leave a channel between them
  w.block(stone, u - 0.17, u + 0.17, -0.05, out, top - 0.06, top + 0.1, dip); for (const k of [-1, 1]) w.block(stone, u + k * 0.13 - 0.05, u + k * 0.13 + 0.05, -0.05, out, top + 0.1, top + 0.24, dip);
  w.put(stone, HEADS[nth % 3], u, top - dip + 0.06, out + 0.1, 1.15);
}
/** A cast-iron street lantern. */
function lantern(e, n) {
  const [x, z] = pos(e, n), y = ground(e, n) - FOOT, r = (q, h, k = 8) => Array.from({ length: k }, (_, i) => [x + q * cos((i / k) * 2 * PI), y + h, z - q * sin((i / k) * 2 * PI)]);
  s.skin(IRON, [[0.2, -0.3], [0.2, 0.25], [0.13, 0.32], [0.15, 0.7], [0.08, 0.85], [0.055, 2.7], [0.09, 2.75], [0.05, 2.85], [0.13, 3.0]].map(([q, h]) => r(q, h)));
  s.skin(GLASS, [[0.12, 3.0], [0.21, 3.45]].map(([q, h]) => r(q, h, 6)), { cap: false }); for (let i = 0; i < 6; i++) { const a = (i / 6) * 2 * PI, p = (q, h) => [x + q * cos(a), y + h, z - q * sin(a)]; s.bar(IRON, p(0.215, 3.45), p(0.125, 3.0), 0.022); }
  s.skin(IRON, [[0.26, 3.44], [0.2, 3.56], [0.08, 3.68], [0.07, 3.76], [0.02, 3.86]].map(([q, h]) => r(q, h, 6)), { base: true });
}

let nth = 0;
for (const row of ["N1", "N2", "N3", "S1", "S2", "S3"]) {
  const list = UNITS.filter((m) => m.row === row && T[m.no]), made = list.sort((p, q) => { const f = front(list[0]); return (p.a[0] - q.a[0]) * f.t[0] + (p.a[1] - q.a[1]) * f.t[1]; }).map((m) => ({ m, ...terrace(m, 0, 0, nth++) }));
  for (const [i, h] of made.entries()) { const before = made[i - 1]; divide(h.w, 0, max(h.floor, before?.floor ?? -99), max(h.D, before?.D ?? 0), h.stone, h.wall, nth++); if (i === made.length - 1) divide(h.w, h.m.w, h.floor, h.D, h.stone, h.wall, nth++); }
}
// Lanterns stand between the paving and the terraces, on both sides.
for (const [no, u] of [[51, 6], [47, 0.5], [43, 5.8], [39, 7], [34, 6], [31, 5.7], [2, 6.4], [6, 5.3], [9, 0.2], [13, 5.4], [17, 6.8], [21, 5.7]]) { const m = UNITS.find((q) => q.no === no); lantern(...front(m).at(u, 5.6)); }

// The paving between the terraces follows the map's ground, from the church to the gate.
const PAVED = ["ashlar #7f7a72", "ashlar #8a857b"], line = (t) => [477526 + 163 * t, 720690.2 - 46.6 * t];
for (let i = 0; i < 82; i++) { const [a, b] = [line(i / 82), line((i + 1) / 82)], l = hypot(b[0] - a[0], b[1] - a[1]), n = [(a[1] - b[1]) / l, (b[0] - a[0]) / l], q = ([e, f], o) => { const p = [e + n[0] * o, f + n[1] * o], [x, z] = pos(...p); return [x, ground(...p) - FOOT + 0.07, z]; }; for (const [k, [o, w]] of [[-3.1, -1.9], [-1.9, 1.9], [1.9, 3.1]].entries()) s.quad(PAVED[k === 1 ? 0 : 1], q(a, o), q(b, o), q(b, w), q(a, w)); }

const file = path(mkdtempSync(path(tmpdir(), "mariacka-")), "terraces.glb"); writeFileSync(file, glb(s));
console.log(`${round([...s.sets.values()].reduce((n, l) => n + l.length / 9, 0))} triangles`);
console.log(execFileSync("npm", ["run", "-s", "landmark", "--", PLACE, file, "--building", "w484239679", "--name", "Mariacka Street", "--by", "pablo-mano", "--at", `${LAT0.toFixed(7)}, ${LON0.toFixed(7)}`, "--hollow", "--license", "ODbL-1.0", "--source", LASER, "--notes", "Drawn by site/scripts/art/gdansk-mariacka-terraces.mjs. The floor, depth and steps of each terrace are measured in GUGiK's open surface model (0.5 m, flown in 2024), and set on the map's own ground. Parapets, carvings, gutters with beasts, rails, cellar doors and lanterns are drawn by eye from open photos on Wikimedia Commons, and simplified. Terraces hidden under trees or awnings are estimated."], { encoding: "utf8" }).trim());
