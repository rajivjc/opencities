// Ninh Binh's landmarks: the temple of King Đinh at Hoa Lu with its gates, the lower hall of Bich Dong Pagoda, and rowing boats at the piers. Original shapes drawn in code from OpenStreetMap outlines and openly licensed photos, which places/vn/ninh-binh/SOURCES.md names.
// Run with: node site/scripts/art/ninh-binh.mjs OUT_FOLDER [name ...]
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { glb, mix, rect, round, shape } from "./tools.mjs";

const { PI, cos, sin, max, min } = Math;
const TILE = "roof #6d4439", RED_TILE = "roof #b4543f", WOOD = "paint #5e2420", DARK = "paint #2b2220", PLASTER = "paint #b9b3a3", STONE = "stone #aaa594", OLD = "stone #8c877b", CREAM = "paint #e6dcc0", CORAL = "paint #b5573f";

const post = (s, m, x, z, r, y0, y1, n = 10) => s.skin(m, [round(r, y0, n, x, z), round(r, y1, n, x, z)], { base: true });
/** A tiled roof with two slopes that dip a little, white ridges, and triangles of wall at both ends. The ridge runs east. */
function gable(s, tile, trim, { x = 0, z = 0, w, d, y0, y1 }) {
  const N = 4, half = (k) => { const t = k / N; return [(d / 2) * (1 - t), mix(y0, y1, t ** 1.15)]; }, X = [x - w / 2, x + w / 2];
  for (let k = 0; k < N; k++) {
    const [a, p] = half(k), [b, q] = half(k + 1);
    s.quad(tile, [X[0], p, z + a], [X[1], p, z + a], [X[1], q, z + b], [X[0], q, z + b]);
    s.quad(tile, [X[1], p, z - a], [X[0], p, z - a], [X[0], q, z - b], [X[1], q, z - b]);
    // Its underside, for somebody who stands below.
    s.quad(WOOD, [X[1], p - 0.14, z + a], [X[0], p - 0.14, z + a], [X[0], q - 0.14, z + b], [X[1], q - 0.14, z + b]);
    s.quad(WOOD, [X[0], p - 0.14, z - a], [X[1], p - 0.14, z - a], [X[1], q - 0.14, z - b], [X[0], q - 0.14, z - b]);
    for (const e of X) for (const g of [1, -1]) s.bar(trim, [e, p + 0.1, z + g * a], [e, q + 0.1, z + g * b], 0.26, 0.32);
  }
  for (const g of [1, -1]) s.box(WOOD, x, z + g * (d / 2 - 0.05), w, 0.1, y0 - 0.16, y0 + 0.02);
  s.box(trim, x, z, w + 0.3, 0.3, y1 - 0.12, y1 + 0.3);
  for (const g of [1, -1]) { s.box(trim, x + g * (w / 2 - 0.1), z, 0.6, 0.4, y1 + 0.2, y1 + 0.62); s.box(trim, x + g * (w / 2 + 0.05), z, 0.25, 0.3, y1 + 0.6, y1 + 0.95); }
}
/** A hipped roof over a rectangle, whose eaves rise toward the corners. `top` is its upper rectangle. */
function hipped(s, tile, trim, { x = 0, z = 0, w, d, y0, y1, top: [tw, td], lift = 0.5 }) {
  const N = 4, E = 6, ring = (t) => {
    const W = mix(w, tw, t), D = mix(d, td, t), y = mix(y0, y1, t ** 1.3), c = lift * (1 - t) ** 2, up = (k) => c * Math.abs((2 * k) / E - 1) ** 3, out = [];
    for (let k = 0; k < E; k++) out.push([x - W / 2 + (W * k) / E, y + up(k), z + D / 2]);
    for (let k = 0; k < E; k++) out.push([x + W / 2, y + up(k), z + D / 2 - (D * k) / E]);
    for (let k = 0; k < E; k++) out.push([x + W / 2 - (W * k) / E, y + up(k), z - D / 2]);
    for (let k = 0; k < E; k++) out.push([x - W / 2, y + up(k), z - D / 2 + (D * k) / E]);
    return out;
  }, rings = Array.from({ length: N + 1 }, (_, i) => ring(i / N));
  s.skin(tile, rings, { cap: true });
  const low = rings[0], sunk = low.map(([a, b, c]) => [a, b - 0.16, c]);
  s.skin(WOOD, [sunk, low], { cap: false });
  // The ceiling under the eaves.
  s.skin(CREAM, [sunk], { cap: false, base: true });
  for (const k of [0, E, 2 * E, 3 * E]) for (let i = 0; i < N; i++) s.bar(trim, rings[i][k].map((v, j) => v + (j === 1 ? 0.08 : 0)), rings[i + 1][k].map((v, j) => v + (j === 1 ? 0.08 : 0)), 0.2, 0.22);
  for (const k of [0, E, 2 * E, 3 * E]) { const [a, b, c] = low[k], g = [a - x, c - z].map(Math.sign); s.bar(trim, [a, b + 0.08, c], [a + g[0] * 0.5 * lift, b + 0.08 + 0.6 * lift, c + g[1] * 0.5 * lift], 0.15); }
}
const turned = (s, facing) => s.turn(180 - facing);

/** The temple of King Đinh: two tiled halls joined in the middle, as OpenStreetMap draws them. Its front is open between red columns. */
function temple() {
  const s = shape();
  // Front is south here, and turned to 111 degrees at the end.
  s.box(OLD, 0, 4.9, 14.4, 8.8, -0.5, 0.45); s.box(OLD, 0, -6.55, 14.4, 9.6, -0.5, 0.45); s.box(OLD, 0, -0.9, 9, 3.6, -0.5, 0.45);
  s.box(STONE, 0, 9.7, 5, 0.8, -0.5, 0.22);
  // The front hall: walls behind and at the sides, and a porch.
  for (const g of [1, -1]) s.box(PLASTER, g * 6.7, 4.1, 0.35, 6.4, 0.45, 3.5);
  s.box(WOOD, 0, 6.35, 13, 0.16, 0.45, 3.4); s.box(PLASTER, 0, 0.95, 13.4, 0.3, 0.45, 3.5);
  for (const x of [-5.2, -2.6, 0, 2.6, 5.2]) { s.box(DARK, x, 6.45, 1.9, 0.1, 0.6, 2.9); for (const g of [-0.5, 0, 0.5]) s.box(WOOD, x + g * 1.9, 6.52, 0.09, 0.08, 0.6, 2.9); }
  for (const x of [-6.5, -3.9, -1.3, 1.3, 3.9, 6.5]) { post(s, WOOD, x, 8.5, 0.19, 0.6, 3.35); post(s, STONE, x, 8.5, 0.28, 0.45, 0.62); }
  s.box(WOOD, 0, 8.5, 13.4, 0.18, 2.95, 3.25);
  for (const g of [1, -1]) s.skin(PLASTER, [[[g * 6.7 - 0.17, 3.4, 8.3], [g * 6.7 + 0.17, 3.4, 8.3], [g * 6.7 + 0.17, 3.4, 1.5], [g * 6.7 - 0.17, 3.4, 1.5]], [[g * 6.7 - 0.17, 6.1, 4.95], [g * 6.7 + 0.17, 6.1, 4.95], [g * 6.7 + 0.17, 6.1, 4.85], [g * 6.7 - 0.17, 6.1, 4.85]]], { cap: true });
  gable(s, TILE, OLD, { z: 4.9, w: 14.2, d: 9.4, y0: 3.3, y1: 6.3 });
  // The joining hall, and the back hall with the altars.
  s.box(PLASTER, 0, -0.7, 8.4, 3.6, 0.45, 3.6);
  for (const g of [1, -1]) s.quad(TILE, ...(g > 0 ? [[4.5, 3.5, 2], [4.5, 3.5, -3.4], [0, 5.3, -3.4], [0, 5.3, 2]] : [[-4.5, 3.5, -3.4], [-4.5, 3.5, 2], [0, 5.3, 2], [0, 5.3, -3.4]]));
  s.box(PLASTER, 0, -6.55, 13.4, 8.2, 0.45, 3.4);
  for (const g of [1, -1]) s.skin(PLASTER, [[[g * 6.6 - 0.15, 3.3, -3.2], [g * 6.6 + 0.15, 3.3, -3.2], [g * 6.6 + 0.15, 3.3, -9.9], [g * 6.6 - 0.15, 3.3, -9.9]], [[g * 6.6 - 0.15, 6.1, -6.5], [g * 6.6 + 0.15, 6.1, -6.5], [g * 6.6 + 0.15, 6.1, -6.6], [g * 6.6 - 0.15, 6.1, -6.6]]], { cap: true });
  gable(s, TILE, OLD, { z: -6.55, w: 14.2, d: 9.4, y0: 3.2, y1: 6.2 });
  return turned(s, 111);
}

/** Two old brick pillars with lanterns on top, and the low walls beside them. */
function pillars() {
  const s = shape(), SHAFT = "stone #a09a8c", PANEL = "paint #d9d4c6", BASE = "brick #7d5346";
  for (const g of [1, -1]) {
    const x = g * 1.9, sq = (w, y) => rect(x, 0, w, w, y);
    s.skin(OLD, [sq(1.25, -0.4), sq(1.25, 0.25), sq(1.1, 0.3)], {}); s.skin(BASE, [sq(1.02, 0.3), sq(1.08, 0.55), sq(0.82, 0.85)], {});
    s.box(SHAFT, x, 0, 0.72, 0.72, 0.85, 3.25);
    for (const [dx, dz, w, d] of [[0, 0.37, 0.42, 0.03], [0, -0.37, 0.42, 0.03], [0.37, 0, 0.03, 0.42], [-0.37, 0, 0.03, 0.42]]) s.box(PANEL, x + dx, dz, w, d, 1, 3.1);
    s.skin(OLD, [sq(0.78, 3.25), sq(1.0, 3.4), sq(1.0, 3.48)], { base: true }); s.box(SHAFT, x, 0, 0.84, 0.84, 3.48, 4.2);
    for (const [dx, dz, w, d] of [[0, 0.43, 0.46, 0.03], [0, -0.43, 0.46, 0.03], [0.43, 0, 0.03, 0.46], [-0.43, 0, 0.03, 0.46]]) s.box(DARK, x + dx, dz, w, d, 3.6, 4.08);
    s.skin(OLD, [sq(0.9, 4.2), sq(1.16, 4.35), sq(1.1, 4.45), sq(0.62, 4.75)], { base: true });
    s.skin(OLD, [sq(0.5, 4.7), sq(0.5, 5.0), sq(0.74, 5.08), sq(0.4, 5.3)], {}); s.skin(OLD, [sq(0.3, 5.3), sq(0.3, 5.55), sq(0.5, 5.62), sq(0.22, 5.8)], {});
    s.skin(OLD, [round(0.12, 5.8, 8, x, 0), round(0.17, 6, 8, x, 0), round(0.03, 6.3, 8, x, 0)], {});
    // The low wall, with its openwork panels in green tile.
    s.box(OLD, g * 6.4, 0, 8, 0.3, -0.4, 1.35); s.box(TILE, g * 6.4, 0, 8.1, 0.55, 1.35, 1.5);
    for (const k of [-2.6, 0, 2.6]) for (const f of [1, -1]) s.box("paint #6f8276", g * 6.4 + k, f * 0.16, 1.7, 0.03, 0.35, 1.1);
  }
  return turned(s, 111);
}

/** The open hall with three bays that visitors cross on their way in. */
function inner() {
  const s = shape();
  s.box(STONE, 0, 0, 10, 5.6, -0.5, 0.12);
  for (const g of [1, -1]) { for (const z of [2.45, -2.45]) s.box(PLASTER, g * 4.65, z, 0.36, 0.36, 0.1, 3.05); s.box(WOOD, g * 3.95, 0, 0.14, 4, 0.1, 3.3); }
  for (const x of [-4.1, -1.45, 1.45, 4.1]) for (const z of [1.9, -1.9]) { post(s, WOOD, x, z, 0.2, 0.24, 3.2); post(s, STONE, x, z, 0.3, 0.1, 0.26); }
  for (const z of [1.9, -1.9]) s.box(WOOD, 0, z, 8.6, 0.2, 2.75, 3.05);
  // The wall in the middle, with two windows. The way through is open.
  for (const g of [1, -1]) { s.box(WOOD, g * 1.72, 0, 0.5, 0.12, 0.1, 3.3); s.box(WOOD, g * 3.45, 0, 0.9, 0.12, 0.1, 3.3); s.box(WOOD, g * 2.48, 0, 1.1, 0.12, 0.1, 1.05); s.box(WOOD, g * 2.48, 0, 1.1, 0.12, 2.5, 3.3); }
  s.box(WOOD, 0, 0, 3, 0.12, 2.6, 3.3);
  gable(s, TILE, PLASTER, { w: 10, d: 6.2, y0: 3.05, y1: 5.1 });
  return turned(s, 111);
}

/** The small outer gate: an arch under two small tiled roofs. */
function gate() {
  const s = shape(), W = "stone #b5b0a2", w = 1, h = 2.7, D = 1.5, spring = h - w;
  for (const g of [1, -1]) { s.box(W, g * 1.52, 0, 1.04, D, -0.4, spring); s.box(OLD, g * 1.62, 0, 1.15, D + 0.35, -0.4, 0.4); for (const f of [1, -1]) s.box(W, g * 1.72, f * (D / 2 + 0.06), 0.4, 0.14, 0.4, 3.1); }
  // The arch, in slices between two faces.
  const N = 12, at = (i) => { const a = PI * (1 - i / N); return [w * cos(a), spring + w * sin(a)]; }, T = 3.2;
  for (let i = 0; i < N; i++) { const [a, p] = at(i), [b, q] = at(i + 1); s.quad(W, [a, p, D / 2], [b, q, D / 2], [b, T, D / 2], [a, T, D / 2]); s.quad(W, [b, q, -D / 2], [a, p, -D / 2], [a, T, -D / 2], [b, T, -D / 2]); s.quad(OLD, [a, p, -D / 2], [b, q, -D / 2], [b, q, D / 2], [a, p, D / 2]); }
  for (const g of [1, -1]) { s.box(W, g * 1.52, 0, 1.04, D, spring, T); }
  s.box(OLD, 0, 0, 4.3, D + 0.3, T, 3.45); s.box(W, 0, 0, 3.9, D, 3.45, 3.95); for (const f of [1, -1]) for (const x of [-1.05, -0.35, 0.35, 1.05]) s.box(DARK, x, f * (D / 2 + 0.01), 0.36, 0.03, 3.52, 3.88);
  s.box(W, 0, 0, 2.9, D * 0.72, 3.95, 4.5);
  hipped(s, TILE, OLD, { w: 4, d: D + 0.9, y0: 4.4, y1: 4.85, top: [2.5, D * 0.6], lift: 0.3 });
  s.box(W, 0, 0, 2.3, D * 0.55, 4.8, 5.4); for (const f of [1, -1]) for (let k = -4; k <= 4; k++) s.box(DARK, k * 0.24, f * (D * 0.275 + 0.01), 0.08, 0.03, 4.95, 5.35);
  hipped(s, TILE, OLD, { w: 2.9, d: D + 0.35, y0: 5.35, y1: 5.85, top: [1.5, 0.2], lift: 0.28 }); s.box(OLD, 0, 0, 1.7, 0.24, 5.8, 6);
  // The old wall on both sides.
  for (const g of [1, -1]) { s.box(OLD, g * 4.6, 0, 4.2, 0.32, -0.4, 1.5); s.box(OLD, g * 4.6, 0, 4.3, 0.46, 1.5, 1.62); for (const x of [2.7, 6.6]) s.box(OLD, g * x, 0, 0.42, 0.46, -0.4, 1.85); for (const f of [1, -1]) s.box(DARK, g * 3.9, f * 0.165, 0.9, 0.02, 0.45, 1.25); }
  return turned(s, 18);
}

/** The lower hall of Bich Dong Pagoda: cream walls behind red columns, under two hipped roofs of red tile. */
function bichDong() {
  const s = shape(), W = 15, D = 10;
  s.box(OLD, 0, 0, W, D, -0.6, 0.5); s.box("paint #b0694f", 0, 0, W - 0.3, D - 0.3, 0.5, 0.56); s.box(STONE, 0, D / 2 + 0.3, 4, 0.7, -0.6, 0.25);
  const IW = W - 3.6, ID = D - 3.6;
  s.box(CREAM, 0, 0, IW, ID, 0.5, 4.3);
  // Dark doors with round tops, and plain ones at the sides.
  const door = (x, f) => { const r = 0.75, z = f * (ID / 2 + 0.02), ring = [[-r, 0.55], [r, 0.55], ...Array.from({ length: 9 }, (_, i) => [r * cos((i / 8) * PI), 2.45 + r * sin((i / 8) * PI)])]; for (let i = 1; i + 1 < ring.length; i++) { const t = [ring[0], ring[i], ring[i + 1]].map(([a, b]) => [x + f * a, b, z]); s.tri(DARK, ...t); } for (const g of [-0.5, 0, 0.5]) s.box(WOOD, x + g, z + f * 0.03, 0.06, 0.04, 0.55, 2.7); };
  for (const x of [-4.2, -1.4, 1.4, 4.2]) door(x, 1);
  for (const x of [-2.8, 2.8]) door(x, -1);
  for (const g of [1, -1]) s.box(DARK, g * (IW / 2 + 0.01), 0, 0.04, 1.3, 0.55, 2.9);
  const xs = [-6.9, -4.14, -1.38, 1.38, 4.14, 6.9], zs = [-4.4, -1.47, 1.47, 4.4];
  for (const x of xs) for (const z of zs) if (Math.abs(x) > 6 || Math.abs(z) > 4) { post(s, CORAL, x, z, 0.19, 0.75, 3.8); post(s, STONE, x, z, 0.28, 0.55, 0.78); }
  for (const z of [4.4, -4.4]) s.box(CORAL, 0, z, W - 1, 0.18, 3.35, 3.65); for (const x of [6.9, -6.9]) s.box(CORAL, x, 0, 0.18, D - 1, 3.35, 3.65);
  // A low rail between the columns, open in the middle.
  for (const z of [4.4, -4.4]) for (const x of [-5.5, 5.5]) { s.box(OLD, x, z, 2.4, 0.12, 1.2, 1.32); for (let k = -4; k <= 4; k++) s.box(OLD, x + k * 0.27, z, 0.08, 0.08, 0.56, 1.2); }
  hipped(s, RED_TILE, CREAM, { w: W + 2, d: D + 2, y0: 3.75, y1: 5.5, top: [W - 4.4, D - 4.4], lift: 0.7 });
  s.box(CREAM, 0, 0, W - 4.8, D - 4.8, 5.3, 6.5); for (const f of [1, -1]) for (let k = -2; k <= 2; k++) s.box("paint #8b4a35", k * 1.95, f * ((D - 4.8) / 2 + 0.01), 1.5, 0.04, 5.75, 6.3);
  for (const f of [1, -1]) for (let k = -2.5; k <= 2.5; k++) s.box(CORAL, k * 1.95, f * ((D - 4.8) / 2 + 0.05), 0.2, 0.1, 5.4, 6.5);
  hipped(s, RED_TILE, CREAM, { w: W - 2.9, d: D - 2.9, y0: 6.35, y1: 8.5, top: [W - 7, 0.3], lift: 0.6 });
  s.box(CREAM, 0, 0, W - 6.6, 0.3, 8.35, 8.75); for (const g of [1, -1]) { s.box(CREAM, g * (W / 2 - 3.5), 0, 0.5, 0.34, 8.7, 9.15); }
  s.skin("paint #d8a24a", [round(0.34, 8.7, 10), round(0.42, 9.0, 10), round(0.06, 9.45, 10)], { base: true });
  return turned(s, 354);
}

/** Empty rowing boats side by side at a pier, with their oars laid in. Each is 5 m long. */
function boats(n, seed) {
  const s = shape(), roll = (k) => { const v = sin(k * 12.9898 + seed * 78.233) * 43758.5453; return v - Math.floor(v); };
  const WOODS = ["paint #6b5a45", "paint #5d5547", "paint #77654b", "paint #4f5a50"];
  for (let b = 0; b < n; b++) {
    const x0 = (b - (n - 1) / 2) * 1.75 + (roll(b) - 0.5) * 0.25, z0 = (roll(b + 31) - 0.5) * 0.9, lean = (roll(b + 57) - 0.5) * 0.12, hull = WOODS[Math.floor(roll(b + 11) * WOODS.length)], spot = (x, y, z) => [x0 + x + z * lean, y, z0 + z];
    const K = 10, sec = Array.from({ length: K + 1 }, (_, i) => { const t = (i / K) * 2 - 1, wide = 0.56 * (1 - Math.abs(t) ** 3.2) + 0.1, lift = 0.34 * Math.abs(t) ** 3; return { z: t * 2.5, wide, rim: 0.34 + lift, keel: -0.14 + lift * 0.9 }; });
    for (let i = 0; i < K; i++) {
      const p = sec[i], q = sec[i + 1];
      for (const g of [1, -1]) {
        const out = [spot(g * p.wide * 0.72, p.keel, p.z), spot(g * p.wide, p.rim, p.z), spot(g * q.wide, q.rim, q.z), spot(g * q.wide * 0.72, q.keel, q.z)];
        s.quad(hull, ...(g > 0 ? [...out].reverse() : out));
        const inn = [spot(g * p.wide * 0.66, p.keel + 0.08, p.z), spot(g * p.wide * 0.93, p.rim, p.z), spot(g * q.wide * 0.93, q.rim, q.z), spot(g * q.wide * 0.66, q.keel + 0.08, q.z)];
        s.quad("paint #8a7a60", ...(g > 0 ? inn : [...inn].reverse()));
        const rim = [out[1], spot(g * p.wide * 0.93, p.rim, p.z), spot(g * q.wide * 0.93, q.rim, q.z), out[2]];
        s.quad(hull, ...(g > 0 ? rim : [...rim].reverse()));
      }
      s.quad("paint #7a6b54", spot(-p.wide * 0.66, p.keel + 0.08, p.z), spot(-q.wide * 0.66, q.keel + 0.08, q.z), spot(q.wide * 0.66, q.keel + 0.08, q.z), spot(p.wide * 0.66, p.keel + 0.08, p.z));
    }
    for (const k of [0, K]) { const p = sec[k], g = k ? 1 : -1, r = [spot(-p.wide * 0.72, p.keel, p.z), spot(p.wide * 0.72, p.keel, p.z), spot(p.wide, p.rim, p.z), spot(-p.wide, p.rim, p.z)]; s.quad(hull, ...(g > 0 ? r : [...r].reverse())); }
    for (const z of [-1.2, -0.1, 1.1]) s.box("paint #94866a", x0 + z * lean, z0 + z, 1.02, 0.26, 0.2, 0.25);
    for (const g of [1, -1]) s.bar("paint #a8946c", spot(g * 0.3, 0.33, -1.5), spot(g * 0.2, 0.31, 1.3), 0.05);
  }
  return s;
}

const ALL = { "hoa-lu-temple": temple, "hoa-lu-pillars": pillars, "hoa-lu-inner-gate": inner, "hoa-lu-gate": gate, "bich-dong": bichDong, "tam-coc-boats": () => boats(9, 1).turn(90), "trang-an-boats": () => boats(11, 2).turn(-45) };
const [folder = "out", ...only] = process.argv.slice(2);
mkdirSync(folder, { recursive: true });
for (const [name, draw] of Object.entries(ALL)) {
  if (only.length && !only.includes(name)) continue;
  const s = draw(); let n = 0, top = -Infinity;
  for (const p of s.sets.values()) { n += p.length / 9; for (let i = 1; i < p.length; i += 3) top = max(top, p[i]); }
  writeFileSync(join(folder, `${name}.glb`), glb(s));
  console.log(`${name}: ${Math.round(n)} triangles, ${top.toFixed(2)} m high`);
}
