// The sights of Kenting: Eluanbi Lighthouse with its court, Sail Rock, and the coral limestone on the rim of Longpan. Photos are listed in places/tw/kenting/SOURCES.md.
// Plans follow OpenStreetMap. Heights come from photos and the ground's own heights, and are estimates unless SOURCES.md says otherwise. No sign or plaque is copied.
// Run it again after the place is built again, because everything rests on the map's ground: node --experimental-strip-types site/scripts/art/kenting.mjs [lighthouse sail longpan]
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join as path } from "node:path";
import { ShapeUtils, Vector2 } from "three";
import { COURT } from "../../../packages/opencities/src/builder/cities/tw-kenting.mjs";
import { addLandmark } from "../../../packages/opencities/src/builder/landmark.mjs";
import { groundOf } from "../../../packages/opencities/src/engine/hills.ts";
import { egg, lighten, mesh, noise } from "./sculpt.mjs";
import { along, glb, rect, round, shape as made } from "./tools.mjs";

const { PI, sin, cos, abs, max, min, hypot, ceil } = Math, folder = "places/tw/kenting", KY = 111320;
const read = (f) => JSON.parse(readFileSync(path(folder, f), "utf8")), { center } = read("place.json"), scene = read("scene.json"), drawn = groundOf(scene.hills);
const kx = KY * cos((center[0] * PI) / 180), onMap = ([lat, lon]) => [(lon - center[1]) * kx, (lat - center[0]) * KY];
/** The map's ground in meters above the sea, by meters east and north of a spot. */
const landAt = (spot) => { const [a, b] = onMap(spot); return (x, y) => drawn(a + x, -(b + y)) + scene.hills.low; };
const SOURCE = "https://github.com/william-wei-zhu/opencities/blob/main/site/scripts/art/kenting.mjs";
const WHITE = "paint #efeeea", TRIM = "paint #e4e3de", GRAY = "stone #a7a196", PALE = "stone #c9bfa6", BRICK = "brick #7f4a39", DARK = "paint #34383b", SHUT = "paint #6b6660", DOOR = "paint #8f9696", LAWN = "plain #66803f", RAIL = "metal #3a3d40", PIPE = "metal #7d858c", GLASS = "glass #b9c9cc";
/** Off for the light shape: rails, plates and joints would only be simplified away. */
const detail = { on: true };
function shape() { const s = made(), bar = s.bar; s.bar = (m, a, b, w, h) => bar(m, b, a, -w, h ?? w); return s; }

/** A wall seen from outside: `a` is its left foot and `b` its right one, as [x, z]. Gives points by meters along it, outward and up. */
const wall = ([ax, az], [bx, bz]) => { const l = hypot(bx - ax, bz - az), d = [(bx - ax) / l, (bz - az) / l]; return Object.assign((u, v, y) => [ax + d[0] * u - d[1] * v, y, az + d[1] * u + d[0] * v], { long: l }); };
/** A flat plate with holes, as [along, height] corners. */
function plate(s, m, at, v, edge, holes = []) {
  const list = (p, ccw) => { const q = p.map(([x, y]) => new Vector2(x, y)); return ShapeUtils.isClockWise(q) === ccw ? q.reverse() : q; }, out = list(edge, true), cut = holes.map((h) => list(h, false)), all = [out, ...cut].flat();
  for (const t of ShapeUtils.triangulateShape(out, cut)) { const [a, b, c] = t.map((i) => all[i]), turn = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x), p = [a, b, c].map((q) => at(q.x, v, q.y)); if (turn > 0) s.tri(m, ...p); else s.tri(m, p[0], p[2], p[1]); }
}
const block = (u0, u1, y0, y1) => [[u0, y0], [u1, y0], [u1, y1], [u0, y1]];
const arch = (u, w, y0, y1, n = detail.on ? 12 : 4) => [[u - w, y0], [u + w, y0], ...Array.from({ length: n + 1 }, (_, i) => [u + w * cos((i / n) * PI), y1 - w + w * sin((i / n) * PI)])];
/** The inner sides of a hole, from `v` back to `v - deep`. */
function reveal(s, m, at, v, deep, hole) { hole.forEach((p, i) => { const q = hole[(i + 1) % hole.length]; s.quad(m, at(p[0], v, p[1]), at(p[0], v - deep, p[1]), at(q[0], v - deep, q[1]), at(q[0], v, q[1])); }); }
/** A window with its frame, and shutters that stand open beside it. */
function windowOn(s, at, u, y0, y1, w, shutters = 0) {
  plate(s, TRIM, at, 0.05, block(u - w - 0.1, u + w + 0.1, y0 - 0.12, y1 + 0.1)); plate(s, DARK, at, 0.07, block(u - w, u + w, y0, y1)); if (!detail.on) return;
  s.bar(TRIM, at(u, 0.08, y0), at(u, 0.08, y1), 0.07); s.bar(TRIM, at(u - w, 0.08, (y0 + y1) / 2), at(u + w, 0.08, (y0 + y1) / 2), 0.06); s.bar(TRIM, at(u - w - 0.3, 0.1, y0 - 0.15), at(u + w + 0.3, 0.1, y0 - 0.15), 0.2, 0.14);
  if (shutters) for (const k of [-1, 1]) { const c = u + k * (w + shutters / 2 + 0.05); plate(s, SHUT, at, 0.1, block(c - shutters / 2, c + shutters / 2, y0, y1)); for (let y = y0 + 0.15; y < y1; y += 0.22) s.bar(DARK, at(c - shutters / 2 + 0.06, 0.1, y), at(c + shutters / 2 - 0.06, 0.1, y), 0.03); }
}
function railing(s, at, u0, u1, v, y, tall, apart = 0.14) { if (!detail.on) return; for (const h of [0.08, tall]) s.bar(PIPE, at(u0, v, y + h), at(u1, v, y + h), 0.05); const n = ceil((u1 - u0) / apart); for (let i = 1; i < n; i++) { const u = u0 + ((u1 - u0) * i) / n; s.bar(PIPE, at(u, v, y + 0.08), at(u, v, y + tall), 0.025); } }

/** Everything in meters from the tower's middle: x east, z south, y above the sea. */
function lighthouse() {
  const s = shape(), land = landAt(COURT.at), up = (x, z) => COURT.up(x, -z), N = detail.on ? 40 : 16, P = up(0, 0) + 0.35;
  // ---- The tower. 21.4 m from its platform to the top of the lantern ----
  s.skin(GRAY, [round(5.2, P - 1, N), round(5.2, P, N)]); s.box(GRAY, 0, 5.5, 3.4, 1.6, P - 1, P - 0.17);
  const lathe = (m, list, o) => s.skin(m, list.map(([r, y]) => round(r, P + y, N)), { cap: false, ...o });
  lathe(WHITE, [[3.2, 0], [3.12, 0.3], [3.0, 1.6], [2.78, 4.6], [2.55, 8], [2.3, 11.6], [2.15, 13.8]]);
  lathe(TRIM, [[2.15, 13.75], [2.34, 13.85], [2.4, 14], [2.34, 14.16], [2.15, 14.25]]);
  lathe(WHITE, [[2.1, 14.2], [2.05, 15.95]]);
  // Its gallery: a floor on brackets behind a solid parapet, then the drum and the lantern.
  lathe(SHUT, [[2.05, 15.9], [3.5, 15.9]], { cap: false }); lathe(WHITE, [[3.5, 15.85], [3.72, 15.9], [3.72, 16.05], [3.6, 16.12], [3.6, 17.2], [3.72, 17.26], [3.72, 17.42], [3.42, 17.42]]); lathe(GRAY, [[3.42, 17.42], [3.42, 16.35], [1.9, 16.35]].map((p) => p), {});
  lathe(WHITE, [[1.95, 16.3], [1.95, 17.9], [2.3, 18.02], [2.36, 18.15]], { cap: true });
  if (detail.on) for (let i = 0; i < 16; i++) { const a = ((i + 0.5) / 16) * 2 * PI, at = (r, y) => [r * cos(a), P + y, r * sin(a)]; const c = [[2.1, 14.3], [2.35, 14.9], [2.85, 15.5], [3.55, 15.8]]; for (let k = 0; k < 3; k++) s.bar(WHITE, at(...c[k]), at(...c[k + 1]), 0.13, 0.2); s.bar(WHITE, at(2.05, 15.75), at(3.55, 15.82), 0.12, 0.16); s.bar(WHITE, at(3.6, 16.75), at(3.68, 16.75), 0.2); }
  lathe(WHITE, [[1.32, 18.1], [1.32, 18.75]]); lathe(GLASS, [[1.26, 18.7], [1.26, 20.3]]);
  lathe(TRIM, [[1.3, 20.25], [1.45, 20.32], [1.45, 20.45], [1.2, 20.75], [0.55, 21.1], [0.28, 21.2], [0.28, 21.4]], { cap: true });
  if (detail.on) {
    for (let i = 0; i < 16; i++) { const a = (i / 16) * 2 * PI, b = a + PI / 8, at = (t, y) => [1.29 * cos(t), P + y, 1.29 * sin(t)]; s.bar(TRIM, at(a, 18.75), at((a + b) / 2, 19.5), 0.05); s.bar(TRIM, at((a + b) / 2, 19.5), at(b, 20.3), 0.05); s.bar(TRIM, at(b, 18.75), at((a + b) / 2, 19.5), 0.05); s.bar(TRIM, at((a + b) / 2, 19.5), at(a, 20.3), 0.05); }
    const ring = (r, y, n, w) => { for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI, b = ((i + 1) / n) * 2 * PI; s.bar(RAIL, [r * cos(a), P + y, r * sin(a)], [r * cos(b), P + y, r * sin(b)], w); } };
    ring(2.25, 19.15, 24, 0.055); ring(2.25, 18.65, 24, 0.035); ring(1.5, 20.55, 20, 0.05); for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI; s.bar(RAIL, [2.25 * cos(a), P + 18.1, 2.25 * sin(a)], [2.25 * cos(a), P + 19.15, 2.25 * sin(a)], 0.05); }
    for (const y of [1.6, 4.6, 8, 11.6]) { const r = { 1.6: 3.0, 4.6: 2.78, 8: 2.55, 11.6: 2.3 }[y]; lathe(TRIM, [[r - 0.03, y - 0.05], [r + 0.035, y - 0.03], [r + 0.03, y + 0.03], [r - 0.04, y + 0.05]]); }
    // The vane, with its arrow and the four points of the compass as plain arms.
    s.bar(RAIL, [0, P + 21.3, 0], [0, P + 22.9, 0], 0.06); s.bar(RAIL, [-0.5, P + 22, 0], [0.5, P + 22, 0], 0.04); s.bar(RAIL, [0, P + 22, -0.5], [0, P + 22, 0.5], 0.04); s.bar(RAIL, [-0.6, P + 22.7, -0.25], [0.6, P + 22.7, 0.25], 0.05); s.bar(RAIL, [0.35, P + 22.7, 0.15], [0.6, P + 22.7, 0.25], 0.05, 0.28);
  }
  const radius = (y) => along([[0, 3.2], [1.6, 3.0], [4.6, 2.78], [8, 2.55], [11.6, 2.3], [13.8, 2.15]], y), side = (a, y) => { const r = radius(y) * cos(0.13); return (u, v, h) => { const q = r + v; return [q * cos(a) - u * sin(a), P + h, q * sin(a) + u * cos(a)]; }; };
  for (const [y, turn] of [[13, 0], [9.2, 0], [5.3, 0.4]]) for (let k = 0; k < 4; k++) { const at = side(PI / 2 + turn - (k * PI) / 2, y), face = (u, v, h) => at(-u, v, h); plate(s, TRIM, face, 0.07, block(-0.42, 0.42, y - 0.5, y + 0.5)); plate(s, DARK, face, 0.09, block(-0.3, 0.3, y - 0.38, y + 0.38)); if (detail.on) { s.bar(TRIM, face(0, 0.1, y - 0.38), face(0, 0.1, y + 0.38), 0.04); s.bar(TRIM, face(-0.3, 0.1, y), face(0.3, 0.1, y), 0.04); } }
  // The door faces the path, in a frame with a small gable.
  { const z = 3.45; s.skin(WHITE, [rect(0, z - 0.75, 2.5, 1.5, P), rect(0, z - 0.75, 2.5, 1.5, P + 2.75)]); s.skin(TRIM, [rect(0, z - 0.75, 3, 1.75, P + 2.7), rect(0, z - 0.75, 3, 1.75, P + 2.9)], { base: true });
    const a = [-1.5, P + 2.9, z + 0.12], b = [1.5, P + 2.9, z + 0.12], c = [0, P + 3.55, z + 0.12], k = ([x, y]) => [x, y, 1.9]; s.tri(WHITE, a, b, c); s.quad(TRIM, b, k(b), k(c), c); s.quad(TRIM, a, c, k(c), k(a));
    const at = wall([-1.25, z], [1.25, z]); plate(s, DOOR, at, 0.03, block(0.6, 1.9, P, P + 2.2)); if (detail.on) { s.bar(DARK, at(1.25, 0.04, P), at(1.25, 0.04, P + 2.2), 0.03); for (const u of [0.25, 2.25]) { s.bar(TRIM, at(u, 0.05, P), at(u, 0.05, P + 2.7), 0.3, 0.12); } } }

  // ---- The keepers' house, with arched verandas on three sides ----
  { const [x0, x1, z0, z1] = [-23.3, -4.2, 18.2, 34.2], g = up(-13.7, 26.2), F = g + 1.1, T = g + 5.9, back = 2.3, mid = [(x0 + x1) / 2, (z0 + z1) / 2], W = x1 - x0, D = z1 - z0;
    const sides = { south: wall([x0, z1], [x1, z1]), east: wall([x1, z1], [x1, z0]), north: wall([x1, z0], [x0, z0]), west: wall([x0, z0], [x0, z1]) };
    const arches = (long, n) => Array.from({ length: n }, (_, i) => { const a = long / (n + 0.25); return arch(a * (i + 0.625), a * 0.34, F + 0.02, T - 1.15); });
    for (const [k, at] of Object.entries(sides)) {
      const holes = k === "east" ? [arch(1.55, 0.85, F + 0.02, F + 3.1), arch(D - 1.55, 0.85, F + 0.02, F + 3.1)] : arches(at.long, k === "west" ? 5 : 7);
      plate(s, WHITE, at, 0, block(0, at.long, g - 1, T), detail.on ? holes : []); if (!detail.on) { for (const h of holes) plate(s, SHUT, at, 0.03, h); continue; }
      for (const h of holes) { reveal(s, WHITE, at, 0, 0.45, h); if (k !== "east") { const u = h.map((p) => p[0]); railing(s, at, min(...u), max(...u), -0.2, F, 1); } }
      plate(s, WHITE, (u, v, y) => at(at.long - u, v, y), 0.45, block(0, at.long, F, T), holes.map((h) => h.map(([u, y]) => [at.long - u, y])));
      plate(s, TRIM, at, 0.05, block(-0.05, at.long + 0.05, F - 0.3, F - 0.12)); s.bar(TRIM, at(0, 0.02, F - 0.2), at(at.long, 0.02, F - 0.2), 0.1, 0.16);
      for (const u of [0.35, at.long * 0.36, at.long * 0.68]) if (!(k === "east" && u < 1)) s.bar(PIPE, at(u, 0.08, g), at(u, 0.08, T), 0.09);
    }
    { const at = sides.east; for (const u of [D * 0.36, D * 0.64]) windowOn(s, at, u, F + 1, F + 2.7, 0.6, 0.55); }
    if (detail.on) {
      s.quad(GRAY, [x0, F, z1], [x1, F, z1], [x1, F, z0], [x0, F, z0]); s.quad(WHITE, [x0, T - 0.05, z0], [x1, T - 0.05, z0], [x1, T - 0.05, z1], [x0, T - 0.05, z1]);
      const [a, b, c, d] = [x0 + back, x1 - 0.5, z0 + back, z1 - back]; s.skin(WHITE, [rect((a + b) / 2, (c + d) / 2, b - a, d - c, F), rect((a + b) / 2, (c + d) / 2, b - a, d - c, T)], { cap: false });
      for (const at of [wall([a, d], [b, d]), wall([b, c], [a, c])]) for (let i = 0; i < 5; i++) { const u = at.long * (i + 0.5) / 5; if (i % 2) { plate(s, TRIM, at, 0.03, block(u - 0.65, u + 0.65, F, F + 2.6)); plate(s, SHUT, at, 0.05, block(u - 0.5, u + 0.5, F, F + 2.45)); } else windowOn(s, at, u, F + 0.9, F + 2.5, 0.5, 0.45); }
      for (const u of [0.25, 0.5, 0.75]) windowOn(s, wall([a, c], [a, d]), (d - c) * u, F + 0.9, F + 2.5, 0.5, 0.45);
    }
    s.skin(TRIM, [rect(...mid, W + 1, D + 1, T), rect(...mid, W + 1, D + 1, T + 0.32)], { base: true }); s.skin(GRAY, [rect(...mid, W + 0.4, D + 0.4, T + 0.3), rect(...mid, W + 0.4, D + 0.4, T + 0.34)]);
    for (const [x, z] of [[x0 + 5, z0 + 0.6], [x0 + 12, z0 + 0.6], [x1 - 0.5, z0 + 4], [x1 - 0.5, z0 + 8], [x1 - 0.5, z1 - 4], [x0 + 5, z1 - 0.6], [x0 + 12, z1 - 0.6], [x0 + 0.5, z0 + 5], [x0 + 0.5, z1 - 5]]) s.box(WHITE, x, z, 0.9, 0.9, T + 0.3, T + 0.95);
    s.skin(DARK, [round(0.5, T + 0.3, 12, x0 + 9, z0 + 5), round(0.5, T + 1.3, 12, x0 + 9, z0 + 5)]);
    // Stairs at its south end and a ramp at its north end.
    const step = 7; for (let i = 0; i < step; i++) s.box(GRAY, x1 + 0.15 + (step - i) * 0.15, z1 - 1.55, (step - i) * 0.3, 1.7, g - 0.5, g + ((i + 1) * (F - g)) / step);
    for (const k of [-1, 1]) { const z = z1 - 1.55 + k; s.bar(WHITE, [x1, F - 0.1, z], [x1 + 2.3, g, z], 0.25, 0.7); }
    { const z = z0 + 1.55, a = x1 + 0.1, b = x1 + 4.2, lo = z + 0.85, hi = z - 0.85, low = up(b, z); s.quad(PALE, [a, F, lo], [b, low, lo], [b, low, hi], [a, F, hi]); s.quad(GRAY, [a, g - 0.5, lo], [b, low - 0.5, lo], [b, low, lo], [a, F, lo]); s.quad(GRAY, [b, low - 0.5, hi], [a, g - 0.5, hi], [a, F, hi], [b, low, hi]);
      if (detail.on) for (const q of [lo - 0.05, hi + 0.05]) { s.bar(PIPE, [a, F + 0.95, q], [b, low + 0.95, q], 0.05); for (let i = 0; i <= 3; i++) { const t = i / 3, y = F + (low - F) * t; s.bar(PIPE, [a + (b - a) * t, y, q], [a + (b - a) * t, y + 0.95, q], 0.05); } } } }

  // ---- Low service houses on the east side ----
  const low = (x0, x1, z0, z1, tall, windows) => { const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, g = up(cx, cz), T = g + tall; s.skin(WHITE, [rect(cx, cz, x1 - x0, z1 - z0, g - 1.2), rect(cx, cz, x1 - x0, z1 - z0, T)], { cap: false }); s.skin(TRIM, [rect(cx, cz, x1 - x0 + 0.5, z1 - z0 + 0.5, T), rect(cx, cz, x1 - x0 + 0.5, z1 - z0 + 0.5, T + 0.28)], { base: true }); s.box(WHITE, cx, cz, 0.9, 0.9, T + 0.2, T + 0.75);
    const at = { w: wall([x0, z0], [x0, z1]), s: wall([x0, z1], [x1, z1]), n: wall([x1, z0], [x0, z0]) }; for (const [k, u, kind] of windows) { const a = at[k]; if (kind === "door") { plate(s, TRIM, a, 0.04, block(u * a.long - 0.65, u * a.long + 0.65, g - 0.3, g + 2.35)); plate(s, SHUT, a, 0.07, block(u * a.long - 0.5, u * a.long + 0.5, g - 0.3, g + 2.2)); } else windowOn(s, a, u * a.long, g + 1, g + 2.3, 0.45, 0.35); } };
  low(10.9, 22, -4.1, 13.5, 3.5, [["w", 0.14], ["w", 0.38], ["w", 0.62, "door"], ["w", 0.86], ["s", 0.3], ["s", 0.7]]);
  low(9.6, 24.7, -10.9, -7, 3.2, [["s", 0.1, "door"], ["w", 0.5]]); low(13.5, 24.7, -7.05, -4.1, 3.2, [["w", 0.5]]);
  low(6.2, 15.5, 16.7, 29.5, 3.7, [["w", 0.2], ["w", 0.5, "door"], ["w", 0.8], ["n", 0.5], ["s", 0.5]]);

  // ---- The white wall around it, on a slope of red brick ----
  const C = COURT.wall.map(([x, y]) => [x, -y]), GATE = [-1.75, 2.25], TALL = 2.3;
  const run = (a, b, { batter = true } = {}) => { const at = wall(a, b), n = max(1, Math.round(at.long / 4)), y = (i) => { const [x, , z] = at((at.long * i) / n, 0, 0); return up(x, z); };
    // The light shape is what stops people, so its walls are plain, thick and closed.
    if (!detail.on) { const [p, q, l] = [y(0), y(n), at.long], box = (m, t, lo, hi, top) => { for (const k of [1, -1]) { const f = [at(0, k * t, p + lo), at(l, k * t, q + lo), at(l, k * t, q + hi), at(0, k * t, p + hi)]; s.quad(m, ...(k > 0 ? f : f.reverse())); } if (top) s.quad(m, at(0, t, p + hi), at(l, t, q + hi), at(l, -t, q + hi), at(0, -t, p + hi)); }; box(WHITE, 0.36, batter ? 0.1 : -2.8, TALL, true); if (batter) box(BRICK, 0.37, -2.8, 0.1); for (const [u, h] of [[0, p], [l, q]]) { const [x, , z] = at(u, 0, 0); s.box(WHITE, x, z, 0.8, 0.8, h - 2.8, h + TALL); } return; }
    for (let i = 0; i < n; i++) { const [u, w] = [(at.long * i) / n, (at.long * (i + 1)) / n], [p, q] = [y(i), y(i + 1)];
      for (const [v, k] of [[0.22, 1], [-0.22, -1]]) { const f = [at(u, v, p - 1.2), at(w, v, q - 1.2), at(w, v, q + TALL), at(u, v, p + TALL)]; if (k > 0) s.quad(WHITE, ...f); else s.quad(WHITE, ...f.reverse()); }
      s.quad(TRIM, at(u, 0.28, p + TALL), at(w, 0.28, q + TALL), at(w, -0.28, q + TALL), at(u, -0.28, p + TALL)); for (const [v, k] of [[0.28, 1], [-0.28, -1]]) { const f = [at(u, v, p + TALL - 0.16), at(w, v, q + TALL - 0.16), at(w, v, q + TALL), at(u, v, p + TALL)]; if (k > 0) s.quad(TRIM, ...f); else s.quad(TRIM, ...f.reverse()); }
      if (detail.on && i % 1 === 0) plate(s, DARK, at, 0.23, block((u + w) / 2 - 0.08, (u + w) / 2 + 0.08, (p + q) / 2 + 1, (p + q) / 2 + 1.3));
      if (batter) { const foot = (t) => { const [x, , z] = at(t, 2.3, 0); return land(x, -z) - 0.35; }, e = (t) => t === 0 ? -2.3 : t === at.long ? 2.3 : 0, CREST = 0.4, f1 = at(u + (u === 0 ? batter === "r" ? 0 : -2.1 : 0), 2.3, min(p, foot(u))), f2 = at(w + (i === n - 1 ? batter === "l" ? 0 : 2.1 : 0), 2.3, min(q, foot(w))); void e; s.quad(BRICK, f1, f2, at(w + (i === n - 1 && batter !== "l" ? 0.2 : 0), 0.2, q + CREST), at(u - (u === 0 && batter !== "r" ? 0.2 : 0), 0.2, p + CREST)); } }
    for (const [u, k] of [[0, 0], [at.long, n]]) { const [x, , z] = at(u, 0, 0); s.box(WHITE, x, z, 0.44, 0.44, y(k) - 1.2, y(k) + TALL); } };
  const [SW, SE, NE, NW] = C, south = (x) => SW[1] + ((SE[1] - SW[1]) * (x - SW[0])) / (SE[0] - SW[0]);
  run(SW, [GATE[0], south(GATE[0])], { batter: "l" }); run([GATE[1], south(GATE[1])], SE, { batter: "r" }); run(SE, NE); run(NE, NW); run(NW, SW);
  for (const x of GATE) { const z = south(x), g = up(x, z); s.box(WHITE, x, z, 0.8, 0.8, g - 1, g + 2.7); s.skin(TRIM, [rect(x, z, 1, 1, g + 2.65), rect(x, z, 1, 1, g + 2.8)], { base: true }); plate(s, DARK, wall([x - 0.4, z + 0.4], [x + 0.4, z + 0.4]), 0.03, block(0.2, 0.6, g + 1.1, g + 2)); }
  // A small iron gate in the north wall, and the guard tower on the corner toward the bay.
  { const at = wall(NE, NW), u = at.long * 0.62, [x, , z] = at(u, 0, 0), g = up(x, z); for (const k of [-1, 1]) { const [a, , b] = at(u + k * 1.1, 0, 0); s.box(WHITE, a, b, 0.6, 0.6, g - 1, g + 2.5); } for (const k of [-1, 1]) plate(s, SHUT, k > 0 ? at : (p, v, y) => at(2 * u - p, -v, y), 0.24, block(u - 0.8, u + 0.8, g + 0.1, g + 2)); }
  { const [x, z] = [NW[0] - 1.1, NW[1] - 1.1], g = up(x, z), h = 4.1, sq = (r, y) => rect(x, z, 2 * r, 2 * r, y); s.skin(WHITE, [sq(h / 2, g - 1.3), sq(h / 2, g + 5.4)]); s.skin(TRIM, [sq(h / 2 + 0.06, g + 2.45), sq(h / 2 + 0.06, g + 2.6)], { base: true }); s.skin(TRIM, [sq(h / 2 + 0.15, g + 5.3), sq(h / 2 + 0.15, g + 5.5)], { base: true });
    const r = h / 2, foot = (a, b) => [x + a * (r + 2.6), min(g - 0.1, land(x + a * (r + 2.6), -(z + b * (r + 2.6))) - 0.35), z + b * (r + 2.6)], top = (a, b) => [x + a * (r + 0.05), g + 0.4, z + b * (r + 0.05)]; if (!detail.on) s.box(BRICK, x, z, h + 0.1, h + 0.1, g - 4, g + 0.1); else [[[-1, 1], [1, 1]], [[1, 1], [1, -1]], [[1, -1], [-1, -1]], [[-1, -1], [-1, 1]]].forEach(([p, q]) => s.quad(BRICK, foot(...p), foot(...q), top(...q), top(...p)));
    const a = wall([x - r, z - r], [x - r, z + r]), b = wall([x + r, z - r], [x - r, z - r]), c = wall([x - r, z + r], [x + r, z + r]), d = wall([x + r, z + r], [x + r, z - r]); plate(s, DARK, a, 0.04, block(r - 0.3, r + 0.3, g + 3.5, g + 4.5)); plate(s, DARK, a, 0.04, block(r - 0.09, r + 0.09, g + 1, g + 1.5)); plate(s, DARK, b, 0.04, block(r - 0.3, r + 0.3, g + 3.5, g + 4.5)); plate(s, DARK, c, 0.04, block(h - 1.1, h - 0.3, g + 3, g + 4.6)); plate(s, DARK, d, 0.04, block(0.3, 1.1, g + 3, g + 4.6)); }
  { const x = -28.2, z = 11, g = up(x, z); s.skin(WHITE, [rect(x, z, 5.4, 6.7, g - 1.2), rect(x, z, 5.4, 6.7, g + 3.6)]); s.skin(TRIM, [rect(x, z, 5.7, 7, g + 3.5), rect(x, z, 5.7, 7, g + 3.72)], { base: true }); plate(s, DARK, wall([x - 2.7, z - 3.35], [x - 2.7, z + 3.35]), 0.04, block(3, 3.6, g + 1.2, g + 1.9)); const e = wall([x + 2.7, z + 3.35], [x + 2.7, z - 3.35]); plate(s, SHUT, e, 0.05, block(1, 2, g - 0.2, g + 2.2)); windowOn(s, e, 4.4, g + 1, g + 2.3, 0.5); }

  // ---- The paved way from outside the gate to the tower, and the walk along the keepers' house ----
  const strip = (m, x0, x1, z0, z1, lift) => { const n = ceil((z1 - z0) / 2.5), y = (z) => (z < 42 ? up((x0 + x1) / 2, z) : land((x0 + x1) / 2, -z) + 0.35) + 0.03 + lift; for (let i = 0; i < n; i++) { const [a, b] = [z0 + ((z1 - z0) * i) / n, z0 + ((z1 - z0) * (i + 1)) / n], [p, q] = [y(a), y(b)]; s.quad(m, [x0, q, b], [x1, q, b], [x1, p, a], [x0, p, a]); s.quad(m, [x1, q - 0.6, b], [x1, p - 0.6, a], [x1, p, a], [x1, q, b]); s.quad(m, [x0, p - 0.6, a], [x0, q - 0.6, b], [x0, q, b], [x0, p, a]); if (i === n - 1) s.quad(m, [x0, q - 0.6, b], [x1, q - 0.6, b], [x1, q, b], [x0, q, b]); } };
  { const e = 0.3, c = C.map(([x, z]) => [x - e * Math.sign(x), z + (z > 0 ? -e : e)]).map(([x, z]) => [x, up(x, z), z]); s.quad(LAWN, ...c); }
  strip(PALE, -0.75, 0.85, 5, 52, 0.02); strip(GRAY, -1.25, -0.75, 5, 52, 0.04); strip(GRAY, 0.85, 1.35, 5, 52, 0.04);
  return s;
}

const smooth = new Map();
/** Adds a sculpted part. `paint` picks a material for each triangle from its middle and its direction. */
async function part(s, paint, f, bounds, cell, error) {
  const raw = mesh(f, bounds, cell); if (!raw.index.length) return;
  const light = await lighten({ ...raw, name: "part", color: Array.from({ length: raw.position.length / 3 }, () => [1, 1, 1]) }, error);
  for (let i = 0; i < light.index.length; i += 3) {
    const t = [0, 1, 2].map((k) => light.index[i + k] * 3), p = t.map((a) => light.position.slice(a, a + 3)), n = t.map((a) => light.normal.slice(a, a + 3)), mid = (list) => [0, 1, 2].map((k) => (list[0][k] + list[1][k] + list[2][k]) / 3), m = paint(mid(p), mid(n));
    s.tri(m, ...p); if (!smooth.has(m)) smooth.set(m, []); smooth.get(m).push(...n.flat());
  }
}
const SAIL = [21.931218, 120.823833], LEAN = (48 * PI) / 180;
/** Sail Rock: a block of old reef that fell from the terrace above. Here u runs along the shore to the northwest, and w toward the land. */
async function sail() {
  const s = shape(), land = landAt(SAIL), base = 1, k = detail.on ? 1 : 3;
  const left = [[-4, 9], [0, 9.2], [4.5, 10.3], [7.4, 11.2], [10.3, 11.8], [12.5, 12.3], [14.2, 11.8], [15.6, 10], [16.8, 7], [18, 3.5]], right = [[-4, 11.4], [0, 11.5], [2.2, 11.3], [4.6, 10.8], [6.3, 9.7], [8.6, 9.1], [11.5, 9.5], [13.5, 9.4], [15, 8.2], [16.6, 6], [18, 3.5]], land2 = [[-4, 9], [0, 8.6], [4, 9], [9, 9.4], [13, 9.6], [15.2, 8.6], [16.8, 6], [18, 3.5]], sea = [[-4, 9.6], [0, 9.3], [5, 9.2], [9, 9], [12.5, 8.8], [15.2, 7.6], [16.8, 5.4], [18, 3.5]];
  const [cu, su] = [cos(LEAN), sin(LEAN)], turn = (x, z) => [-x * cu - z * su, x * su - z * cu];
  const rock = (x, Y, z) => {
    const [u, w] = turn(x, z), y = Y - base, a = along(u < 0 ? left : right, y), b = along(w > 0 ? land2 : sea, y), q = ((abs(u) / a) ** 2.7 + (abs(w) / b) ** 2.7) ** (1 / 2.7), side = (q - 1) * min(a, b);
    const rib = abs(noise(u * 0.42, y * 0.05 + 3, w * 0.42)) * 1.5 + abs(noise(u * 1.1 + 9, y * 0.14, w * 1.1)) * 0.55, lump = noise(u * 0.16, y * 0.2, w * 0.16) * 1.3 + noise(u * 0.6, y * 0.55, w * 0.6) * 0.6 + noise(u * 1.6, y * 1.3, w * 1.6) * 0.28;
    const nose = egg(u - 11.3, y - 4, w - 1.5, 2.3, 1.25, 2.1) + 0.3 * noise(u, y, w), foot = max(abs(y + 0.4) - 0.75 + 0.3 * noise(u * 0.5, 3, w * 0.5), hypot(u / 13.6, (w + 0.5) / 11.6) * 12 - 12 + 1.6 * noise(u * 0.3, 1, w * 0.3));
    return min(max(side + rib * (y > 15 ? 0.5 : 1) - lump - 0.5, y - 17.6 - 0.5 * noise(u * 0.5, 7, w * 0.5)), nose, foot) * 0.6;
  };
  const stain = ([x, Y, z], [, up]) => { const [u, w] = turn(x, z), y = Y - base, n = noise(u * 0.45, y * 0.07, w * 0.45); return y < 0.8 ? "stone #544c40" : n > 0.34 && y < 9 ? "stone #7a634b" : n < -0.32 ? "stone #5a5246" : "stone #6b6151"; };
  await part(s, stain, rock, [-15.5, -3, -15.5, 15.5, base + 19.6, 15.5], 0.3 * k, 0.06 * k);
  // Low bushes cover its top and hang over the landward side.
  const spots = [[-9, 13.6, 0, 2.4], [-7, 14.8, 3, 2.6], [-7.5, 14.9, -3, 2.3], [-4, 16.4, 0, 2.8], [-3, 15.9, 4, 2.4], [-2, 17, -2.5, 2.3], [0, 17.3, 1, 2.6], [1.5, 15.8, 4.6, 2.3], [0.2, 13.6, 7.2, 2], [2, 14, 7, 1.8], [3.5, 16.4, -1, 2.5], [4, 15.4, 3, 2.3], [6.4, 14.6, 0.5, 2.2], [7.8, 13.2, 3, 1.7], [7.6, 13.3, -2.5, 1.8], [9.6, 6.6, 4, 1.1], [8.9, 5.8, 6, 0.9], [-5, 14.6, 6, 1.9], [-1.5, 14.6, 6.4, 1.8], [-6, 14.5, -5.5, 2], [-1, 16, -5, 2.2], [3.5, 15.4, -4.5, 2], [5.5, 15, 4, 2], [-9.3, 13.6, 3.6, 1.9], [-3, 13.8, 7.6, 1.7]];
  const leaves = (x, Y, z) => { const [u, w] = turn(x, z), y = Y - base; let d = 99; for (const [a, b, c, r] of spots) d = min(d, egg(u - a, y - b, w - c, r * 1.4, r * 0.75, r * 1.4)); return (d + 0.5 * noise(u * 1.3, y * 1.3, w * 1.3) + 0.22 * noise(u * 3.3, y * 3.3, w * 3.3)) * 0.7; };
  await part(s, ([x, y, z], [, up]) => (up > 0.3 && noise(x * 0.8, y, z * 0.8) > -0.15 ? "plain #64783a" : "plain #475a2c"), leaves, [-14, base + 4, -14, 14, base + 20.5, 14], 0.3 * k, 0.09 * k);
  // The reef flat between the rock and the shore.
  const reef = (x, y, z) => { const [u, w] = turn(x, z), e = hypot(u / 33, (w - 9) / 21) * 21 - 21 + 5 * noise(u * 0.11, 2, w * 0.11) + 1.6 * noise(u * 0.4, 5, w * 0.4), top = max(land(x, -z), 0) + 0.25 + 0.35 * noise(u * 0.3, 1, w * 0.3) + 0.22 * noise(u * 0.9, 4, w * 0.9); return max(y - max(top, 0.5) - 0.1, e * 0.5, -1.5 - y) * 0.7; };
  await part(s, ([x, y, z]) => { const n = noise(x * 0.25, 3, z * 0.25); return y < 0.4 ? "stone #4f4a3a" : n > 0.38 ? "stone #69614a" : "stone #665b49"; }, reef, [-40, -1.8, -40, 40, 3.5, 40], 0.55 * k, 0.08 * k);
  return s;
}

const RIM = [21.9266, 120.8486];
/** Pitted blocks of coral limestone that stick out of the red earth and grass along the rim of Longpan. Where each one lies is made up, and only the kind of ground is real. */
async function longpan() {
  const s = shape(), land = landAt(RIM), steep = (x, y) => hypot(land(x + 4, y) - land(x - 4, y), land(x, y + 4) - land(x, y - 4)) / 8;
  let seed = 7; const roll = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, found = [];
  for (let i = 0; i < 9000 && found.length < 60; i++) { const x = (roll() - 0.5) * 300, y = (roll() - 0.5) * 300, h = land(x, y); if (h < 104 || steep(x, y) > 0.35) continue; let edge = false; for (let a = 0; a < 12; a++) if (land(x + 14 * cos((a / 6) * PI), y + 14 * sin((a / 6) * PI)) < h - 7) edge = true; if (!edge && roll() > 0.02) continue; const r = 0.8 + 2.2 * roll() ** 2; if (found.some((f) => hypot(f[0] - x, f[1] - y) < f[3] + r + 1.5)) continue; found.push([x, y, h, r, roll() * PI, 0.45 + 0.4 * roll()]); }
  for (const [x, y, h, r, a, t] of found) {
    const c = cos(a), d = sin(a), rock = (X, Y, Z) => { const e = X - x, f = Z + y, u = e * c + f * d, w = f * c - e * d, g = Y - h; return (egg(u, g - 0.1 * r, w, r * 1.25, r * t * 1.5, r * 0.85) + (0.34 * noise(X * 0.9 / min(r, 1.6), Y * 0.9, Z * 0.9) + 0.3 * abs(noise(X * 2.1, Y * 1.6, Z * 2.1)) + 0.1 * noise(X * 5, Y * 5, Z * 5)) * min(1.3, r * 0.6)) * 0.6; }, R = r * 1.25 + 0.7;
    await part(s, ([X, Y, Z], [, up]) => { const n = noise(X * 0.8, Y * 0.8, Z * 0.8); return Y < h + 0.2 ? "stone #94704b" : n > 0.25 ? "stone #a58f6c" : up > 0.55 ? "stone #8d8472" : n < -0.25 ? "stone #5f584b" : "stone #7b7261"; }, rock, [x - R, h - 1.2, -y - R, x + R, h + r * 1.5 + 0.8, -y + R], (detail.on ? 0.14 : 0.45) * max(1, r / 1.4), detail.on ? 0.03 : 0.12);
  }
  console.log(found.length, "blocks"); return s;
}

const MADE = {
  lighthouse: { building: "w310320724", replaces: ["w310320725", "w310320726", "w310320727", "w310320729"], at: COURT.at, name: "Eluanbi Lighthouse", draw: lighthouse, notes: "The tower is 21.4 m tall to the top of its lantern. Its shape, the keepers' house, the low houses, the wall and the guard tower are drawn after photos, to about half a meter, and their plans follow OpenStreetMap." },
  sail: { building: "n4903195521", replaces: [], at: SAIL, land: true, name: "Sail Rock", draw: sail, notes: "Drawn after photos from three sides. Its height of about 18 m and its width are estimates, and the far side was not seen up close." },
  longpan: { building: "w390104128", replaces: [], at: RIM, land: true, name: "Longpan Park", draw: longpan, notes: "Blocks of coral limestone along the rim. Their look follows photos. Where each one lies, and its size, are typical and not surveyed." },
};
const asked = process.argv.slice(2), size = (s) => [...s.sets.values()].reduce((n, p) => n + p.length / 9, 0), drafts = process.env.DRAFT ?? mkdtempSync(path(tmpdir(), "kenting-")); mkdirSync(drafts, { recursive: true });
for (const k of asked.length ? asked : Object.keys(MADE)) {
  const { draw, at, notes, building, name, replaces, land: natural } = MADE[k], up = landAt(at)(0, 0), out = [];
  for (const on of [true, false]) { detail.on = on; smooth.clear(); const s = await draw(); for (const p of s.sets.values()) for (let i = 1; i < p.length; i += 3) p[i] -= up; const file = path(drafts, `${k}${on ? "" : "-plain"}.glb`); writeFileSync(file, glb({ sets: s.sets, normals: smooth.size ? new Map(smooth) : undefined })); out.push(file); console.log(k, size(s), "triangles"); }
  if (!process.env.DRAFT) await addLandmark(folder, out[0], { building, name, replaces, notes, by: "rajivjc", at, plain: out[1], terrainFit: true, source: SOURCE, license: "MIT", ...(natural && { land: true }) }, console.log);
}
