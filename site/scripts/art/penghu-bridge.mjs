// The Penghu Great Bridge between Baisha and Xiyu, drawn in code: two causeways with a viaduct between them, the piers of the bridge that stood beside it before, and the white arches at both ends.
// Its line, its length and where the viaduct begins are from OpenStreetMap. The height of the road, the spacing of the piers and the arches are estimated from openly licensed photos, listed in places/tw/penghu/SOURCES.md. The lettering and the newer decorations of the arches are left out.
// Run with: node site/scripts/art/penghu-bridge.mjs places/tw/penghu rajivjc, then: npm run roads -- places/tw/penghu
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { METERS } from "../../../packages/opencities/src/builder/geo.mjs";
import { addLandmark } from "../../../packages/opencities/src/builder/landmark.mjs";
import { landOf } from "./crags.mjs";
import { along, glb, mix, shape } from "./tools.mjs";

const { PI, cos, floor, hypot, max, min, round, sin } = Math;
const [folder, by] = process.argv.slice(2);
if (!folder || !by) throw new Error("Give the place's folder and your GitHub username.");
const read = (f) => JSON.parse(readFileSync(join(folder, f), "utf8")), { center } = read("place.json"), scene = read("scene.json");

// The road's middle line, from Xiyu in the southwest to Baisha in the northeast. `s` counts meters along it, `v` to the northwest of it, `h` above the sea.
const LINE = [[23.639837, 119.540067], [23.640635, 119.540593], [23.641037, 119.540857], [23.641436, 119.541125], [23.641797, 119.541372], [23.642533, 119.541885], [23.643264, 119.542413], [23.643697, 119.54274], [23.644298, 119.543197], [23.645073, 119.543808], [23.645749, 119.54434], [23.649078, 119.546966], [23.650408, 119.548023], [23.650799, 119.548339], [23.651082, 119.548577], [23.651868, 119.549242], [23.652211, 119.54954], [23.65361, 119.550775], [23.655808, 119.552719], [23.656148, 119.553019], [23.657017, 119.55379], [23.657352, 119.554096], [23.657649, 119.554384]];
const HOME = LINE[11], KX = METERS * cos((HOME[0] * PI) / 180), flat = LINE.map(([lat, lon]) => [(lon - HOME[1]) * KX, (lat - HOME[0]) * METERS]), from = ([x, y]) => [HOME[0] + y / METERS, HOME[1] + x / KX].map((n) => round(n * 1e6) / 1e6);
const S = [0]; for (let i = 1; i < flat.length; i++) S.push(S[i - 1] + hypot(flat[i][0] - flat[i - 1][0], flat[i][1] - flat[i - 1][1]));
const LONG = S.at(-1), east = (s) => along(S.map((v, i) => [v, flat[i][0]]), s), north = (s) => along(S.map((v, i) => [v, flat[i][1]]), s);
const spot = (s, v = 0) => { const a = max(0, min(LONG - 16, s - 8)), d = [east(a + 16) - east(a), north(a + 16) - north(a)], l = hypot(...d); const past = min(0, s) + max(0, s - LONG); return [east(s) + (d[0] / l) * past - (d[1] / l) * v, north(s) + (d[1] / l) * past + (d[0] / l) * v]; };
const land = landOf(scene, center, { home: HOME }), VIADUCT = [S[6], S[12]], TOP = 10;
const HEIGHTS = [[0, land(spot(0))], [60, 7.4], [300, 9.6], [VIADUCT[0], TOP], [VIADUCT[1], TOP], [1700, 9.4], [2250, 8], [LONG - 40, 7.2], [LONG, land(spot(LONG))]], deck = (s) => along(HEIGHTS, s);
const PALE = "concrete #b9b5aa", WALK = "concrete #aaa597", CONCRETE = "concrete #a39e92", OLD = "concrete #7d6f60", STONE = "ashlar #8d8374", STEEL = "metal #c3c6c4", RED = "paint #b3261f", WHITE = "paint #f1efe8", BRICK = "brick #6f3b2f", GRANITE = "ashlar #8b8a84";
/** Bars that list their outside first, so they catch the light from the right side. */
const drawing = () => { const g = shape(), bar = g.bar; g.bar = (m, a, b, w, h) => bar(m, b, a, -w, h ?? w); return g; };

/** One stretch of the bridge, counted from its own middle. */
function stretch(a, b) {
  const at = spot((a + b) / 2), g = drawing(), p = (s, v, h) => { const [x, y] = spot(s, v); return [x - at[0], h - TOP, -(y - at[1])]; };
  /** A block along the bridge between `v0` and `v1`, whose top and bottom follow the road. */
  const beam = (m, s, t, v0, v1, lo, hi, caps = false) => { const r = (q) => [[v1, lo], [v0, lo], [v0, hi], [v1, hi]].map(([v, h]) => p(q, v, deck(q) + h)), A = r(s), B = r(t); for (let k = 0; k < 4; k++) { const j = (k + 1) % 4; g.quad(m, A[k], A[j], B[j], B[k]); } if (caps) { g.quad(m, ...B); g.quad(m, ...A.toReversed()); } };
  const block = (m, s, v, along, across, lo, hi) => { const r = (h) => [p(s - along / 2, v - across / 2, h), p(s + along / 2, v - across / 2, h), p(s + along / 2, v + across / 2, h), p(s - along / 2, v + across / 2, h)]; g.skin(m, [r(lo), r(hi)], { base: true }); };
  const bays = round((b - a) / 12), step = (b - a) / bays;
  for (let i = 0; i < bays; i++) {
    const s = a + i * step, t = s + step, over = s + step / 2 > VIADUCT[0] && s + step / 2 < VIADUCT[1];
    for (const k of [-1, 1]) {
      const side = (u, w) => (k < 0 ? [-w, -u] : [u, w]);
      // A concrete wall along each edge, with a steel rail on short posts.
      if (s > 26 && t < LONG - 14) { beam(PALE, s, t, ...side(6.2, 6.55), -0.5, 0.82); beam(WALK, s, t, ...side(4.75, 6.2), -0.1, 0.36); beam(STEEL, s, t, ...side(6.3, 6.46), 1.06, 1.2); for (let q = s + step / 8; q < t; q += step / 4) beam(STEEL, q - 0.09, q + 0.09, ...side(6.33, 6.43), 0.8, 1.08); }
      // The causeways stand on walls of stone that lean in a little.
      if (!over) { const lean = (q) => [p(q, k * 7.4, -1.5), p(q, k * 6.5, max(-1.4, deck(q) - 0.35))], [l0, u0] = lean(s), [l1, u1] = lean(t); g.quad(STONE, ...(k > 0 ? [l1, l0, u0, u1] : [l0, l1, u1, u0])); beam(PALE, s, t, ...side(6.2, 6.7), -0.6, -0.2); }
    }
    if (over) { beam(CONCRETE, s, t, -6.5, 6.5, -0.75, -0.12); for (const v of [-4.6, -1.55, 1.55, 4.6]) beam(CONCRETE, s, t, v - 0.45, v + 0.45, -2.3, -0.7); }
    else beam(CONCRETE, s, t, -6.3, 6.3, -0.6, -0.12);
    // Water pipe on brackets, outside the northwestern edge.
    if (s > 60 && t < LONG - 60) { beam(WHITE, s, t, 7.0, 7.32, -0.25, 0.07); for (const q of [s + step / 4, s + (3 * step) / 4]) beam(OLD, q - 0.1, q + 0.1, 6.4, 7.4, -0.42, -0.26); }
  }
  // Solid piers under the viaduct, as wide as the road.
  const spans = round((VIADUCT[1] - VIADUCT[0]) / 35);
  for (let i = 0; i <= spans; i++) {
    const s = mix(VIADUCT[0], VIADUCT[1], i / spans), end = i === 0 || i === spans; if (s < a || s >= b) continue;
    block(PALE, s, 0, end ? 2.6 : 2, end ? 13 : 9.4, -3, TOP - 3.2); block(PALE, s, 0, 2.3, 12.4, TOP - 3.25, TOP - 2.28);
  }
  // The piers of the older bridge, in pairs under a crossbeam with a red band, and now and then a solid one.
  for (let n = 0, s = VIADUCT[0] + 22; s < VIADUCT[1] - 15; s += 20, n++) {
    if (s < a || s >= b) continue;
    const v = 15.5, ring = (w, r, h) => Array.from({ length: 12 }, (_, k) => { const t = (-k / 12) * 2 * PI, [x, y] = spot(s + r * cos(t), v + w + r * sin(t)); return [x - at[0], h - TOP, -(y - at[1])]; });
    if (n % 9 === 4) { block(OLD, s, v, 2.6, 4.6, -3, 2.6); block(RED, s, v, 2.64, 4.64, 2.6, 3.2); block(OLD, s, v, 2.6, 4.6, 3.2, 6.6); block(OLD, s, v, 3.1, 5.9, 6.6, 7.9); continue; }
    for (const w of [-1.55, 1.55]) { const tube = (m, lo, hi, r, o = {}) => g.skin(m, [ring(w, r, lo), ring(w, r, hi)], { cap: false, ...o }); tube(OLD, -3, 2.6, 0.75); tube(RED, 2.6, 3.2, 0.77); tube(OLD, 3.2, 6.9, 0.75); }
    block(OLD, s, v, 1.6, 5.9, 6.9, 7.8); for (const w of [-2.1, 0, 2.1]) block(OLD, s, v + w, 0.9, 0.7, 7.75, 8);
  }
  return { g, at: from(at) };
}

/** A white arch over the road at one end, between low walls of brick with a stone coping. */
function arch(s) {
  const at = spot(s), base = land(at), g = drawing(), p = (q, v, h) => { const [x, y] = spot(s, 0), d = [spot(s, 1)[0] - x, spot(s, 1)[1] - y]; return [x + d[0] * v + d[1] * q - at[0], h, -(y + d[1] * v - d[0] * q - at[1])]; };
  const N = 28, ring = (i) => { const t = (i / N) * PI, thick = mix(0.95, 2.5, Math.abs(cos(t)) ** 2.5), deep = mix(0.75, 1.15, Math.abs(cos(t)) ** 2), [X, Y] = [10.6 * cos(t), 7.9 * sin(t) ** 0.92], [x, y] = [(10.6 - thick) * cos(t), (7.9 - 0.95) * sin(t) ** 0.92]; return [p(-deep, X, Y), p(deep, X, Y), p(deep, x, y), p(-deep, x, y)]; };
  for (let i = 0; i < N; i++) { const a = ring(i), b = ring(i + 1); for (let k = 0; k < 4; k++) { const j = (k + 1) % 4; g.quad(WHITE, a[k], b[k], b[j], a[j]); } }
  const block = (m, q, v, along, across, lo, hi) => { const r = (h) => [p(q - along / 2, v - across / 2, h), p(q + along / 2, v - across / 2, h), p(q + along / 2, v + across / 2, h), p(q - along / 2, v + across / 2, h)]; g.skin(m, [r(lo), r(hi)], { base: true }); };
  for (const k of [-1, 1]) {
    block(GRANITE, 0, k * 10.1, 3.4, 5.4, -2, 1.15); block(BRICK, 0, k * 14.2, 0.9, 6.6, -2, 2.9); block(GRANITE, 0, k * 13.9, 1.9, 7.6, 2.9, 3.45);
  }
  return { g, at: from(at), gates: [{ width: 13.5, height: 5.2, ends: [from(spot(s - 3.2)), from(spot(s + 3.2))] }] };
}

const dir = mkdtempSync(join(tmpdir(), "bridge-")), SOURCE = "https://www.openstreetmap.org/way/1093500110", common = { name: "Penghu Great Bridge", building: "w1093500110", partly: true, by, source: SOURCE, license: "ODbL-1.0", credit: "OpenStreetMap contributors" };
const add = async ({ g, ...o }) => { const f = join(dir, `${o.id}.glb`); writeFileSync(f, glb(g)); if (process.env.KEEP) writeFileSync(join(process.env.KEEP, `${o.id}.glb`), glb(g)); await addLandmark(folder, f, { ...common, ...o }, console.log); };
try {
  const PARTS = 6, line = [...new Set([-9, ...S, ...HEIGHTS.map(([s]) => s), LONG + 9])].sort((a, b) => a - b).map((s) => [...from(spot(s)), round((s < 0 || s > LONG ? land(spot(s)) : deck(s)) * 100) / 100]);
  for (let i = 0; i < PARTS; i++) await add({ ...stretch((LONG * i) / PARTS, (LONG * (i + 1)) / PARTS), id: `penghu-great-bridge-${i + 1}`,
    // Each part has the whole road, because the map's road is one line from shore to shore.
    road: { height: TOP, width: 12.3, across: 12.3, ends: [from(spot(-8)), from(spot(LONG + 8))], raised: true, along: line },
    notes: "Drawn in code by site/scripts/art/penghu-bridge.mjs. The line, the length and the two causeways are from OpenStreetMap. The road's height, about 10 m above the sea, the spacing of the piers and the piers of the older bridge beside it are estimated from openly licensed photos." });
  for (const [k, s] of [["xiyu", -2], ["baisha", LONG + 2]]) await add({ ...arch(s), id: `penghu-great-bridge-arch-${k}`, notes: "Drawn in code by site/scripts/art/penghu-bridge.mjs. Its size and its exact spot are estimated from openly licensed photos. The lettering and the newer decorations are left out." });
} finally { rmSync(dir, { recursive: true }); }
