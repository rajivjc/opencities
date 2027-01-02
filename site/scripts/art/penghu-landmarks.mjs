// Xiyu Lighthouse with the white houses of its yard, and the Tianhou Temple of Magong, drawn in code.
// Their outlines are from OpenStreetMap. Heights, roofs and colors are estimated from openly licensed photos, listed in places/tw/penghu/SOURCES.md. Carvings, signs and lettering are left out.
// Run with: node site/scripts/art/penghu-landmarks.mjs places/tw/penghu rajivjc
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { inside, METERS } from "../../../packages/opencities/src/builder/geo.mjs";
import { addLandmark } from "../../../packages/opencities/src/builder/landmark.mjs";
import { apart, landOf } from "./crags.mjs";
import { glb, mix, rect, round as circle, shape } from "./tools.mjs";

const { abs, cos, hypot, max, min, PI, round, sin } = Math;
const [folder, by] = process.argv.slice(2);
if (!folder || !by) throw new Error("Give the place's folder and your GitHub username.");
const read = (f) => JSON.parse(readFileSync(join(folder, f), "utf8")), { center } = read("place.json"), scene = read("scene.json");
const drawing = () => { const g = shape(), bar = g.bar; g.bar = (m, a, b, w, h) => bar(m, b, a, -w, h ?? w); return g; };
// The lighthouse yard is level in every photo, but the 20 m height model lets it fall 10 m toward the sea. Its ground is raised here, before anything is placed on it.
const YARD = { low: 54, ring: [[23.562372, 119.468653], [23.56232, 119.469144], [23.562727, 119.469288], [23.562962, 119.468814]] };
function raise() {
  const { half, across, steps } = scene.hills, cell = (2 * half) / (across - 1), KX = METERS * cos((center[0] * PI) / 180), ring = YARD.ring.map(([lat, lon]) => [(lon - center[1]) * KX, (lat - center[0]) * METERS]), zero = scene.hills.low ?? 0;
  let up = 0, was = 0, moved = 0;
  const high = steps.map((v, k) => { up += v; const q = [(k % across) * cell - half, half - Math.floor(k / across) * cell]; if (!inside(q, ring) && apart(q, ring) > 9) return up; const to = max(up, round((YARD.low - zero) * 10)); if (to > up) moved++; return to; });
  scene.hills.steps = high.map((v) => { const d = v - was; was = v; return d; });
  writeFileSync(join(folder, "scene.json"), JSON.stringify(scene)); console.log(`${moved} spots of the lighthouse yard raised`);
}
const local = (home) => { const KX = METERS * cos((home[0] * PI) / 180), land = landOf(scene, center, { home }), to = ([lat, lon]) => [(lon - home[1]) * KX, (lat - home[0]) * METERS]; return { land, to, base: land([0, 0]) }; };

const WHITE = "paint #f0efe9", PLASTER = "concrete #e8e6de", BLACK = "metal #26292b", GLASS = "glass #9fb4bd", SHUT = "paint #59656a", LAMP = "lamp #fff1c9";
const LIGHT = [23.5625548, 119.4690827], HOUSES = {
  w774735250: [[23.562377, 119.468657], [23.562358, 119.468731], [23.562466, 119.468764], [23.562471, 119.468747], [23.562522, 119.468762], [23.562536, 119.468706], [23.562485, 119.46869]],
  w774735251: [[23.562854, 119.46892], [23.5628, 119.469059], [23.562845, 119.46908], [23.562899, 119.468941]],
  w774735252: [[23.562718, 119.468898], [23.562792, 119.468937], [23.562804, 119.468908], [23.56282, 119.468917], [23.562841, 119.46887], [23.562825, 119.468862], [23.562839, 119.46883], [23.562765, 119.468792]],
  w774735253: [[23.56268, 119.46905], [23.562669, 119.46908], [23.562655, 119.469074], [23.562645, 119.469101], [23.562656, 119.469106], [23.562639, 119.469155], [23.562667, 119.469167], [23.562663, 119.46918], [23.562683, 119.469188], [23.562687, 119.469176], [23.562721, 119.46919], [23.562731, 119.469165], [23.562713, 119.469157], [23.562742, 119.469076]],
  w774735254: [[23.562709, 119.468931], [23.562679, 119.469007], [23.562754, 119.469043], [23.562772, 119.468998], [23.562781, 119.469003], [23.562794, 119.468971]],
  w1379623718: [[23.562694, 119.46878], [23.562673, 119.46883], [23.562601, 119.468795], [23.562621, 119.468744]],
};
/** An iron tower that narrows upward, with a black gallery on brackets, a watch room, a lantern and a dome. */
function tower() {
  const g = drawing(), ring = (r, y, n = 28) => circle(r, y, n), tube = (m, list, o) => g.skin(m, list.map(([r, y]) => ring(r, y)), { cap: false, ...o });
  tube("stone #a98f6a", [[2.9, -1.5], [2.9, 0.12]], { cap: true }); tube(BLACK, [[1.62, 0], [1.6, 0.3]]); tube(WHITE, [[1.52, 0.3], [1.36, 2.4], [1.22, 4.6], [1.14, 6.3], [1.24, 6.75]]);
  tube(BLACK, [[1.25, 6.6], [1.95, 6.72], [1.95, 6.86]], { cap: true });
  for (let i = 0; i < 12; i++) { const t = (i / 12) * 2 * PI, q = (r, y) => [r * cos(t), y, r * sin(t)]; g.bar(BLACK, q(1.16, 5.9), q(1.85, 6.68), 0.09); g.bar(BLACK, q(1.9, 6.8), q(1.9, 7.9), 0.05); }
  const hoop = (r, y, w) => { const c = ring(r, y, 24); c.forEach((a, i) => g.bar(BLACK, a, c[(i + 1) % 24], w)); };
  for (const y of [7.15, 7.5, 7.9]) hoop(1.9, y, 0.045);
  tube(WHITE, [[1.16, 6.8], [1.14, 8.25]]); tube(BLACK, [[1.16, 8.2], [1.45, 8.26], [1.45, 8.36]], { cap: true }); hoop(1.42, 8.8, 0.04); for (let i = 0; i < 10; i++) { const t = (i / 10) * 2 * PI; g.bar(BLACK, [1.42 * cos(t), 8.3, 1.42 * sin(t)], [1.42 * cos(t), 8.8, 1.42 * sin(t)], 0.04); }
  tube(WHITE, [[1.06, 8.36], [1.06, 8.62]]); tube(GLASS, [[1.0, 8.6], [1.0, 9.62]]); tube(LAMP, [[0.3, 8.7], [0.34, 9.1], [0.28, 9.45]], { cap: true });
  for (let i = 0; i < 10; i++) { const [a, b] = [i, i + 1].map((k) => (k / 10) * 2 * PI), q = (t, y) => [1.04 * cos(t), y, 1.04 * sin(t)]; g.bar(WHITE, q(a, 8.6), q(b, 9.62), 0.07); g.bar(WHITE, q(b, 8.6), q(a, 9.62), 0.07); }
  tube(WHITE, [[1.08, 9.58], [1.16, 9.72]]); tube(BLACK, [[1.2, 9.7], [1.05, 9.98], [0.72, 10.2], [0.34, 10.32], [0.2, 10.5], [0.08, 10.56]], { cap: true });
  g.bar(BLACK, [0, 10.5, 0], [0, 11.1, 0], 0.05); g.bar(BLACK, [-0.35, 10.85, 0], [0.35, 10.85, 0], 0.04); g.bar(BLACK, [0, 10.85, -0.35], [0, 10.85, 0.35], 0.04); g.bar(BLACK, [-0.4, 11.05, 0], [0.3, 11.05, 0], 0.07, 0.14);
  // The door, toward the yard in the northwest, and two small windows.
  const t = PI * 1.25, q = (r, y, w) => [r * cos(t) - w * sin(t), y, r * sin(t) + w * cos(t)]; g.bar(WHITE, q(1.48, 1.35, 0), q(1.6, 1.35, 0), 1.05, 2.3); g.bar(SHUT, q(1.58, 1.3, 0), q(1.63, 1.3, 0), 0.8, 2.0); g.bar(SHUT, q(1.1, 4.6, 0), q(1.28, 4.6, 0), 0.4, 0.6);
  return g;
}
/** A low white house with a flat roof, a cornice and shuttered windows. */
function house(g, corners, { land, base }) {
  const area = corners.reduce((s, [x, y], i) => { const [a, b] = corners[(i + 1) % corners.length]; return s + x * b - a * y; }, 0), c = area > 0 ? corners : corners.toReversed(), floor = max(...c.map(land)) - base, mid = [0, 1].map((k) => c.reduce((s, q) => s + q[k], 0) / c.length);
  const r = (h, out = 0) => c.map(([x, y], i) => { const a = c[(i + c.length - 1) % c.length], b = c[(i + 1) % c.length], n = [[a, [x, y]], [[x, y], b]].map(([p, q]) => { const l = hypot(q[0] - p[0], q[1] - p[1]); return [(q[1] - p[1]) / l, (p[0] - q[0]) / l]; }); return [x + (n[0][0] + n[1][0]) * out, h + floor, -(y + (n[0][1] + n[1][1]) * out)]; });
  g.skin(PLASTER, [r(-4, 0.08), r(0.5, 0.08)], { cap: false }); g.skin(WHITE, [r(0.5), r(3.7)], { cap: false }); g.skin(WHITE, [r(3.55, 0.01), r(3.7, 0.16), r(3.95, 0.16)], { cap: false }); g.skin(WHITE, [r(3.9), r(4.25)], { cap: false });
  g.skin("concrete #d8d5cb", [r(3.6, -0.02), r(3.85, -0.02)]); const a = r(4.25), b = r(4.25, -0.2), d = r(3.8, -0.2); a.forEach((p, i) => { const n = (i + 1) % a.length; g.quad(WHITE, p, a[n], b[n], b[i]); g.quad(WHITE, b[i], b[n], d[n], d[i]); });
  c.forEach((p, i) => { const q = c[(i + 1) % c.length], l = hypot(q[0] - p[0], q[1] - p[1]), n = Math.floor(l / 3.2), o = [(q[1] - p[1]) / l, (p[0] - q[0]) / l]; for (let k = 0; k < n; k++) { const u = (k + 0.5) / n, [x, y] = [mix(p[0], q[0], u), mix(p[1], q[1], u)], at = (e, h) => [x + o[0] * e, h + floor, -(y + o[1] * e)], door = k === 0 && n > 2; g.bar(PLASTER, at(-0.1, door ? 1.3 : 2), at(0.05, door ? 1.3 : 2), 1.3, door ? 2.6 : 1.5); g.bar(SHUT, at(-0.1, door ? 1.25 : 2), at(0.08, door ? 1.25 : 2), 1.0, door ? 2.3 : 1.2); } });
  return mid;
}

// The temple, seen with its front to the south. `x` runs east, `z` south, from the middle of its outline.
const TILE = "slate #a2705c", RED_TILE = "slate #b0573c", DEEP = "slate #7f5a4b", RIDGE = "stone #b3b0a5", GREEN = "paint #3f6a55", WOOD = "wood #41352d", DARK = "paint #2a2420", GRAY = "ashlar #76756f", STONE = "stone #97928a", RED = "paint #9c3a33", LIME = "paint #e4e1d8";
/** A southern roof that sags from ridge to eaves and from end to middle. Its ridge curves up into split, pointed tails. */
function saddle(g, x, z, w, d, eave, ridge, { curl = 1.5, sag = 0.5, tile = TILE, tails = true, wall = LIME, fine = true } = {}) {
  const hw = w / 2, hd = d / 2, M = fine ? 14 : 6, N = fine ? 5 : 2, rise = (u) => sag * abs(u) ** 2.4, high = (u, v) => eave + rise(u) + (ridge - eave) * (1 - abs(v)) ** 1.25, at = (u, v, up = 0) => [x + u * hw, high(u, v) + up, z + v * hd];
  for (let i = 0; i < M; i++) { const [a, b] = [i, i + 1].map((k) => (k / M) * 2 - 1); for (const k of [-1, 1]) for (let j = 0; j < N; j++) { const [s, t] = [j, j + 1].map((q) => k * (1 - q / N)), q = [at(a, s), at(b, s), at(b, t), at(a, t)]; g.quad(tile, ...(k > 0 ? q : q.toReversed())); }
    for (const k of [-1, 1]) { const q = [at(a, k, -0.32), at(b, k, -0.32), at(b, k), at(a, k)]; g.quad(GREEN, ...(k > 0 ? q : q.toReversed())); } const u = [at(a, -1, -0.32), at(b, -1, -0.32), at(b, 1, -0.32), at(a, 1, -0.32)]; g.quad(WOOD, ...u); }
  if (fine) for (let i = 1, n = round(w / 0.55); i < n; i++) { const u = (i / n) * 2 - 1; for (const k of [-1, 1]) for (let j = 0; j < 3; j++) g.bar(DEEP, at(u, k * (1 - j / 3), 0.05), at(u, k * (1 - (j + 1) / 3), 0.05), 0.17, 0.13); }
  // Gable walls, and thick edges that run down the slope.
  for (const e of [-1, 1]) { const u = e * 0.94; for (let j = 0; j < N * 2; j++) { const [a, b] = [j, j + 1].map((k) => (k / (N * 2)) * 2 - 1), q = [[x + u * hw, eave - 0.6, z + b * hd * 0.86], [x + u * hw, eave - 0.6, z + a * hd * 0.86], at(u, a * 0.86, -0.05), at(u, b * 0.86, -0.05)]; g.quad(wall, ...(e > 0 ? q : q.toReversed())); } for (const k of [-1, 1]) for (let j = 0; j < N; j++) g.bar(RIDGE, at(e * 0.97, k * (1 - j / N), 0.12), at(e * 0.97, k * (1 - (j + 1) / N), 0.12), 0.36, 0.3); }
  // The ridge.
  const R = fine ? 18 : 8, line = (k) => { const u = (k / R) * 2 - 1; return [x + u * (hw + 0.1), high(u * 0.99, 0) + 0.35 + curl * abs(u) ** 3.2, z]; };
  for (let k = 0; k < R; k++) { const a = line(k), b = line(k + 1); g.bar(RIDGE, a, b, 0.36, 0.75); if (fine) g.bar(GREEN, [a[0], a[1] + 0.05, a[2]], [b[0], b[1] + 0.05, b[2]], 0.42, 0.24); }
  if (tails) for (const e of [-1, 1]) { const a = line(e > 0 ? R : 0); for (const k of fine ? [-0.14, 0.14] : [0]) { const b = [a[0] + e * 0.5, a[1] + 0.75, z + k], c = [a[0] + e * 0.75, a[1] + 1.55, z + k * 2]; g.bar(RIDGE, a, b, 0.16, 0.28); g.bar(RIDGE, b, c, 0.09, 0.12); } }
}
function temple({ fine = true } = {}) {
  const g = drawing(), W = 19.4, F = 1.5, box = (m, x0, x1, z0, z1, y0, y1) => g.box(m, (x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, y0, y1), H = W / 2;
  // The hill climbs to the back, so each court lies higher than the one before it.
  const M = F + 0.9, B = M + 1.1;
  box(GRAY, -H, H, 14, 24, -3, F); box(GRAY, -H, H, -8, 14, -3, M); box(GRAY, -H, H, -24, -8, -3, B);
  for (let i = 0; i < 6; i++) { const t = (6 - i) * 0.25, out = (i + 1) * 0.5; box(STONE, -6.2 - out * 0.4, 6.2 + out * 0.4, 23.9, 24 + out, -2, t - 0.02); }
  for (const e of [-1, 1]) for (let i = 0; i < 5; i++) { const t = (5 - i) * 0.25; box(STONE, e > 0 ? 7 : -9.4, e > 0 ? 9.4 : -7, 23.9, 24 + (i + 1) * 0.38, -2, t); }
  // Front hall: open porch between stone posts, carved doors in dark wood, and a wing on each side with a curved red gable.
  box(WOOD, -5.2, 5.2, 15, 20.6, F, F + 4.5); for (const x of [-3.9, -1.3, 1.3, 3.9]) { box(DARK, x - 0.95, x + 0.95, 20.55, 20.72, F + 0.15, F + 3); if (fine) for (const k of [-0.5, 0.5]) box("wood #5d4a3b", x + k - 0.38, x + k + 0.38, 20.7, 20.8, F + 0.3, F + 2.8); }
  for (const x of [-5.3, 5.3]) box(STONE, x - 0.35, x + 0.35, 15, 23.6, F, F + 4.3); for (const x of [-2.3, 2.3]) { g.skin(STONE, [circle(0.24, F, 10, x, 23.1), circle(0.2, F + 4.3, 10, x, 23.1)]); box(WOOD, x - 0.16, x + 0.16, 20.6, 23.4, F + 3.6, F + 4.1); }
  box(WOOD, -5.4, 5.4, 22.9, 23.3, F + 3.95, F + 4.45);
  if (fine) for (const e of [-1, 1]) { const [a, b] = e > 0 ? [2.6, 4.9] : [-4.9, -2.6]; box("wood #8a8378", a, b, 23.05, 23.13, F + 0.85, F + 0.95); for (let x = a; x <= b + 0.01; x += 0.23) box("wood #8a8378", x - 0.03, x + 0.03, 23.05, 23.13, F, F + 0.9); }
  saddle(g, 0, 19.3, 11.8, 9.6, F + 4.5, F + 7, { curl: 1.5, fine }); saddle(g, 0, 19.3, 7.4, 5.4, F + 5.9, F + 7.65, { curl: 1.3, fine });
  for (const e of [-1, 1]) {
    const x = e * 7.6, [a, b] = [x - 2.05, x + 2.05];
    box(GRAY, a, b, 15, 22.6, F, F + 1.4); box(LIME, a, b, 15, 22.55, F + 1.4, F + 3.3); box(RED, a + 0.2, b - 0.2, 22.5, 22.64, F + 1.5, F + 2.9); box(STONE, a + (e > 0 ? 1.8 : 1.1), a + (e > 0 ? 3 : 2.3), 22.6, 22.72, F + 1.6, F + 2.8); box(DARK, e > 0 ? a + 0.2 : b - 1.3, e > 0 ? a + 1.3 : b - 0.2, 22.6, 22.74, F, F + 2.3); box(STONE, a - 0.05, b + 0.05, 15, 22.75, F + 3.2, F + 3.5);
    // The gable: a red panel under a curved stone edge, and a tiled roof behind it.
    const K = fine ? 12 : 6, top = (t) => F + 3.5 + 1.75 * cos(t * PI * 0.5) ** 0.75 * (1 - 0.12 * cos(t * 9)), P = Array.from({ length: K + 1 }, (_, i) => { const t = (i / K) * 2 - 1; return [x + t * 2.1, top(t)]; });
    for (let i = 0; i < K; i++) { const [p, q] = [P[i], P[i + 1]], z = 22.6; g.quad(RED, [p[0], F + 3.45, z], [q[0], F + 3.45, z], [q[0], q[1], z], [p[0], p[1], z]); g.bar(RIDGE, [p[0], p[1] + 0.08, z - 0.05], [q[0], q[1] + 0.08, z - 0.05], 0.45, 0.26); const r = [[p[0], p[1], 22.4], [q[0], q[1], 22.4], [q[0], q[1], 14.5], [p[0], p[1], 14.5]]; g.quad(TILE, ...r); g.quad(LIME, [q[0], F + 3.45, 14.5], [p[0], F + 3.45, 14.5], [p[0], p[1], 14.5], [q[0], q[1], 14.5]); }
  }
  // White outer walls with a few barred windows, and low roofs along both sides of the courts.
  for (const e of [-1, 1]) {
    const o = e * H, i = e * (H - 2.6), [a, b] = [min(o, i), max(o, i)]; box(LIME, a, b, -9, 15, M - 0.5, M + 3.4); box(LIME, a, b, -24, -9, B - 0.5, B + 3.6);
    for (const [z0, z1, y] of [[-9, 15, M + 3.4], [-24, -9, B + 3.6]]) { const q = [[o + e * 0.2, y, z1], [o + e * 0.2, y, z0], [i, y + 0.9, z0], [i, y + 0.9, z1]]; g.quad(RED_TILE, ...(e > 0 ? q : q.toReversed())); g.quad(LIME, ...(e > 0 ? [[i, y - 0.1, z0], [i, y - 0.1, z1], [i, y + 0.9, z1], [i, y + 0.9, z0]] : [[i, y - 0.1, z1], [i, y - 0.1, z0], [i, y + 0.9, z0], [i, y + 0.9, z1]])); g.box(LIME, (o + i) / 2, z1 - 0.05, abs(o - i), 0.1, y, y + 0.45); g.box(LIME, (o + i) / 2, z0 + 0.05, abs(o - i), 0.1, y, y + 0.45); g.bar(RIDGE, [o + e * 0.15, y + 0.08, z0], [o + e * 0.15, y + 0.08, z1], 0.3, 0.22); }
    for (const z of [11, 3, -4, -14]) { const y = z < -9 ? B : M; box(STONE, min(o, o + e * 0.08), max(o, o + e * 0.08), z - 0.75, z + 0.75, y + 0.7, y + 2.5); box(DARK, min(o, o + e * 0.12), max(o, o + e * 0.12), z - 0.5, z + 0.5, y + 0.9, y + 2.3); }
  }
  // Main hall and the hall behind it.
  const hall = (w, z0, z1, y, eave, ridge, o) => { box(LIME, -w / 2, w / 2, z0, z1, y - 0.5, y + eave); box(WOOD, -w / 2 + 0.6, w / 2 - 0.6, z1 - 0.1, z1 + 0.12, y, y + eave - 0.7); for (const x of [-0.3, -0.1, 0.1, 0.3]) box(DARK, x * w - 0.8, x * w + 0.8, z1 + 0.1, z1 + 0.2, y + 0.1, y + 2.8); saddle(g, 0, (z0 + z1) / 2, w + 1.2, z1 - z0 + 2.6, y + eave, y + ridge, { fine, ...o }); };
  hall(13, -6, 7, M + 0.4, 5, 8.6, { curl: 1.9, sag: 0.7 }); hall(14, -22.8, -13.5, B + 0.3, 6.6, 9.6, { curl: 1.6, tile: RED_TILE });
  return g;
}

const dir = mkdtempSync(join(tmpdir(), "penghu-"));
const add = async (g, plain, o) => { const [a, b] = ["near", "far"].map((k) => join(dir, `${o.id}-${k}.glb`)); writeFileSync(a, glb(g)); writeFileSync(b, glb(plain)); if (process.env.KEEP) for (const [k, s] of [["near", g], ["far", plain]]) writeFileSync(join(process.env.KEEP, `${o.id}-${k}.glb`), glb(s)); await addLandmark(folder, a, { by, plain: b, license: "ODbL-1.0", credit: "OpenStreetMap contributors", ...o }, console.log); };
try {
  raise();
  const spot = local(LIGHT), yard = () => { const g = tower(); for (const ring of Object.values(HOUSES)) house(g, ring.map(spot.to), spot); return g; };
  await add(yard(), yard(), { id: "xiyu-lighthouse", name: "Xiyu Lighthouse", building: "n761954108", replaces: Object.keys(HOUSES), at: LIGHT, source: "https://www.openstreetmap.org/node/761954108", notes: "Drawn in code by site/scripts/art/penghu-landmarks.mjs. The spot and the outlines of the houses are from OpenStreetMap. The height, about 11 m with the weathervane, and every detail are estimated from openly licensed photos." });
  const [s, n] = [[(23.564487 + 23.564508) / 2, (119.563952 + 119.564146) / 2], [(23.564915 + 23.564936) / 2, (119.563898 + 119.564092) / 2]], mid = [0, 1].map((k) => (s[k] + n[k]) / 2), at = local(mid), v = at.to(n), turn = (Math.atan2(v[0], v[1]) * 180) / PI, street = at.land(at.to(s).map((q) => q * 1.1)) - at.base;
  const made = (o) => { const g = temple(o); g.turn(-turn); for (const p of g.sets.values()) for (let i = 1; i < p.length; i += 3) p[i] += street; return g; };
  console.log({ turn, street });
  await add(made(), made({ fine: false }), { id: "penghu-tianhou-temple", name: "Penghu Tianhou Temple", building: "w330868213", at: mid, source: "https://www.openstreetmap.org/way/330868213", notes: "Drawn in code by site/scripts/art/penghu-landmarks.mjs. The outline is from OpenStreetMap. The halls, their heights, the curved roofs and the colors are estimated from openly licensed photos, which show the front, one side and one roof. The courts and the back are a simple guess. Carvings, paintings and lettering are left out." });
} finally { rmSync(dir, { recursive: true }); }
