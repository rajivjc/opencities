// Lisbon's Fonte Luminosa on Alameda Dom Afonso Henriques: the wall with its three cascades, the basins, the statues, the terrace on top and the stairs beside it.
//   node site/scripts/art/lisbon-fonte.mjs places/pt/lisbon   (after lisbon-fonte-ground.mjs)
//   node site/scripts/art/lisbon-fonte.mjs --save fonte.glb
// The first command also writes place.json another way and adds a source that it has already, so restore that file afterwards.
// Measured on the national laser scan and the aerial photo of Direção-Geral do Território (CC BY 4.0). What they can't see follows openly licensed photos. Both are listed in places/pt/lisbon/SOURCES.md.
// The plan runs [u, v]: u into the hill and v toward the north, in meters from the middle of the wall. Heights are meters above the sea.
import { readFileSync, writeFileSync } from "node:fs";
import { arc, around, grow, landmark, mix, side } from "./london-kit.mjs";
import { bearer, mermaid, rider } from "./lisbon-fonte-statues.mjs";
import { png } from "./stanford-mosaic.mjs";

const { PI, abs, cos, floor, hypot, max, min, sin, sqrt } = Math, TURN = 4.32, ZERO = 69.1, FRONT = [38.7372966, -9.1303329];
// The model stands on the square in front of the wall, because its foot is where the map's ground is.
const BACK = 12;
/** A spot on the plan as a latitude and a longitude. */
export const spot = ([u, v], a = (TURN * PI) / 180) => [FRONT[0] + (u * sin(a) + v * cos(a)) / 111320, FRONT[1] + (u * cos(a) - v * sin(a)) / (111320 * cos((FRONT[0] * PI) / 180))].map((n) => Math.round(n * 1e7) / 1e7);

const M = { wall: "stone #bdb8aa", joint: "stone #877f70", trim: "stone #c8c3b6", dark: "stone #57503f", warm: "stone #b59c80", stain: "stone #8f7154", pale: "stone #cabda6", glow: "lamp #d8b47c", statue: "stone #d8d2c3", statue2: "stone #cdbda3", floor: "stone #a59c8e", floor2: "stone #8f867a", water: "paint #7d9a98", lamp: "lamp #e9c98a", bright: "lamp #b7c0ac", door: "metal #4a3a2c", wood: "paint #5b534a", white: "paint #e9e7e0", step: "stone #bcb3a3" };
const LOW = 68.3, PLAZA = 69.2, DECK = 83.75;
/** The bowls: the middle of their circles and their sizes, from the scan. */
export const BOWLS = [
  { v: 0, low: { u: 1.5, r: 8, z: 77.2 }, high: { u: 2.6, r: 7.3, z: 78.9 }, body: 6.87, women: [-70, -49, -26, 0, 26, 49, 70] },
  ...[-13.7, 13.7].map((v) => ({ v, low: { u: 0.2, r: 3.85, z: 77.2 }, high: { u: 0.6, r: 2.82, z: 78.9 }, body: 2.76, women: [-60, 0, 60] })),
];
/** The edge of the basin under the bowls, from north to south. */
export const LIP = (() => { const a = (Math.asin(11.8 / 15.06) * 180) / PI; return [[-3.6, 18.9], [-9.5, 15.4], ...arc([1.86, 0], 15.06, 180 - a, 180 + a, 40), [-9.5, -15.4], [-3.6, -18.9]]; })();
/** The edge of the pool: half a circle that runs on to the wings. */
export const POOL = (r, back = -3) => [[back, r], ...arc([-10.4, 0], r, 90, 270, 72), [back, -r]];
export const MERMAIDS = [[-15.7, -11.9], [-19.5, -7.2], [-19.5, 7.2], [-15.7, 11.9]], RIDER = [-22, 0];
const TERRACE = [[0, 19], [0, -19], [-3.6, -19], [-3.6, -20.3], [-5.5, -20.3], [-5.5, -28.9], [-3.6, -28.9], [-3.6, -30.6], [17, -30.6], [17, -18.3], [28.5, -18.3], [28.5, 18.3], [17, 18.3], [17, 30.6], [-3.6, 30.6], [-3.6, 28.9], [-5.5, 28.9], [-5.5, 20.3], [-3.6, 20.3], [-3.6, 19]];
export const TOP = [18.5, 24.2, -10.4, 10.4];
/** The stairs beside the monument, as [u, height]: flights with level landings between them. */
export const STAIRS = [[-10.5, 69.25], [-6, 71.1], [-4, 71.9], [0.2, 71.9], [8, 75.3], [10, 75.3], [17.6, 78.9]];

/** The same numbers in every run. */
const dice = (seed) => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };

/** Smooth surfaces need the direction at every corner. The kit turns the corners when it is done, so these are turned ahead. */
function soft(d) {
  const normals = (d.k.s.normals ??= new Map()), a = (TURN * PI) / 180, c = cos(a), e = sin(a);
  return (m, points, dirs) => { if (!normals.has(m)) normals.set(m, []); const n = normals.get(m); for (let i = 1; i + 1 < points.length; i++) { d.k.s.tri(m, points[0], points[i], points[i + 1]); for (const [x, y, z] of [dirs[0], dirs[i], dirs[i + 1]]) n.push(x * c + z * e, y, z * c - x * e); } };
}
/** A round surface around an upright line, from `from` to `to` degrees away from the front. `line` lists [radius, height] with the outside on the right, and `paint(part of the way around, step)` picks a material. */
function sweep(add, [u, v], line, from, to, n, paint) {
  const way = line.slice(1).map(([r, z], i) => { const a = r - line[i][0], b = z - line[i][1], l = hypot(a, b); return [b / l, -a / l]; }), join = (i, j) => { const a = way[i], b = way[j]; if (!b || a[0] * b[0] + a[1] * b[1] < 0.75) return a; const s = [a[0] + b[0], a[1] + b[1]], l = hypot(...s); return [s[0] / l, s[1] / l]; };
  const at = ([r, z], g) => [u - r * cos(g), z, -(v - r * sin(g))], dir = ([r, z], g) => [-r * cos(g), z, r * sin(g)];
  for (let j = 0; j < n; j++) { const [g, h] = [j, j + 1].map((k) => (mix(from, to, k / n) * PI) / 180); for (let i = 0; i + 1 < line.length; i++) { const a = join(i, i - 1), b = join(i, i + 1), m = typeof paint === "string" ? paint : paint(j, i); if (m) add(m, [at(line[i], g), at(line[i], h), at(line[i + 1], h), at(line[i + 1], g)], [dir(a, g), dir(a, h), dir(b, h), dir(b, g)]); } }
}
/** Rings around a plan, each `out` meters wider than it, from the bottom up. */
const rise = (d, m, plan, steps) => d.k.s.skin(m, steps.map(([out, z]) => grow(plan, out).map(([u, v]) => [u, z, -v])), { cap: false });
/** Puts a statue on a spot. `way` is where it looks, in degrees from the front toward the south, and `mirror` swaps its left and its right. */
function stand(add, m, f, [u, v, z], way = 0, size = 1, mirror = false) {
  const a = (way * PI) / 180, c = cos(a), e = sin(a), w = mirror ? -1 : 1;
  // It looks along -u, and its left is toward -v.
  const go = ([x, y, h]) => { const q = y * w, s = x * c - q * e, t = x * e + q * c; return [-s, h, t]; };
  const points = f.points.map((p) => go(p).map((n, i) => n * size + [u, z, -v][i])), dirs = f.normals.map(go);
  for (const t of f.faces) { const q = mirror ? [t[0], t[2], t[1]] : t; add(m, q.map((i) => points[i]), q.map((i) => dirs[i])); }
}
const figures = {}, made = (name, draw) => (figures[name] ??= draw());

// ---------- The reliefs on the two wings ----------
/** Pale ceramic tiles, three across and eleven up, with people, boats and plants in low relief. The real ones show other scenes, so this is only their look. */
const relief = (seed) => {
  const W = 288, H = 999, roll = dice(seed), parts = [], put = (a, b, r, q = r, h = 1) => parts.push([...a, ...b, r, q, h]);
  const person = (x, y, s, w) => { put([x, y - 1.52 * s], [x, y - 1.6 * s], 0.12 * s, 0.12 * s, 1); put([x, y - 1.25 * s], [x + 0.03 * w, y - 0.8 * s], 0.2 * s, 0.17 * s); for (const g of [-1, 1]) { put([x + g * 0.09 * s, y - 0.78 * s], [x + g * 0.13 * s, y], 0.12 * s, 0.07 * s); const up = roll() < 0.5 ? -0.35 : 0.3; put([x + g * 0.2 * s, y - 1.28 * s], [x + g * 0.42 * s, y - (1.1 - up * 0.3) * s], 0.07 * s, 0.06 * s, 0.9); put([x + g * 0.42 * s, y - (1.1 - up * 0.3) * s], [x + g * 0.3 * s, y - (1.1 - up) * s], 0.06 * s, 0.05 * s, 0.9); } };
  // People in rows that overlap, a tall niche with one figure, and folds and leaves that fill what is left.
  for (let row = 0; row < 7; row++) { const y = 1.55 + row * 1.52, n = row < 4 ? 4 : 2; for (let i = 0; i < n; i++) { const x = n === 4 ? 0.3 + i * 0.87 + (roll() - 0.5) * 0.3 : i ? 2.78 : 0.42; person(x, y + (roll() - 0.5) * 0.25, 0.78 + roll() * 0.22, roll() - 0.5); } }
  for (let i = 0; i < 12; i++) { const [a, b] = [i, i + 1].map((j) => [1.6 - 0.62 * cos((PI * j) / 12), 7.0 - 0.62 * sin((PI * j) / 12)]); put(a, b, 0.07, 0.07, 1.2); } for (const x of [0.98, 2.22]) put([x, 7], [x, 11], 0.07, 0.07, 1.2); person(1.6, 9.9, 1.55, 0);
  for (let i = 0; i < 260; i++) { const x = roll() * 3.2, y = roll() * 11.1, a = roll() * 2 * PI, l = 0.12 + roll() * 0.3; if (abs(x - 1.6) < 0.6 && y > 6.4) continue; put([x, y], [x + l * cos(a), y + l * sin(a)], 0.025 + roll() * 0.05, 0.015, 0.35 + roll() * 0.4); }
  const high = (x, y) => { let h = 0; for (const [a, b, c, e, r, q, k] of parts) { const u = c - a, w = e - b, t = max(0, min(1, ((x - a) * u + (y - b) * w) / (u * u + w * w || 1))), l = hypot(x - a - u * t, y - b - w * t), s = r + (q - r) * t; if (l < s) h = max(h, k * sqrt(1 - (l / s) ** 2) * min(1, s * 7)); } return h; };
  const tiles = Array.from({ length: 33 }, () => 0.94 + roll() * 0.1), old = new Map(), h = (i, j) => { const k = j * (W + 2) + i; if (!old.has(k)) old.set(k, high((i / W) * 3.2, (j / H) * 11.1)); return old.get(k); };
  return png(W, H, (i, j) => { const light = (h(i + 1, j + 1) - h(i, j)) * 3.4, c = (i / W) * 3, r = (j / H) * 11, joint = min(c % 1, 1 - (c % 1)) * 96 < 1.2 || min(r % 1, 1 - (r % 1)) * 91 < 1.2, v = max(0.35, min(1.12, 0.84 + light * 0.4 + h(i, j) * 0.07)) * tiles[floor(r) * 3 + floor(c)] * (joint ? 0.72 : 1); return [205, 201, 190].map((q) => min(255, Math.round(q * v))); });
};

export function fountain(d) {
  const { k } = d, add = soft(d), front = side([0, 19], [0, -19]), on = (v) => 19 - v;
  // ---------- The wall, with its recesses for the spouts ----------
  const spouts = [[13.65, 4.15, 3], [5, 2.85, 2], [0, 4.3, 3], [-5, 2.85, 2], [-13.65, 4.15, 3]].map(([v, w, n]) => ({ u0: on(v) - w / 2, u1: on(v) + w / 2, y0: 78.9, y1: 82.25, deep: 1.5, side: M.trim, n, fill: (h, e) => {
    k.pane(M.dark, front, h.u0, h.u1, h.y0, h.y1, e);
    const w1 = (h.u1 - h.u0) / n, cut = (m, a, b, c, q) => k.s.quad(m, a, b, c, q);
    for (let i = 0; i < n; i++) { const a = h.u0 + i * w1 + 0.16, b = a + w1 - 0.32; cut(M.warm, front.at(a, 78.95, 0.35), front.at(b, 78.95, 0.35), front.at(b, 81.0, e), front.at(a, 81.0, e)); }
    // Tapered fins stand between the chutes, and half ones beside them.
    for (let i = 0; i <= n; i++) { const c = h.u0 + i * w1, a = max(h.u0, c - 0.17), b = min(h.u1, c + 0.17), p = (u, y, o) => front.at(u, y, o), line = [[0.42, 78.9], [0.3, 79.5], [-0.15, 80.6], [-0.35, 82.25]];
      for (let j = 0; j + 1 < line.length; j++) { const [o, y] = line[j], [q, z] = line[j + 1]; cut(M.trim, p(a, y, o), p(b, y, o), p(b, z, q), p(a, z, q)); cut(M.trim, p(b, y, o), p(b, y, e), p(b, z, e), p(b, z, q)); cut(M.trim, p(a, y, e), p(a, y, o), p(a, z, q), p(a, z, e)); } }
  } }));
  k.wall(M.joint, front, 0, 38, LOW, 83.3, 0, spouts);
  d.courses(M.wall, front, 0, 38, 71.2, 83.3, { pitch: 0.58, out: 0.05, joint: 0.02, holes: spouts });
  for (const f of around(TERRACE)) {
    if (f.long > 37.9 && f.out[0] < -0.9) continue;
    const back = f.out[0] > 0.9 && f.long > 30, inner = f.out[0] < 0.1 && f.long > 3.5 && f.long < 3.7;
    // Beside the cascades an arched niche is half hidden behind the small bowls.
    const niche = inner ? [{ u0: f.long / 2 - 1.3, u1: f.long / 2 + 1.3, y0: 71, y1: 74.9, arch: true, deep: 1.1, side: M.warm, fill: (h, e) => k.pane(M.dark, f, h.u0, h.u1, h.y0, h.y1, e) }] : [];
    k.wall(M.joint, f, 0, f.long, LOW, back ? DECK : 83.3, 0, niche);
    if (!back) d.courses(M.wall, f, 0, f.long, 69.9, 83.3, { pitch: 0.58, out: 0.05, joint: 0.02, holes: niche });
  }
  // A foot, and a flat band under the edge of the terrace.
  for (const f of around(TERRACE)) { if (f.out[0] > 0.9 && f.long > 30) continue; if (!(f.long > 37.9)) k.block(M.trim, f, -0.12, f.long + 0.12, LOW, 69.9, 0, 0.12); d.run(M.trim, f, -0.3, f.long + 0.3, [[0, 83.1], [0.06, 83.25], [0.3, 83.4], [0.34, 83.45], [0.34, 83.75], [-0.4, 83.77]]); }

  // ---------- The bowls and the women who carry them ----------
  const roll = dice(11);
  for (const b of BOWLS) {
    const big = b.v === 0, n = big ? 120 : 64, lip = b.low.r, k0 = b.body, at = [b.low.u, b.v], z0 = 70.6, q = lip - k0;
    // Water has left dark streaks that run down from the edge, each as long as it likes.
    const streaks = []; for (let i = 0; i < n; ) { const w = 1 + floor(roll() * 3), long = roll() ** 1.4, m = roll() < 0.5 ? M.stain : roll() < 0.3 ? M.pale : M.warm; for (let j = 0; j < w; j++) streaks[i++] = [m, long * 9]; }
    const flare = [[k0, z0], [k0, 71.5], [k0, 72.4], [k0 + q * 0.02, 73.3], [k0 + q * 0.07, 74.1], [k0 + q * 0.17, 74.9], [k0 + q * 0.34, 75.6], [k0 + q * 0.58, 76.2], [k0 + q * 0.84, 76.65]];
    sweep(add, at, flare, -105, 105, n, (j, i) => (8 - i < streaks[j][1] ? streaks[j][0] : M.warm));
    const edge = [[k0 + q * 0.84, 76.65], [lip - 0.1, 76.68], [lip, 76.78], [lip, 77.1], [lip - 0.1, 77.2], [lip - 0.5, 77.2], [lip - 0.55, 77.02]];
    sweep(add, at, edge, -105, 105, n, M.pale); sweep(add, at, [[lip - 0.5, 77.06], [0.5, 77.06]], -105, 105, 40, M.water);
    const r = b.high.r, h = [b.high.u, b.v], in0 = r - (big ? 0.75 : 0.5);
    sweep(add, h, [[in0 - 0.05, 76.9], [in0, 77.5], [in0 + 0.1, 77.9], [in0 + 0.3, 78.2], [r - 0.18, 78.42]], -105, 105, n, M.glow);
    sweep(add, h, [[r - 0.18, 78.42], [r - 0.06, 78.44], [r, 78.52], [r, 78.82], [r - 0.08, 78.9], [r - 0.45, 78.9], [r - 0.5, 78.75]], -105, 105, n, M.pale); sweep(add, h, [[r - 0.45, 78.78], [0.4, 78.78]], -105, 105, 40, M.water);
    sweep(add, h, [[in0 + 0.26, 77.24], [in0 + 0.4, 77.3], [in0 + 0.1, 77.36]], -95, 95, 40, M.lamp);
    // Lamps hide under the edge and at the foot, behind the falling water.
    sweep(add, at, [[k0 + q * 0.5 + 0.1, 76.1], [k0 + q * 0.84 + 0.02, 76.6]], -95, 95, 40, M.lamp); sweep(add, at, [[k0 + 0.05, 70.9], [k0 + 0.12, 71.3], [k0 + 0.02, 71.34]], -95, 95, 40, M.lamp);
    b.women.forEach((g, i) => { const a = (g * PI) / 180, s = k0 + 0.24, [u, v] = [at[0] - s * cos(a), at[1] - s * sin(a)], f = side([u - sin(a), v + cos(a)], [u + sin(a), v - cos(a)]); k.block(M.pale, f, 0.66, 1.34, 70.6, 71.5, -0.4, 0.3); k.block(M.pale, f, 0.6, 1.4, 71.5, 71.62, -0.4, 0.36); stand(add, M.statue2, made(`bearer${i % 2}`, () => bearer(i % 2)), [u, v, 71.6], g, 1.03, i % 4 > 1); });
  }

  // ---------- The basin under them, and the pool ----------
  const basin = [...LIP, [1.5, -18.9], [1.5, 18.9]];
  rise(d, M.pale, basin, [[-0.55, LOW], [-0.55, 70.12], [-0.72, 70.15]]); rise(d, M.glow, basin, [[-0.72, 70.15], [-0.72, 70.3], [-0.66, 70.5], [-0.5, 70.7], [-0.25, 70.86], [-0.02, 70.94]]);
  rise(d, M.trim, basin, [[-0.02, 70.94], [0.06, 70.98], [0.08, 71.12], [0, 71.2], [-0.95, 71.2], [-0.95, 70.9]]);
  rise(d, M.trim, basin, [[0.7, LOW], [0.7, 69.95], [0.76, 70], [0.76, 70.12], [0.3, 70.12], [0.3, 69.8]]); rise(d, M.lamp, basin, [[0.28, 69.9], [0.05, 69.9], [0.05, 69.8]]);
  const pool = POOL(20.3);
  rise(d, M.trim, pool, [[0.28, LOW], [0.28, 69.42], [0.2, 69.5], [0, 69.54], [0, 69.84], [0.1, 69.9], [0.1, 70.06], [0.04, 70.1], [-1.5, 70.1], [-1.5, LOW]]);

  // ---------- The statues in the pool ----------
  const ring = ([u, v], a, b, n, turn, top, wide = 0.3) => { const plan = Array.from({ length: n }, (_, i) => { const w = ((i + 0.5) / n) * 2 * PI, x = a * cos(w), y = b * sin(w), t = (turn * PI) / 180; return [u + x * cos(t) - y * sin(t), v + x * sin(t) + y * cos(t)]; }); rise(d, M.trim, plan, [[0, LOW], [0, top - 0.1], [0.06, top - 0.06], [0.06, top], [-wide, top], [-wide, LOW]]); d.deck(M.bright, grow(plan, -wide + 0.02), [], top - 0.12); };
  ring(RIDER, 2.95, 2.05, 36, 0, 69.98); d.prism(M.trim, M.trim, arc(RIDER, 1.95, 0, 350, 35, 1.2), LOW, 69.85);
  stand(add, M.statue, made("rider", rider), [...RIDER, 69.72]);
  MERMAIDS.forEach((p, i) => { const way = (Math.atan2(-p[1], 4 - p[0]) * 180) / PI, north = p[1] > 0, t = (-way * PI) / 180; ring(p, 1.5, 1.5, 8, -way, 69.98); const q = [[-0.8, -0.8], [0.8, -0.8], [0.8, 0.8], [-0.8, 0.8]].map(([x, y]) => [p[0] + x * cos(t) - y * sin(t), p[1] + x * sin(t) + y * cos(t)]); d.prism(M.trim, M.trim, q, LOW, 70.0); stand(add, M.statue, made(`mermaid${(i % 3) % 2}`, () => mermaid((i % 3) % 2)), [...p, 69.94], way, 1, north); });

  // ---------- The wings: a door, a name plate and a relief ----------
  for (const [i, v] of [24.6, -24.6].entries()) {
    const f = side([-5.5, v + 3], [-5.5, v - 3]), id = k.addPicture(relief(5 + i), "stone", false);
    for (const u of [-1.1, 1.1]) k.block(M.trim, f, 3 + u - 0.1, 3 + u + 0.1, PLAZA, 71.3, 0, 0.1); k.block(M.trim, f, 1.8, 4.2, 71.25, 71.42, 0, 0.14);
    k.pane(M.door, f, 2, 4, PLAZA, 71.25, 0.07); for (const u of [2.5, 3, 3.5]) k.block(M.dark, f, u - 0.02, u + 0.02, PLAZA, 71.25, 0.07, 0.1);
    k.block(M.trim, f, 1.28, 4.72, 71.5, 83.3, 0, 0.06); k.picture(id, f, [3, 77.65], 0.09, [[-1.6, -5.55], [1.6, -5.55], [1.6, 5.55], [-1.6, 5.55]], [3.2, 11.1]);
  }

  // ---------- The terrace ----------
  const [a0, a1, c0, c1] = TOP, water = [[a0, c0], [a1, c0], [a1, c1], [a0, c1]];
  d.deck(M.floor, TERRACE, [water], DECK);
  const strip = (u0, u1, v0, v1) => d.roof(M.floor2, [u0, v0, DECK + 0.025], [u1, v0, DECK + 0.025], [u1, v1, DECK + 0.025], [u0, v1, DECK + 0.025]);
  for (let v = -27; v <= 27; v += 6) strip(abs(v) < 19 ? 0.5 : -3, abs(v) > 18.3 ? 16.5 : abs(v) < 11 ? 17.3 : 28.3, v - 0.15, v + 0.15); for (const u of [5.6, 11.4, 17.2]) strip(u - 0.15, u + 0.15, u > 17 ? -18 : -30, u > 17 ? 18 : 30);
  for (const f of around(grow(water, 0.45))) k.block(M.trim, f, 0, f.long, 83.2, DECK + 0.07, -0.45, 0);
  // Balusters along the front, and plain walls around the wings.
  const at = (f, a, b) => d.balustrade(f, a, b, DECK, 84.85, { d0: -0.38, d1: -0.02, every: 3.16, gap: 0.33, m: M.trim }), plain = (f) => { d.curb(M.trim, f, 0, f.long, DECK, 84.7, -0.42, -0.04); d.curb(M.trim, f, -0.02, f.long + 0.02, 84.7, 84.86, -0.5, 0.06); };
  const ends = (f, w) => { for (const a of [0, f.long - w]) { d.curb(M.trim, f, a, a + w, DECK, 84.7, -0.42, 0); d.curb(M.trim, f, a - 0.02, a + w + 0.02, 84.7, 84.86, -0.48, 0.06); } at(f, w, f.long - w); };
  for (const f of around(TERRACE)) { if (f.out[0] > 0.9 && f.long > 30) continue; const [u, v] = f.plan(f.long / 2); if (f.long > 37.9) at(f, 0, f.long); else if (abs(v) < 18.5 && u > 17) continue; else if (f.long > 8) ends(f, f.long > 15 ? 1.6 : 2.3); else plain(f); }

  // ---------- The stairs on both sides ----------
  for (const g of [1, -1]) {
    const box = (m, u0, u1, v0, v1, z0, z1) => d.box(m, u0, u1, ...(g > 0 ? [v0, v1] : [-v1, -v0]), z0, z1), wall = (m, u0, z0, u1, z1, v0, v1, foot) => { const [p, q] = g > 0 ? [v0, v1] : [-v1, -v0], f = side([u0, p], [u1, p]); k.slab(m, f, [[0, foot], [f.long, foot], [f.long, z1], [0, z0]], p - q, 0); };
    for (let i = 0; i + 1 < STAIRS.length; i++) { const [u0, z0] = STAIRS[i], [u1, z1] = STAIRS[i + 1], n = max(1, Math.round((z1 - z0) / 0.16)); for (let j = 0; j < n; j++) box(z1 === z0 ? M.floor : M.step, mix(u0, u1, j / n), mix(u0, u1, (j + 1) / n), 30.6, 35.4, LOW, mix(z0, z1, (j + 1) / n)); wall(M.wall, u0, z0 + 0.75, u1, z1 + 0.75, 35.4, 35.9, LOW); wall(M.trim, u0, z0 + 0.9, u1, z1 + 0.9, 35.34, 35.96, z0 + 0.72); }
    box(M.trim, -11.1, -10.5, 35.25, 36.05, LOW, 70.4);
    // The landing behind, and the broad flight from there up to the terrace.
    box(M.floor, 17.6, 26.4, 30.6, 35.9, LOW, 78.9); const n = 30; for (let j = 0; j < n; j++) box(M.step, 17, 26.4, 18.3 + (12.3 * (n - 1 - j)) / n, 18.3 + (12.3 * (n - j)) / n, 76, mix(78.9, DECK, (j + 1) / n));
    box(M.wall, 26.4, 26.9, 18.3, 38, 76, 84.1); box(M.trim, 26.34, 26.96, 18.3, 38.06, 84.1, 84.25);
  }
  k.move(BACK, 0, 0);
}

/** The pergola behind the pool on the terrace, and the lookout over the whole Alameda. People walk under it. */
export function pergola(d) {
  const { k } = d;
  for (const g of [1, -1]) {
    for (const u of [29, 32.2]) { for (let v = 2.5; v <= 20; v += 3.45) d.box(M.trim, u - 0.17, u + 0.17, g * v - 0.17, g * v + 0.17, 82.8, 86.1); d.box(M.trim, u - 0.15, u + 0.15, ...[2.2 * g, 20 * g].sort((a, b) => a - b), 86.1, 86.38); }
    for (let v = 2.4; v < 20; v += 0.6) d.box(M.wood, 28.3, 32.9, g * v - 0.05, g * v + 0.05, 86.38, 86.62);
  }
  d.box(M.floor, 28.5, 35.4, -1.9, 1.9, 82.6, 83.85); d.box(M.trim, 35.4, 40, -2.9, 2.9, 82.6, 86.2); d.box(M.floor, 35.3, 40, -3, 3, 86.2, 86.32);
  d.balustrade(side([35.4, 2.9], [35.4, -2.9]), 0, 5.8, 86.32, 87.3, { every: 2, gap: 0.33, m: M.trim }); for (const g of [1, -1]) { const f = g > 0 ? side([38.6, 2.9], [35.4, 2.9]) : side([35.4, -2.9], [38.6, -2.9]); d.balustrade(f, 0, 3.2, 86.32, 87.3, { every: 1.6, gap: 0.33, m: M.trim }); }
  // The white bench with its two humps.
  const f = side([39.8, 2], [39.8, -2]), back = Array.from({ length: 25 }, (_, i) => { const t = i / 24; return [4 * (1 - t), 87.05 + 0.5 * abs(sin(t * 2 * PI)) ** 0.8]; });
  k.slab(M.white, f, [[0, 86.3], [4, 86.3], ...back], -0.3, 0); k.block(M.white, f, 0.2, 3.8, 86.3, 86.78, 0, 0.5);
  k.move(BACK, 0, 0);
}

const notes = "Drawn in code by site/scripts/art/lisbon-fonte.mjs. The plan and the heights are measured on the 2024 laser scan of Direção-Geral do Território. The faces of the walls, the spouts and the statues follow openly licensed photos. The scenes on the two tall reliefs are made up in their style, and the small details of the statues are simplified.";
/** From far away the joints and stains merge into whole walls, which then look brown. There they get the color of the stone. */
const far = (c) => ({ 0x8f7154: 0xbdb8aa, 0x877f70: 0xbdb8aa, 0xb59c80: 0xc4bba9 })[c] ?? c;
const source = "https://dados.gov.pt/pt/datasets/dados-lidar-de-portugal-continental/", shared = { far, at: spot([-BACK, 0]).map((n) => Math.round(n * 1e6) / 1e6), by: "ee02217", source, license: "CC-BY-4.0", credit: "Direção-Geral do Território, LiDAR 2024", notes };
/** Walls and railings on OpenStreetMap that the model draws itself, so `npm run fences` leaves them out. */
const FENCES = ["w245368095", "w245368096", "w625643323", "w1049156474", "w1050658260", "w1240194501", "w1240194502", "w1240194503", "w1240194504", "w1240194505"];
if (process.argv[1]?.endsWith("lisbon-fonte.mjs")) {
  await landmark(fountain, { zero: ZERO, turn: TURN, ...shared, id: "fonte-luminosa", building: "r14004613", name: "Fonte Luminosa", parts: [{ draw: pergola, ...shared, id: "fonte-luminosa-pergola", building: "r14004613", partly: true, name: "Fonte Luminosa", open: true }] });
  if (process.argv[2] && process.argv[2] !== "--save") { const file = `${process.argv[2]}/models/fonte-luminosa.json`, { corners, ...model } = JSON.parse(readFileSync(file, "utf8")); writeFileSync(file, JSON.stringify({ ...model, fences: FENCES, corners })); }
}
