// Six of Edinburgh's landmarks, drawn in code: the crown of St Giles' Cathedral, the Nelson Monument and the National Monument on Calton Hill, the two galleries on the Mound, and the Royal Yacht Britannia.
// Plans, directions and heights come from Scotland's laser scan of 2020 and 2021. Ornament, windows, rigging and colors are estimated.
// Run with: node site/scripts/art/edinburgh-monuments.mjs places/gb/edinburgh [id ...]
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { addLandmark } from "../../../packages/opencities/src/builder/landmark.mjs";
import { SRSP } from "../../../packages/opencities/src/builder/scotland.mjs";
import { glb, mix, round, shape } from "./tools.mjs";

const { PI, cos, sin, max, min } = Math;
const post = (g, mat, x, z, n, ...rings) => g.skin(mat, rings.map(([r, h]) => round(r, h, n, x, z)));
const STONE = "ashlar #a3947a", DARK = "ashlar #877a65", TRIM = "stone #94876f", DEEP = "stone #2b2621";

/** A pinnacle with crockets up its edges. */
function pinnacle(g, x, z, r, h0, h1, h2) {
  post(g, STONE, x, z, 4, [r * 1.2, h0], [r * 1.2, h1]); post(g, TRIM, x, z, 4, [r * 1.5, h1 - 0.1], [r * 1.5, h1 + 0.1]);
  post(g, DARK, x, z, 8, [r, h1], [r * 0.12, h2]);
  for (let i = 1; i < 5; i++) for (let k = 0; k < 4; k++) { const t = i / 5, q = mix(r, r * 0.12, t) + r * 0.1, a = (k * PI) / 2; g.box(TRIM, x + cos(a) * q, z + sin(a) * q, r * 0.3, r * 0.3, mix(h1, h2, t) - r * 0.12, mix(h1, h2, t) + r * 0.16); }
}

/** The tower of St Giles', and the open crown of eight ribs that meet under a spire. */
function crown() {
  const g = shape(), H = 4.9, TOP = 30.4;
  g.box(STONE, 0, 0, 2 * H, 2 * H, 0, TOP);
  for (const s of [-1, 1]) for (const t of [-1, 1]) g.box(DARK, s * H, t * H, 1.1, 1.1, 0, TOP + 0.4);
  // Three tall windows on each side, with louvers in the shade.
  for (let k = 0; k < 4; k++) for (const a of [-2.7, 0, 2.7]) {
    const c = cos((k * PI) / 2), s = sin((k * PI) / 2), at = (u, o, h) => [c * o - s * u, h, s * o + c * u], q = (mat, u0, u1, o, h0, h1) => { const l = [at(u0, o, h0), at(u1, o, h0), at(u1, o, h1), at(u0, o, h1)]; g.quad(mat, ...l.reverse()); };
    q(DEEP, a - 0.62, a + 0.62, H + 0.03, 21.8, 27.6); g.tri(DEEP, at(a + 0.62, H + 0.03, 27.6), at(a - 0.62, H + 0.03, 27.6), at(a, H + 0.03, 28.7));
    for (const u of [a - 0.72, a, a + 0.72]) g.bar(TRIM, at(u, H + 0.08, 21.6), at(u, H + 0.08, u === a ? 28.5 : 27.7), 0.16);
    for (const u of [-1, 1]) g.bar(TRIM, at(a + u * 0.72, H + 0.08, 27.7), at(a, H + 0.08, 29), 0.18);
  }
  for (const h of [20.6, 29.6]) g.box(TRIM, 0, 0, 2 * H + 0.5, 2 * H + 0.5, h, h + 0.3);
  // The parapet, open between its posts.
  for (let k = 0; k < 4; k++) { const c = cos((k * PI) / 2), s = sin((k * PI) / 2); for (let i = 0; i <= 14; i++) { const u = mix(-H, H, i / 14); g.box(STONE, c * H - s * u, s * H + c * u, 0.2, 0.2, TOP, TOP + 1.3); } g.bar(TRIM, [c * H + s * H, TOP + 1.35, s * H - c * H], [c * H - s * H, TOP + 1.35, s * H + c * H], 0.32, 0.2); }
  // Ribs spring from the corners and from the middle of each side. A pinnacle rides on the back of each.
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4, far = i % 2 ? H * Math.SQRT2 - 0.4 : H - 0.2, line = Array.from({ length: 10 }, (_, k) => { const t = k / 9; return [mix(far, 0.75, t), 31.4 + 8.6 * sin((t * PI) / 2) ** 0.85]; }), at = (r, h) => [cos(a) * r, h, sin(a) * r];
    line.slice(1).forEach(([r, h], k) => { g.bar(STONE, at(...line[k]), at(r, h), 0.52, 0.8); if (k % 2) { const [x, , z] = at(r, h); g.box(TRIM, x, z, 0.3, 0.3, h + 0.3, h + 0.95); } });
    pinnacle(g, cos(a) * far, sin(a) * far, i % 2 ? 0.55 : 0.42, TOP, i % 2 ? 35 : 34.2, i % 2 ? 39.4 : 38.2);
    const [r, h] = line[4]; pinnacle(g, cos(a) * r, sin(a) * r, 0.3, h - 0.2, h + 1.2, h + 3.4);
  }
  post(g, STONE, 0, 0, 8, [1.25, 39], [1.35, 40.2], [1.1, 40.4], [1.1, 42.6]); post(g, TRIM, 0, 0, 8, [1.4, 42.5], [1.4, 42.8]);
  for (let i = 0; i < 8; i++) { const a = (i * PI) / 4; pinnacle(g, cos(a) * 1.25, sin(a) * 1.25, 0.16, 41, 43, 44.4); }
  pinnacle(g, 0, 0, 0.95, 42.6, 43, 48); post(g, "gold #c9a24a", 0, 0, 8, [0.05, 47.8], [0.22, 48.1], [0.05, 48.4]); g.bar("gold #c9a24a", [-0.6, 48.75, 0], [0.6, 48.75, 0], 0.12); g.bar("gold #c9a24a", [0, 48.2, 0], [0, 49, 0], 0.1);
  return g.turn(8);
}

/** The Nelson Monument: a battlemented house around the foot of a tower like an upturned telescope, with the time ball on its mast. */
function nelson() {
  const g = shape(), five = (r, h) => Array.from({ length: 5 }, (_, i) => { const a = (i / 5) * 2 * PI + 0.3; return [r * cos(a), h, -r * sin(a)]; });
  g.skin(STONE, [five(8.2, -3), five(8.2, 4.4)]); g.skin(TRIM, [five(8.4, 4.2), five(8.4, 4.5)]);
  for (let i = 0; i < 5; i++) { const [a, b] = [five(8.2, 0)[i], five(8.2, 0)[(i + 1) % 5]]; for (let k = 0; k < 9; k++) { const p = mix(a[0], b[0], (k + 0.5) / 9), q = mix(a[2], b[2], (k + 0.5) / 9); g.box(STONE, p, q, 0.62, 0.62, 4.4, 5.3); } for (const t of [0.25, 0.5, 0.75]) { const x = mix(a[0], b[0], t) * 1.012, z = mix(a[2], b[2], t) * 1.012; g.box(DEEP, x, z, 0.85, 0.85, 1.2, 3); } post(g, STONE, a[0], a[2], 10, [1.15, -3], [1.15, 5.4], [1.3, 5.5], [1.3, 6]); }
  post(g, STONE, 0, 0, 28, [3.25, 0], [3.1, 6], [2.95, 13]); post(g, TRIM, 0, 0, 28, [3.15, 12.8], [3.15, 13.2]);
  post(g, STONE, 0, 0, 28, [2.8, 13.2], [2.62, 24.2]); post(g, TRIM, 0, 0, 28, [2.62, 24.2], [3.35, 25.2], [3.35, 25.5]);
  for (let i = 0; i < 20; i++) { const a = (i / 20) * 2 * PI; g.box(STONE, cos(a) * 3.2, sin(a) * 3.2, 0.5, 0.5, 25.5, 26.6); }
  for (let f = 0; f < 5; f++) for (let k = 0; k < 4; k++) { const a = (k / 4) * 2 * PI + f * 0.4, r = f < 3 ? 2.98 : 2.62, h = 7.6 + f * 3.4; g.box(DEEP, cos(a) * r, sin(a) * r, 0.5, 0.5, h, h + 1.3); }
  post(g, STONE, 0, 0, 24, [2.25, 25.5], [2.15, 30.2]); post(g, TRIM, 0, 0, 24, [2.2, 30], [2.6, 30.5], [2.6, 30.8]); for (let i = 0; i < 14; i++) { const a = (i / 14) * 2 * PI; g.box(STONE, cos(a) * 2.45, sin(a) * 2.45, 0.42, 0.42, 30.8, 31.6); }
  post(g, "paint #e9e6df", 0, 0, 10, [0.13, 30.8], [0.1, 38]); g.bar("paint #e9e6df", [-1.1, 35.6, 0], [1.1, 35.6, 0], 0.12);
  post(g, "paint #2f3133", 0, 0, 16, [0.1, 32], [0.6, 32.25], [0.84, 32.84], [0.6, 33.45], [0.1, 33.7]);
  return g;
}

/** The National Monument: twelve fluted columns of a temple that was never finished, on its steps. */
function temple() {
  const g = shape(), W = "stone #a69a82", X = -7.4, STEP = 4.35;
  // Local: north is up the row of eight, and the two short returns run east.
  for (let i = 0; i < 3; i++) { const e = i * 0.55; g.box(DARK, 0.7, 0, 18.6 - 2 * e, 34.4 - 2 * e, -2.5 + i * 0.4, 1.2 + i * 0.75); }
  const spots = [...Array.from({ length: 8 }, (_, i) => [X, (i - 3.5) * STEP]), ...[-1, 1].flatMap((s) => [1, 2].map((k) => [X + k * STEP, s * 3.5 * STEP]))], F = 2.7, C = 13.1;
  for (const [x, z] of spots) {
    const ring = (r, h) => Array.from({ length: 40 }, (_, k) => { const a = (k / 40) * 2 * PI, q = k % 2 ? r * 0.94 : r; return [x + q * cos(a), h, z - q * sin(a)]; });
    g.skin(W, [ring(0.95, F), ring(0.92, F + 3.6), ring(0.84, F + 7), ring(0.73, C - 0.9)]);
    post(g, W, x, z, 24, [0.74, C - 0.9], [0.78, C - 0.75], [1.05, C - 0.45]); g.box(W, x, z, 2.15, 2.15, C - 0.45, C);
  }
  g.box(W, X, 0, 1.75, 7 * STEP + 1.75, C, C + 1.4); for (const s of [-1, 1]) g.box(W, X + STEP + 0.45, s * 3.5 * STEP, 2 * STEP + 0.85, 1.75, C, C + 1.4);
  g.box(TRIM, X, 0, 1.95, 7 * STEP + 1.95, C + 1.28, C + 1.5);
  return g;
}

/** A Greek column, fluted, with its capital. `ionic` gives it a base and a capital with scrolls, and without it the column is Doric. */
function column(g, mat, x, z, r, h0, h1, ionic) {
  const ring = (q, h) => Array.from({ length: 32 }, (_, k) => { const a = (k / 32) * 2 * PI, d = k % 2 ? q * 0.93 : q; return [x + d * cos(a), h, z - d * sin(a)]; }), foot = ionic ? h0 + r * 0.6 : h0, neck = h1 - r * (ionic ? 0.75 : 0.95);
  if (ionic) post(g, mat, x, z, 16, [r * 1.35, h0], [r * 1.35, h0 + r * 0.25], [r * 1.1, foot]);
  g.skin(mat, [ring(r, foot), ring(r * 0.97, mix(foot, neck, 0.4)), ring(r * (ionic ? 0.85 : 0.78), neck)]);
  if (ionic) { g.box(mat, x, z, r * 2.5, r * 1.9, neck, h1 - r * 0.2); for (const s of [-1, 1]) g.box(mat, x + s * r * 1.12, z, r * 0.62, r * 2.05, neck - r * 0.32, h1 - r * 0.2); } else post(g, mat, x, z, 16, [r * 0.8, neck], [r * 1.22, h1 - r * 0.42]);
  g.box(mat, x, z, r * 2.6, r * 2.6, h1 - r * 0.42, h1);
}
/** A frame to draw a front in: `u` runs along it, `o` out of it. Side 0 looks along +x, and each next side is a quarter turn on. */
const facing = (k) => { const c = Math.round(cos((k * PI) / 2)), s = Math.round(sin((k * PI) / 2)); return (u, o) => [c * o - s * u, -(s * o + c * u)]; };
/** A block given in that frame. */
const slab = (g, mat, at, u0, u1, o0, o1, h0, h1) => { const [a, b] = [at(u0, o0), at(u1, o1)]; g.box(mat, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), h0, h1); };
/** A pediment over a front from -w to w, `deep` meters deep behind `o`. */
function pediment(g, mat, at, w, o, deep, h, up, roof) {
  const p = (u, d, y) => { const [x, z] = at(u, o - d); return [x, y, z]; };
  g.tri(mat, p(-w, 0.35, h), p(w, 0.35, h), p(0, 0.35, h + up)); g.tri(mat, p(w, deep, h), p(-w, deep, h), p(0, deep, h + up));
  for (const s of [-1, 1]) { const q = [p(s * (w + 0.3), -0.25, h), p(s * (w + 0.3), deep, h), p(0, deep, h + up + 0.1), p(0, -0.25, h + up + 0.1)]; g.quad(roof, ...(s > 0 ? q : q.reverse())); g.bar(mat, p(s * (w + 0.35), 0.05, h + 0.12), p(0, 0.05, h + up + 0.14), 0.6, 0.42); }
  slab(g, mat, at, -w - 0.35, w + 0.35, o - deep, o + 0.35, h - 0.22, h);
}

const LEAD = "lead #7d8487";
/** The Royal Scottish Academy: a Doric temple with eight columns to Princes Street, corner pavilions and a colonnade down each side. */
function academy() {
  const g = shape(), W = "stone #9d8f76", A = "ashlar #94866d", H0 = 1, H1 = 8, E = 10;
  g.box(A, 0, 0, 35.6, 54.4, -2, H0); g.box(A, 0, -30.6, 20.4, 9, -2, H0); g.box(A, 0, 28.6, 20, 5, -2, H0);
  for (let i = 0; i < 4; i++) g.box(A, 0, -31.2, 21.4 + i * 0.7, 9 + i * 0.7, -2, H0 - 0.2 - i * 0.22);
  g.box(A, 0, 0, 23.6, 53, H0, E); g.box(A, 0, 0, 29.2, 53.4, H1 - 0.05, H1 + 1.4); g.box(W, 0, 0, 29.8, 54, H1 + 1.4, H1 + 1.65); g.box(A, 0, 0, 24, 52, E, 11.4); g.box(W, 0, 0, 24.6, 52.6, 11.4, 11.7);
  // A long glass roof lights the rooms.
  g.skin("lead #858b8d", [[11.6, 25.6, 11.7], [7.5, 21.5, 13]].map(([w, d, h]) => [[-w, h, d], [w, h, d], [w, h, -d], [-w, h, -d]])); g.box("glass #6f8188", 0, 0, 7, 40, 12.8, 13.15);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 13; i++) column(g, W, s * 13.6, (i - 6) * 3.2, 0.62, H0, H1);
    for (const t of [-1, 1]) { g.box(A, s * 15.4, t * 24, 5.4, 5.6, H0, E); g.box(W, s * 15.4, t * 24, 6, 6.2, E, E + 0.3); g.box(A, s * 15.4, t * 24, 5, 5.2, E + 0.3, E + 1.2); for (const k of [-1, 1]) column(g, W, s * 17.9, t * 24 + k * 1.5, 0.6, H0, H1); g.box(W, s * 17.9, t * 24, 1.7, 5.2, H1, H1 + 1.6); g.skin(W, [[0.9, 2, E + 1.2], [0.7, 1.6, E + 1.8], [0.35, 0.7, E + 2.7]].map(([w, d, h]) => [[s * 15.4 - w, h, t * 24 + d], [s * 15.4 + w, h, t * 24 + d], [s * 15.4 + w, h, t * 24 - d], [s * 15.4 - w, h, t * 24 - d]])); }
  }
  const north = facing(1), south = facing(3);
  for (const [at, out, rows] of [[north, 34, [33.1, 29.6]], [south, 30.6, [29.8]]]) {
    for (const o of rows) for (let i = 0; i < 8; i++) column(g, W, ...at((i - 3.5) * 2.55, o), 0.72, H0, H1);
    slab(g, W, at, -9.9, 9.9, 26.4, out, H1, H1 + 1.9); for (let i = 0; i < 22; i++) slab(g, A, at, (i - 10.5) * 0.9 - 0.2, (i - 10.5) * 0.9 + 0.2, out - 0.1, out + 0.1, H1 + 1, H1 + 1.7);
    pediment(g, W, at, 9.8, out, out - 24, H1 + 2.1, 2.7, LEAD);
  }
  // Queen Victoria sits above the front.
  g.box(W, 0, -29.6, 2.6, 2.6, 11.6, 13.4); g.skin("stone #8b7e67", [[1.1, 1, 13.4], [1, 0.9, 14.6], [0.6, 0.5, 15.3], [0.5, 0.4, 16.2], [0.22, 0.22, 16.6], [0.25, 0.25, 17.1], [0.1, 0.1, 17.5]].map(([w, d, h]) => [[-w, h, -29.6 + d], [w, h, -29.6 + d], [w, h, -29.6 - d], [-w, h, -29.6 - d]]));
  return g.turn(17.6);
}
/** The National Gallery behind it: a long low house crossed by a higher one, with six Ionic columns to the east and the west and a pair of small porches at each end. */
function gallery() {
  const g = shape(), W = "stone #b3a486", A = "ashlar #aa9b7d", H0 = 1, L = 36;
  g.box(A, 0, 0, 27.6, 2 * L + 1.2, -2, H0); g.box(A, 0, 0, 26.6, 2 * L - 5, H0, 9.2); g.box(W, 0, 0, 27.2, 2 * L - 4.4, 9.2, 9.6); g.box(A, 0, 0, 26.4, 2 * L - 5.2, 9.6, 10.4);
  g.box(A, 0, 0, 30, 18.8, -2, 12.4); g.box(W, 0, 0, 30.8, 19.6, 12.4, 12.8); g.box(A, 0, 0, 30, 18.8, 12.8, 13.8);
  // Pilasters along the plain walls.
  for (const s of [-1, 1]) for (const t of [-1, 1]) for (let i = 0; i < 7; i++) g.box(W, s * 13.35, t * (11.5 + i * 3.5), 0.4, 0.8, H0, 9.2);
  for (const t of [-1, 1]) for (const z of [14.6, 21.4, 28.2]) { g.box(LEAD, 0, t * z, 20, 5.4, 10.4, 10.8); for (const s of [-1, 1]) g.box("glass #6f8188", s * 5.4, t * z, 7, 4, 10.8, 11.3); }
  for (const s of [-1, 1]) g.box("glass #6f8188", s * 7, 0, 8, 8, 13, 13.6);
  for (const k of [0, 2]) { const at = facing(k); slab(g, A, at, -6.9, 6.9, 14, 21, -2, H0); for (let i = 0; i < 4; i++) slab(g, A, at, -6.9, 6.9, 21, 21.4 + i * 0.4, -2, H0 - 0.2 - i * 0.22); for (let i = 0; i < 6; i++) column(g, W, ...at((i - 2.5) * 2.35, 19.9), 0.55, H0, 9, true); for (const u of [-1, 1]) column(g, W, ...at(u * 5.87, 17), 0.55, H0, 9, true); slab(g, W, at, -6.7, 6.7, 14.6, 20.6, 9, 10.7); pediment(g, W, at, 6.7, 20.6, 5.8, 10.9, 2.5, LEAD); }
  for (const k of [1, 3]) { const at = facing(k); for (const s of [-1, 1]) { for (const u of [-2.6, -0.9, 0.9, 2.6]) column(g, W, ...at(s * 9.4 + u, L - 0.6), 0.42, H0, 7.2, true); slab(g, W, at, s * 9.4 - 3.3, s * 9.4 + 3.3, L - 3, L, 7.2, 8.6); slab(g, W, at, s * 9.4 - 3.6, s * 9.4 + 3.6, L - 3, L + 0.3, 8.6, 8.9); slab(g, A, at, s * 9.4 - 3.2, s * 9.4 + 3.2, L - 3, L - 0.1, 8.9, 9.6); slab(g, DEEP, at, s * 9.4 - 0.8, s * 9.4 + 0.8, L - 2.6, L - 2.44, H0, 4.4); } }
  return g.turn(17.3);
}

/** Britannia at her berth in Leith. Her bow points southwest. Local: +x is toward the bow, and 0 up is the water. */
function britannia() {
  const g = shape(), BLUE = "paint #17233f", RED = "paint #8c2f2a", WHITE = "paint #ece9e2", BUFF = "paint #d9b878", GOLD = "gold #c9a24a", DECK = "concrete #b59a70", GLASS = "glass #2a3640", LONG = 125.6, HALF = LONG / 2, WIDE = 8.4;
  /** Half the width of the hull along the ship, at the deck or at the water. */
  const beam = (x, low = 0) => { const t = x / HALF; return WIDE * (t > 0 ? max(0, 1 - max(0, (t - 0.22) / 0.78) ** (2.1 - low * 0.55)) : max(0, 1 - max(0, (-t - 0.55) / 0.45) ** (2.6 - low * 0.7))) + (abs1(t) < 1 ? 0.06 : 0); };
  const abs1 = (v) => (v < 0 ? -v : v), sheer = (x) => { const t = x / HALF; return 5.6 + 2.5 * max(0, t) ** 2 + 0.7 * max(0, -t) ** 2; };
  const N = 64, stations = Array.from({ length: N + 1 }, (_, i) => -HALF + (LONG * i) / N), rake = (x, h) => x - (x > HALF * 0.86 ? (1 - h / sheer(x)) * 5.5 * ((x - HALF * 0.86) / (HALF * 0.14)) : 0) + (x < -HALF * 0.9 ? (1 - h / sheer(x)) * 5 * ((-x - HALF * 0.9) / (HALF * 0.1)) : 0);
  const bands = [[-2, 0.35, RED], [0.35, 0.5, WHITE], [0.5, -0.75, BLUE], [-0.75, -0.6, GOLD], [-0.6, 0, BLUE]], level = (x, v) => (v <= 0 && v > -1.5 ? sheer(x) + v : v);
  for (const s of [-1, 1]) for (const [lo, hi, mat] of bands) for (let i = 0; i < N; i++) {
    const p = (x, v) => { const h = v === -2 ? -2 : level(x, v), t = max(0, min(1, h / sheer(x))); return [rake(x, max(0, h)), h, s * mix(beam(x, 1), beam(x), t)]; }, q = [p(stations[i], lo), p(stations[i + 1], lo), p(stations[i + 1], hi), p(stations[i], hi)];
    g.quad(mat, ...(s < 0 ? q.reverse() : q));
  }
  for (let i = 0; i < N; i++) { const [a, b] = [stations[i], stations[i + 1]]; g.quad(DECK, [a, sheer(a) - 0.05, beam(a)], [b, sheer(b) - 0.05, beam(b)], [b, sheer(b) - 0.05, -beam(b)], [a, sheer(a) - 0.05, -beam(a)]); }
  /** A deckhouse with rounded ends, white, with a row of windows. */
  const house = (x0, x1, w, h0, h1, { mat = WHITE, panes = true, roof = DECK } = {}) => {
    const r = min(w, 3), plan = [], arc = (cx, cz, a0) => { for (let i = 0; i <= 5; i++) { const a = a0 + (i / 5) * (PI / 2); plan.push([cx + r * cos(a), cz - r * sin(a)]); } };
    arc(x1 - r, -(w - r), 0); arc(x0 + r, -(w - r), PI / 2); arc(x0 + r, w - r, PI); arc(x1 - r, w - r, 1.5 * PI);
    g.skin(mat, [h0, h1].map((h) => plan.map(([x, z]) => [x, h, z]))); g.skin(roof, [h1, h1 + 0.08].map((h) => plan.map(([x, z]) => [x * 1 + (x > (x0 + x1) / 2 ? 0.25 : -0.25), h, z + (z > 0 ? 0.25 : -0.25)])));
    if (panes) for (const s of [-1, 1]) for (let x = x0 + r + 0.6; x < x1 - r; x += 2.1) g.box(GLASS, x, s * w, 1.05, 0.12, mix(h0, h1, 0.45), mix(h0, h1, 0.82));
  };
  const rail = (x0, x1, w, h) => { for (const s of [-1, 1]) { g.bar(WHITE, [x0, h + 1, s * w], [x1, h + 1, s * w], 0.07); for (let x = x0; x <= x1; x += 2.4) g.bar(WHITE, [x, h, s * w], [x, h + 1, s * w], 0.06); } };
  // From aft: the royal apartments with the sun lounge on top, the funnel, and the bridge.
  house(-44, 31, 7.2, 5.6, 8.4); house(-39, -3, 6.4, 8.4, 11); house(-36, -4, 5.4, 11, 13.4); house(8, 29.5, 6.6, 8.4, 10.8); house(10.5, 27, 5.7, 10.8, 13.1); house(17, 25.5, 4.6, 13.1, 15.4);
  g.box(GLASS, 25.55, 0, 0.12, 5.8, 13.9, 15); rail(-44, 31, 7.3, 8.5); rail(-39, -3, 6.5, 11.1); rail(-36, -4, 5.5, 13.5); rail(8, 29, 6.6, 10.9);
  const oval = (cx, a, b, h, lean = 0) => Array.from({ length: 24 }, (_, k) => { const t = (k / 24) * 2 * PI; return [cx + lean + a * cos(t), h, -b * sin(t)]; });
  g.skin(BUFF, [oval(3, 3.4, 2.1, 8.4), oval(3, 3.2, 1.95, 17.4, -0.9)]); g.skin("paint #2b2b2d", [oval(3, 3.25, 2, 17.4, -0.9), oval(3, 3.1, 1.9, 18.2, -1)]);
  // Three masts, the middle one tallest, with yards, stays and the ladders beside them.
  const mast = (x, h0, h1) => { post(g, BUFF, x, 0, 10, [0.42, h0], [0.3, mix(h0, h1, 0.6)], [0.1, h1]); for (const [t, w] of [[0.55, 3.2], [0.72, 2.3]]) g.bar(BUFF, [x, mix(h0, h1, t), -w], [x, mix(h0, h1, t), w], 0.16); };
  mast(30, 8.4, 38); mast(-8, 11, 41.5); mast(-33, 13.4, 35.5);
  const wire = (a, b) => g.bar("metal #55585b", a, b, 0.05); wire([HALF - 3, 8.6, 0], [30, 37.4, 0]); wire([30, 37.4, 0], [-8, 41, 0]); wire([-8, 41, 0], [-33, 35, 0]); wire([-33, 35, 0], [-HALF + 2, 6.8, 0]);
  for (const x of [30, -8, -33]) for (const s of [-1, 1]) wire([x - 2.5, 8.6, s * 7], [x, x === -8 ? 33 : 28, 0]);
  // Boats in their davits, launches amidships, the capstans forward and the flagstaffs.
  for (const s of [-1, 1]) for (const x of [-30, -20, -10, 14, 23]) { g.skin(x > 0 ? BLUE : WHITE, [[0.35, 11.1], [1.05, 11.8], [1.1, 12.3]].map(([w, h]) => [[-3.6, 0.3], [-2.4, 1], [2, 1], [4, 0], [2, -1], [-2.4, -1], [-3.6, -0.3]].map(([u, v]) => [x + u, h, s * 7.4 - v * w]))); for (const u of [-2.4, 2.4]) g.bar(WHITE, [x + u, 8.5, s * 6.6], [x + u, 13.2, s * 7.4], 0.16); }
  for (const s of [-1, 1]) { g.box(WHITE, 46, s * 1.6, 1, 1, 6.8, 8.1); rail(33, 52, 5.4 * 0.7, 6.6); } g.bar(WHITE, [HALF - 1.5, 8, 0], [HALF - 1.5, 13, 0], 0.12); g.bar(WHITE, [-HALF + 1.5, 6.2, 0], [-HALF + 0.3, 11, 0], 0.12);
  for (const s of [-1, 1]) for (let x = -50; x < 50; x += 2.3) { const z = s * (mix(beam(x, 1), beam(x), 0.55) + 0.03); g.box(GLASS, x, z, 0.34, 0.1, 3, 3.34); }
  return g.turn(-135);
}

const ALL = [
  { id: "st-giles-crown", name: "St Giles' Cathedral", building: "w42407060", partly: true, at: [55.949515, -3.190911], draw: crown },
  { id: "nelson-monument", name: "Nelson Monument", building: "w465938528", at: [55.954358, -3.182602], draw: nelson },
  { id: "national-monument", name: "National Monument of Scotland", building: "w22412844", at: [55.954754, -3.181786], draw: temple },
  { id: "royal-scottish-academy", name: "Royal Scottish Academy", building: "w5182745", at: [55.951676, -3.196292], draw: academy },
  { id: "national-gallery", name: "National Gallery", building: "w5182746", at: [55.950878, -3.195614], draw: gallery },
  { id: "britannia", name: "Royal Yacht Britannia", building: "w99889822", at: [55.982152, -3.177299], draw: britannia },
];
const [folder, ...only] = process.argv.slice(2), dir = mkdtempSync(join(tmpdir(), "edinburgh-"));
// The map draws St Giles' tower as one plain block up to the top of the crown, so that block makes way.
const plan = join(folder, "scene.json"), scene = JSON.parse(readFileSync(plan, "utf8"));
writeFileSync(plan, JSON.stringify({ ...scene, parts: scene.parts.filter((p) => p[9] !== "w42407060" || p[0] < 90) }));
try {
  for (const { draw, ...o } of ALL.filter(({ id }) => !only.length || only.includes(id))) {
    const file = join(dir, `${o.id}.glb`);
    writeFileSync(file, glb(draw()));
    await addLandmark(folder, file, { ...o, by: "jasoncartwright", source: SRSP.url, license: "ODbL-1.0", credit: SRSP.name, notes: "Drawn in code by site/scripts/art/edinburgh-monuments.mjs. The plan, direction and heights come from Scotland's laser scan. Ornament, windows and colors are estimated." }, console.log);
  }
} finally { rmSync(dir, { recursive: true }); }
