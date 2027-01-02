// Draws Amsterdam's landmarks: the Rijksmuseum, the Royal Palace on Dam, the Westerkerk and its tower, Centraal Station and De Gooyer windmill.
//   node site/scripts/art/amsterdam.mjs FOLDER [name]
// Saves a .glb file for each in FOLDER and puts it on the map. With a name, such as rijks, it does only that one. DRAW_ONLY=1 saves the files and leaves the map alone. Run all of it again after "npm run new", which takes the models off the map.
// Outlines and the heights of roofs are measured from 3DBAG's roof planes (CC BY 4.0) and the half-meter laser scan AHN4 (CC0). Windows, ornaments and colors are estimated from openly licensed photos, which LESSONS.md of the place lists.
// Each building has axes of its own: x along one side and y a quarter turn to the left of it, in meters from `at`. It is turned into place at the end.
import fs from "node:fs";
import { addLandmark } from "../../../packages/opencities/src/builder/landmark.mjs";
import { box, grow, lift, masonry as plainMasonry, sides } from "./masonry.mjs";

const folder = process.argv[2], only = process.argv[3];
if (!folder) { console.error("Name a folder for the models"); process.exit(1); }
const PLACE = new URL("../../../places/nl/amsterdam", import.meta.url).pathname, { PI, cos, sin, max, min, abs, hypot, round: near } = Math;
const BAG = "https://docs.3dbag.nl/en/copyright/", CREDIT = "3DBAG by tudelft3d and 3DGI";

/** The shared tools, with bars whose faces point outward, as in bordeaux.mjs. The shared ones point inward and catch the light on the wrong side. */
function masonry() {
  const k = plainMasonry(), { s } = k, unit = (v) => { const l = hypot(...v); return v.map((q) => q / l); }, cross = ([a, b, c], [d, e, f]) => [b * f - c * e, c * d - a * f, a * e - b * d];
  s.bar = (m, a, b, w, h = w) => {
    const d = unit(b.map((v, i) => v - a[i])), side = unit(cross(d, abs(d[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0])), up = cross(side, d), at = (p, i, j) => p.map((v, n) => v + (side[n] * i * w) / 2 + (up[n] * j * h) / 2), c = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    c.forEach(([i, j], n) => { const [x, y] = c[(n + 1) % 4]; s.quad(m, at(a, x, y), at(a, i, j), at(b, i, j), at(b, x, y)); });
    s.quad(m, ...[...c].reverse().map(([i, j]) => at(b, i, j))); s.quad(m, ...c.map(([i, j]) => at(a, i, j)));
  };
  return k;
}

async function save(k, id, name, building, at, turn, notes, o = {}) {
  k.turn(turn);
  notes = `Drawn in code by site/scripts/art/amsterdam.mjs. ${notes}`;
  if (notes.length > 600) throw new Error(`${id}: the notes have ${notes.length} characters`);
  const file = `${folder}/${id}.glb`;
  fs.writeFileSync(file, k.save());
  let n = 0, high = 0; for (const p of k.s.sets.values()) { n += p.length / 9; for (let i = 1; i < p.length; i += 3) high = max(high, p[i]); }
  console.log(`${id}: ${near(n)} triangles, ${high.toFixed(1)} m tall`);
  if (!process.env.DRAW_ONLY) await addLandmark(PLACE, file, { id, name, building, at, by: "trxphxle", credit: CREDIT, source: BAG, license: "CC-BY-4.0", ...o, notes }, console.log);
}

const GLASS = "glass #39424a", SASH = "paint #e4dfd2", IRON = "metal #33373a", GOLD = "gold #c9a14c";
const hole = (u, w, y0, y1, o) => ({ u0: u - w / 2, u1: u + w / 2, y0, y1, deep: 0.35, ...o });
/** Dark glass behind thin pale bars. */
const sash = (k, f, across = 2, down = 3, color = SASH, bar = 0.08) => (h, d) => {
  const w = h.u1 - h.u0, top = h.arch ? h.y1 - w / 2 : h.y1, line = (a, b, c, e) => k.pane(color, f, a, b, c, e, d + 0.04);
  k.pane(GLASS, f, h.u0, h.u1, h.y0, h.y1 - 0.02, d);
  for (let i = 1; i < across; i++) { const u = h.u0 + (w * i) / across; line(u - bar / 2, u + bar / 2, h.y0, h.arch ? top + w * 0.36 : top); }
  for (let j = 1; j <= down; j++) { const y = h.y0 + ((top - h.y0) * j) / down; if (j < down || h.arch) line(h.u0, h.u1, y - bar / 2, y + bar / 2); }
};
/** A flat band along a side, broken where openings are. */
function band(k, m, f, u0, u1, y0, y1, out, holes = []) {
  let u = u0;
  for (const h of holes.filter((q) => q.y0 < y1 && q.y1 > y0).sort((a, b) => a.u0 - b.u0)) { if (h.u0 - u > 0.05) k.block(m, f, u, h.u0, y0, y1, 0, out); u = max(u, h.u1); }
  if (u1 - u > 0.05) k.block(m, f, u, u1, y0, y1, 0, out);
}
/**
 * A wall with rows of windows. Each row is { y0, y1, w, n, arch, across, down, frame }, spread evenly over `n` bays, or { at: [u, ...] } for places of its own. `bands` lists [from, to, out] in meters.
 */
function facade(k, f, { y0, y1, wall, trim, u0 = -f.long / 2, u1 = f.long / 2, n = 1, rows = [], bands = [], corners = false }) {
  const holes = [];
  for (const r of rows) {
    const bays = r.n ?? n, w = (u1 - u0) / bays, spots = r.at ?? Array.from({ length: bays }, (_, i) => u0 + w * (i + 0.5));
    for (const u of spots) {
      const h = hole(u, r.w, r.y0, r.y1, { arch: r.arch, deep: r.deep ?? 0.35, fill: r.fill ? r.fill(f) : sash(k, f, r.across ?? 2, r.down ?? 3, r.bars ?? SASH) });
      if (h.u0 < u0 + 0.05 || h.u1 > u1 - 0.05) continue;
      holes.push(h);
      if (r.frame === false) continue;
      const e = r.frame ?? 0.28, top = r.arch ? r.y1 - r.w / 2 : r.y1;
      k.block(trim, f, h.u0 - e, h.u1 + e, r.y0 - 0.28, r.y0, 0, 0.16);
      if (r.arch) k.hoop(trim, f, [u, top], [[r.w / 2 + e, 0], [r.w / 2 + e, 0.1], [r.w / 2, 0.1], [r.w / 2, 0]], 12, 0, 0.5);
      else k.block(trim, f, h.u0 - e, h.u1 + e, r.y1, r.y1 + e * 1.2, 0, 0.12);
      if (r.quoins) for (let y = r.y0; y < top - 0.4; y += 1.3) for (const s of [-1, 1]) { const a = u + s * (r.w / 2), b = a + s * e * 1.3; k.block(trim, f, min(a, b), max(a, b), y, y + 0.5, 0, 0.08); }
    }
  }
  k.wall(wall, f, u0, u1, y0, y1, 0, holes);
  for (const [a, b, out = 0.1, m = trim] of bands) band(k, m, f, u0, u1, a, b, out, holes);
  if (corners) for (let y = y0; y < y1 - 0.6; y += 1.1) for (const u of [u0, u1 - 0.7]) k.block(trim, f, u, u + 0.7, y, y + 0.55, 0, 0.09);
}
/** A sloping roof over a plan, from [meters in, height] steps. */
const slope = (k, m, plan, steps, cap = m) => { k.s.skin(m, steps.map(([d, y]) => lift(grow(plan, -d), y)), { cap: false }); if (cap) k.lid(cap, grow(plan, -steps.at(-1)[0]), steps.at(-1)[1]); };
/** A roof with a straight ridge over a rectangle, along "x" or "y". `at` moves the ridge off the middle. `hip` lists how far each end slopes in, and without it the end is a wall. */
function ridge(k, m, wall, [x0, x1, y0, y1], low, top, along, { at, hip = [0, 0], low2 = low, over = 0 } = {}) {
  const P = along === "x" ? (a, b, y) => [a, y, -b] : (a, b, y) => [b, y, -a], [a0, a1, b0, b1] = along === "x" ? [x0, x1, y0, y1] : [y0, y1, x0, x1], c = at ?? (b0 + b1) / 2, [p, q] = [a0 + hip[0], a1 - hip[1]], up = (n, s) => (along === "x" ? s : [...s].reverse());
  const quad = (...s) => k.s.quad(m, ...up(0, s)), tri = (w, ...s) => k.s.tri(w, ...up(0, s));
  quad(P(a0, b0 - over, low), P(a1, b0 - over, low), P(q, c, top), P(p, c, top));
  quad(P(a1, b1 + over, low2), P(a0, b1 + over, low2), P(p, c, top), P(q, c, top));
  tri(hip[1] ? m : wall, P(a1, b0, low), P(a1, b1, low2), P(q, c, top)); tri(hip[0] ? m : wall, P(a0, b1, low2), P(a0, b0, low), P(p, c, top));
}
/** Iron points in a row around the top of a roof. */
function cresting(k, plan, y, tall = 0.9, pitch = 1.1) {
  for (const f of sides(plan)) { k.block(IRON, f, -f.long / 2, f.long / 2, y, y + 0.1, -0.05, 0.05); k.row(IRON, f, -f.long / 2, f.long / 2, pitch, 0.07, y, y + tall, -0.035, 0.035); k.block(IRON, f, -f.long / 2, f.long / 2, y + tall * 0.6, y + tall * 0.68, -0.04, 0.04); }
}
/** A small window with a pointed gable, standing out of a roof. d is how far its front stands behind the wall. */
function dormer(k, f, u, y, { w = 1.8, h = 2.2, d = -0.3, back = 3, wall, trim, roof, tip = 1.4 }) {
  const e = w / 2;
  k.block(wall, f, u - e, u + e, y, y + h, d - back, d);
  k.block(trim, f, u - e - 0.12, u + e + 0.12, y + h - 0.2, y + h, d - 0.3, d + 0.12);
  k.pane(GLASS, f, u - e * 0.62, u + e * 0.62, y + 0.3, y + h - 0.35, d + 0.03); k.pane(SASH, f, u - 0.05, u + 0.05, y + 0.3, y + h - 0.35, d + 0.06); k.pane(SASH, f, u - e * 0.62, u + e * 0.62, y + h * 0.58, y + h * 0.58 + 0.1, d + 0.06);
  k.slab(roof, f, [[u - e - 0.2, y + h], [u + e + 0.2, y + h], [u, y + h + tip]], d - back, d - 0.05); k.slab(trim, f, [[u - e, y + h], [u + e, y + h], [u, y + h + tip * 1.15]], d - 0.1, d + 0.08);
}
/** A brick gable with steps up both sides and a stone edge. */
function gable(k, f, u, w, y, h, { wall, trim, d0 = -0.6, d1 = 0.12, window = true, steps = 0, top = 1.6 }) {
  const e = w / 2, side = [];
  for (let i = 0; i <= steps; i++) { const a = e * (1 - i / (steps + 1)), b = y + (h * i) / (steps + 1); side.push([a, b], [a, b + (steps ? h / (steps + 1) : 0)]); }
  const right = steps ? side : [[e, y]], points = steps ? [...right.map(([a, b]) => [u + a, b]), ...[...right].reverse().map(([a, b]) => [u - a, b])] : [[u - e, y], [u + e, y], [u, y + h]];
  k.slab(wall, f, points, d0, d1);
  if (!steps) for (const s of [-1, 1]) k.slab(trim, f, s > 0 ? [[u + e + 0.25, y - 0.1], [u + e + 0.25, y + 0.45], [u, y + h + 0.6], [u, y + h - 0.1]] : [[u, y + h - 0.1], [u, y + h + 0.6], [u - e - 0.25, y + 0.45], [u - e - 0.25, y - 0.1]], d0 - 0.1, d1 + 0.18);
  else for (let i = 0; i <= steps; i++) { const a = e * (1 - i / (steps + 1)), b = y + (h * (i + 1)) / (steps + 1), c = i < steps ? e * (1 - (i + 1) / (steps + 1)) : 0; for (const s of [-1, 1]) k.block(trim, f, min(u + s * a, u + s * c) - 0.06, max(u + s * a, u + s * c) + 0.06, b, b + 0.22, d0 - 0.06, d1 + 0.1); }
  if (window) { k.pane(GLASS, f, u - w * 0.1, u + w * 0.1, y + h * 0.18, y + h * 0.5, d1 + 0.03); k.hoop(trim, f, [u, y + h * 0.5], [[w * 0.14, d1], [w * 0.14, d1 + 0.1], [w * 0.1, d1 + 0.1], [w * 0.1, d1]], 10, 0, 0.5); k.hoop(GLASS, f, [u, y + h * 0.5], [[w * 0.1, d1 + 0.03], [0.01, d1 + 0.03]], 10, 0, 0.5); }
  const [x, , z] = f.at(u, 0, (d0 + d1) / 2), n = y + h; k.turned(trim, x, -z, [[0.35, n - 0.2], [0.35, n + 0.4], [0.18, n + 0.6], [0.3, n + 1], [0.05, n + top]], 8);
}
/** A dial with hands, at ten past ten. */
function clock(k, f, u, y, r, d, face = "paint #20242a") {
  k.hoop(face, f, [u, y], [[r, d + 0.06], [0.01, d + 0.06]], 24); k.hoop(GOLD, f, [u, y], [[r * 1.12, d], [r * 1.12, d + 0.14], [r, d + 0.14], [r, d + 0.05]], 24); k.hoop(GOLD, f, [u, y], [[r * 0.72, d + 0.08], [r * 0.67, d + 0.08]], 24);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI, p = (q) => f.at(u + cos(a) * r * q, y + sin(a) * r * q, d + 0.1); k.s.bar(GOLD, p(0.76), p(0.95), r * 0.06, 0.03); }
  for (const [a, l] of [[150, 0.55], [30, 0.85]]) k.s.bar(GOLD, f.at(u, y, d + 0.13), f.at(u + cos((a * PI) / 180) * r * l, y + sin((a * PI) / 180) * r * l, d + 0.13), r * 0.09, 0.04);
}
/** Walls without windows around a plan, and only some of its sides if `which` is given. */
const plain = (k, m, plan, y0, y1, which) => sides(plan).forEach((f, i) => { if (!which || which.includes(i)) k.pane(m, f, -f.long / 2, f.long / 2, y0, y1, 0); });
const ball = (k, m, x, n, y, r) => k.turned(m, x, n, [-0.95, -0.7, -0.3, 0.2, 0.6, 0.95].map((q) => [r * Math.sqrt(1 - q * q), y + q * r]), 12);
/** A standing figure, simple enough to read as one from the street. */
const figure = (k, m, x, n, y, t) => k.turned(m, x, n, [[t * 0.16, y], [t * 0.19, y + t * 0.1], [t * 0.13, y + t * 0.45], [t * 0.17, y + t * 0.72], [t * 0.06, y + t * 0.82], [t * 0.085, y + t * 0.9], [t * 0.02, y + t]], 8);
const NESW = { s: 0, e: 1, n: 2, w: 3 };

const draw = {
  // x runs from the garden to the street and the canal, y along the front.
  async rijks() {
    const k = masonry(), { s } = k, WALL = "brick #8f4a38", TRIM = "stone #cfbb91", SLATE = "slate #605f5e", ROOF = "glass #a1a59f", o = { wall: WALL, trim: TRIM };
    const stripes = (...ys) => ys.map((y) => [y, y + 0.3, 0.05]), SOIL = -0.6;
    const walls = (plan, y1, spec) => sides(plan).forEach((f, i) => { const q = spec(i, f); if (q) facade(k, f, { ...o, y0: SOIL, y1, ...q }); });
    const low = { y0: 1.4, y1: 3.4, w: 1.4, down: 2 }, main = { y0: 6, y1: 11.2, w: 1.7, arch: true, quoins: true, down: 4 }, upper = { y0: 13.6, y1: 17.2, w: 1.7, quoins: true, down: 3 }, base = [[4.2, 4.7, 0.18], [12.1, 12.5, 0.14], ...stripes(2.3, 7.4, 9.4, 14.8, 16.3)];
    // The ranges around the two courtyards, with glass over their inner slopes and over the courts.
    const range = (y0, y1) => { const f = sides(box(30.4, 48.2, y0, y1))[NESW.e], n = near((y1 - y0) / 5); facade(k, f, { ...o, y0: SOIL, y1: 19.6, n, rows: [low, main, upper], bands: base }); k.mould(TRIM, f, -f.long / 2, f.long / 2, [[0, 18.6], [0.25, 18.9], [0.25, 19.3], [0.6, 19.7], [-0.2, 19.9]]); for (let i = 0; i < n; i++) dormer(k, f, -f.long / 2 + (f.long * (i + 0.5)) / n, 20.2, { ...o, roof: SLATE, w: 2, h: 2.4, d: -0.4, back: 2.6, tip: 1.6 }); ridge(k, SLATE, WALL, [30.4, 48.2, y0, y1], 19.4, 28.6, "y", { at: 43.3, low2: 19.7 }); const g = sides(box(43.25, 43.35, y0, y1))[NESW.e]; k.row(IRON, g, -g.long / 2, g.long / 2, 1.2, 0.08, 28.5, 29.4, -0.04, 0.04); };
    range(6.8, 36); range(-64.5, -35.1);
    for (const [y0, y1] of [[-64, -24.4], [-4.3, 36]]) {
      ridge(k, ROOF, WALL, [0.4, 30.4, y0, y1], 19.4, 27.8, "y");
      for (let y = y0 + 2.4; y < y1 - 1; y += 2.6) for (const [a, b] of [[0.5, 15.4], [30.3, 15.4]]) s.bar("metal #6d7678", [a, 19.6, -y], [b, 27.95, -y], 0.14);
    }
    ridge(k, SLATE, WALL, [0.4, 43, -24, -4.4], 19.5, 28, "x", { hip: [3.4, 6] });
    // The garden side.
    for (const [y0, y1] of [[6.9, 36], [-64, -35.6]]) { const f = sides(box(-10.9, 0.4, y0, y1))[NESW.w], n = near((y1 - y0) / 4.8); facade(k, f, { ...o, y0: SOIL, y1: 18.4, n, rows: [low, { ...main, y1: 10.4 }], bands: [[4.2, 4.7, 0.18], [11.8, 12.2, 0.14], [16.6, 17, 0.12], ...stripes(2.3, 7.4, 9, 13.2, 14.8)] }); k.mould(TRIM, f, -f.long / 2, f.long / 2, [[0, 17.5], [0.5, 18.2], [0.5, 18.5], [-0.2, 18.7]]); ridge(k, SLATE, WALL, [-10.9, 0.4, y0, y1], 18.5, 27.9, "y", { at: -4.9, low2: 19.4 });
      // A long skylight on the slope.
      const L = f.long / 2 - 2; s.quad(ROOF, f.at(-L, 20.6, -1.2), f.at(L, 20.6, -1.2), f.at(L, 25.6, -4.45), f.at(-L, 25.6, -4.45)); for (let u = -L; u <= L + 0.01; u += L / 6) s.bar("metal #6d7678", f.at(u, 20.6, -1.1), f.at(u, 25.6, -4.35), 0.2); }
    // The two ends.
    for (const [y0, y1, i, deep] of [[36, 48.1, NESW.n, 30], [-76.4, -64.2, NESW.s, 30]]) { const x0 = i === NESW.n ? -34 : -10, f = sides(box(x0, deep, y0, y1))[i], n = near(f.long / 5); facade(k, f, { ...o, y0: SOIL, y1: 18.4, n, rows: [low, main, { ...upper, y1: 16.4 }], bands: base.filter(([a]) => a < 16) }); k.mould(TRIM, f, -f.long / 2, f.long / 2, [[0, 17.5], [0.5, 18.2], [0.5, 18.5], [-0.2, 18.7]]); ridge(k, SLATE, WALL, [x0, deep, y0, y1], 18.5, i === NESW.n ? 29.6 : 28.3, "x"); for (let j = 0; j < n; j++) dormer(k, f, -f.long / 2 + (f.long * (j + 0.5)) / n, 19.2, { ...o, roof: SLATE, w: 1.7, h: 2, d: -0.4, back: 2.4 }); }
    { const b = box(-34, -10.9, 34, 36.2), f = sides(b); facade(k, f[NESW.s], { ...o, y0: SOIL, y1: 18.4, n: 5, rows: [low, main], bands: base.filter(([a]) => a < 16) }); const w = sides(box(-34, -30, 34, 48.1))[NESW.w]; facade(k, w, { ...o, y0: SOIL, y1: 18.5, n: 3, rows: [low, main], bands: base.filter(([a]) => a < 16) }); k.slab(WALL, w, [[-w.long / 2, 18.4], [w.long / 2, 18.4], [0, 29.8]], -0.5, 0.05); }
    // Four gabled bays on the northwest side, and a square tower beside them.
    { const b = box(-34.2, -16.5, 46, 53.4), f = sides(b), n = f[NESW.n]; facade(k, n, { ...o, y0: SOIL, y1: 20.8, n: 4, rows: [low, main, upper], bands: base }); for (const i of [1, 3]) facade(k, f[i], { ...o, y0: SOIL, y1: 20.8, n: 1, rows: [low, main, upper], bands: base }); for (let i = 0; i < 4; i++) { const u = -n.long / 2 + (n.long * (i + 0.5)) / 4, w = n.long / 4, x = -(u) + (-34.2 - 16.5) / 2; ridge(k, SLATE, WALL, [x - w / 2, x + w / 2, 42, 53.2], 20.8, 25, "y"); gable(k, n, u, w * 0.96, 20.7, 4.6, o); } }
    const turret = (b, eave, top, spec = {}) => {
      const f = sides(b), c = [(b[0][0] + b[2][0]) / 2, (b[0][1] + b[2][1]) / 2];
      for (const q of f) { facade(k, q, { ...o, y0: SOIL, y1: eave, n: 1, corners: true, rows: [{ ...low, w: 1.2 }, { ...main, w: 1.8 }, { ...upper, w: 2.6, across: 3 }, ...(eave > 27 ? [{ y0: 21.5, y1: 26, w: 0.7, n: 3, arch: true, across: 1, deep: 0.5 }] : [])], bands: [[4.2, 4.7, 0.18], [12.1, 12.5, 0.14], [19.4, 19.9, 0.2], ...stripes(2.3, 7.4, 9.4, 14.8, 16.3, 22.4, 24.6)] }); k.row(TRIM, q, -q.long / 2, q.long / 2, 0.8, 0.4, eave - 1.1, eave - 0.4, 0, 0.3); }
      k.ledge(TRIM, b, [[0, eave - 0.5], [0.45, eave - 0.3], [0.45, eave], [-0.2, eave + 0.2]]);
      const w = (b[1][0] - b[0][0]) / 2, h = min(w, (b[2][1] - b[1][1]) / 2); slope(k, SLATE, b, [[-0.35, eave + 0.1], [h * 0.22, eave + (top - eave) * 0.45], [h * 0.5, top]]); const t = grow(b, -h * 0.5); cresting(k, t, top, 1.1, 0.6); for (const [x, y] of t) k.turned(IRON, x, y, [[0.1, top], [0.08, top + 2.2], [0.18, top + 2.4], [0.02, top + 3.6]], 6);
      for (const q of f) dormer(k, q, 0, eave + 1.2, { ...o, roof: SLATE, w: 1.3, h: 1.4, d: -0.7, back: 1.4, tip: 1 }); return c;
    };
    turret(box(-16.4, -9.4, 46.4, 54.8), 26.6, 34);
    turret(box(-16.6, -9.6, -0.7, 6.9), 31.5, 41.2); turret(box(-16.6, -9.5, -35.2, -28.2), 31.5, 41.2); turret(box(-17, -9.4, -83, -75.2), 29, 39.2);
    { const b = box(-17.2, -9.6, -75.2, -63.8), f = sides(b); facade(k, f[NESW.w], { ...o, y0: SOIL, y1: 23.5, n: 2, rows: [low, main, upper], bands: base }); facade(k, f[NESW.n], { ...o, y0: SOIL, y1: 23.5, n: 1, rows: [low, main, upper], bands: base }); ridge(k, SLATE, WALL, [-17.2, -9.6, -75.2, -63.8], 23.5, 31, "y"); gable(k, f[NESW.n], 0, 7.4, 23.4, 7.6, { ...o, steps: 4 }); }
    // The middle of the garden side, with the gate that the street runs through.
    { const b = box(-15.4, 0.4, -28.2, -0.7), f = sides(b), w = f[NESW.w], a = sides(box(-9.6, 0.4, -35.4, 6.8)); facade(k, w, { ...o, y0: 19, y1: 25.2, n: 7, rows: [{ y0: 20.4, y1: 23.6, w: 1, arch: true, across: 1, deep: 0.6 }], bands: [[19.6, 20, 0.15], [24.2, 24.7, 0.2]] }); for (const i of [0, 2]) facade(k, a[i], { ...o, y0: SOIL, y1: 25, n: 2, rows: [low, main, upper], bands: base }); k.mould(TRIM, w, -w.long / 2, w.long / 2, [[0, 24.6], [0.5, 25.1], [0.5, 25.4], [-0.2, 25.6]]); ridge(k, SLATE, WALL, [-15.4, 0.4, -35.4, 6.8], 25.4, 32.4, "y", { at: -9 }); const g = sides(box(-9.05, -8.95, -28, -1))[NESW.w]; k.row(IRON, g, -g.long / 2, g.long / 2, 1, 0.08, 32.3, 33.3, -0.04, 0.04); s.quad(ROOF, w.at(-4.5, 27, -1.4), w.at(4.5, 27, -1.4), w.at(4.5, 30.8, -4.8), w.at(-4.5, 30.8, -4.8)); for (const u of [-10, -6.6, 6.6, 10]) dormer(k, w, u, 26.4, { ...o, roof: SLATE, w: 1.2, h: 1.3, d: -0.8, back: 1.6, tip: 1 }); }
    { const b = box(-26, -15.4, -24.2, -3.8), f = sides(b), w = f[NESW.w], dark = "stone #3b3530", arch = (u, r, y1) => hole(u, r * 2, SOIL, y1, { arch: true, deep: 5, side: "stone #b8a57e", fill: (h, d) => k.pane(dark, w, h.u0, h.u1, h.y0, h.y1, d) }), holes = [arch(0, 3.3, 7.4), arch(-6.3, 1.5, 4.4), arch(6.3, 1.5, 4.4)], rest = { ...o, y0: SOIL, y1: 19.4 };
      k.wall(WALL, w, -w.long / 2, w.long / 2, SOIL, 19.4, 0, [...holes, ...[-6.8, 6.8].map((u) => hole(u, 2.6, 11, 15.6, { arch: true, deep: 0.3, fill: (h, d) => k.pane("stone #c4ad7f", w, h.u0, h.u1, h.y0, h.y1, d) }))]);
      for (const [u, r, t] of [[0, 3.3, 4.1], [-6.3, 1.5, 2.9], [6.3, 1.5, 2.9]]) k.hoop(TRIM, w, [u, t], [[r + 0.7, 0], [r + 0.7, 0.18], [r, 0.18], [r, 0]], 16, 0, 0.5);
      k.block("paint #6d5948", w, -3.2, 3.2, 10.8, 17.2, 0, 0.12); k.block(TRIM, w, -3.6, 3.6, 10.4, 10.8, 0, 0.2); k.block(TRIM, w, -3.6, 3.6, 17.2, 17.7, 0, 0.2);
      for (const y of [8.4, 9.6, 18]) band(k, TRIM, w, -w.long / 2, w.long / 2, y, y + 0.4, 0.14, holes); for (const u of [-9.9, -3.9, 3.9, 9.9]) k.block(TRIM, w, u - 0.35, u + 0.35, 8.8, 18.4, 0, 0.3);
      for (const i of [0, 2]) facade(k, f[i], { ...rest, n: 2, rows: [low, main, { ...upper, y1: 16.6 }], bands: base.filter(([a]) => a < 16) }); k.ledge(TRIM, b, [[0, 18.8], [0.4, 19.2], [0.4, 19.6], [-0.3, 19.8]]); k.lid("lead #7f868a", b, 19.7); for (const f_ of sides(grow(b, -0.3))) k.row(TRIM, f_, -f_.long / 2, f_.long / 2, 1.3, 0.7, 19.7, 20.7, -0.3, 0); }
    // The corner pavilions on the street.
    for (const [y0, y1, far] of [[35.2, 53.6, NESW.n], [-82, -63.8, NESW.s]]) {
      const b = box(30, 49.8, y0, y1), f = sides(b); f.forEach((q, i) => facade(k, q, { ...o, y0: SOIL, y1: 25.4, n: i === NESW.e ? 3 : 4, corners: true, rows: [low, main, { ...upper, y1: 16.8 }, { y0: 19.6, y1: 23.2, w: 1.7, across: 2, quoins: true }], bands: [...base, [18.2, 18.7, 0.16], ...stripes(20.8, 22.2)] }));
      k.ledge(TRIM, b, [[0, 24.4], [0.3, 24.7], [0.3, 25.1], [0.7, 25.5], [-0.2, 25.8]]); const c = (y0 + y1) / 2, deck = grow(b, -7); slope(k, SLATE, b, [[-0.5, 25.6], [2.4, 31], [7, 39]]); cresting(k, deck, 39, 1.2, 0.8); for (const [x, y] of deck) k.turned(IRON, x, y, [[0.12, 39], [0.09, 41.6], [0.22, 41.9], [0.02, 43.4]], 6);
      for (const q of f) for (const u of q.long > 19 ? [-6, 0, 6] : [-5, 0, 5]) dormer(k, q, u, 26, { ...o, roof: SLATE, w: 2, h: 2.4, d: -0.3, back: 2.4, tip: 1.6 }); if (far === undefined) continue;
      for (const u of [-3.4, 3.4]) k.block(TRIM, f[far], u - 0.8, u + 0.8, 26, 37, -6, -4.8);
    }
    // The middle of the front: the passage under it, tall windows, and a gable with Victory on top.
    { const b = box(43, 54, -23.8, -4.4), f = sides(b)[NESW.e], dark = "stone #3b3530", big = { y0: 9.4, y1: 20.4, w: 4.6, arch: true, down: 6, across: 4, deep: 0.5, frame: 0.5 }, gates = [-5, 0, 5].map((u) => hole(u, 3.9, SOIL, 4.9, { arch: true, deep: 5, side: "stone #b8a57e", fill: (h, d) => k.pane(dark, f, h.u0, h.u1, h.y0, h.y1, d) }));
      k.wall(WALL, f, -f.long / 2, f.long / 2, SOIL, 8.4, 0, gates); for (const g of gates) k.hoop(TRIM, f, [(g.u0 + g.u1) / 2, 2.95], [[2.45, 0], [2.45, 0.16], [1.95, 0.16], [1.95, 0]], 14, 0, 0.5); k.block("stone #bda57a", f, -7.4, 7.4, 5.8, 7.6, 0, 0.16); band(k, TRIM, f, -f.long / 2, f.long / 2, 7.9, 8.4, 0.22);
      facade(k, f, { ...o, y0: 8.4, y1: 25, rows: [{ ...big, at: [0] }, { y0: 9.4, y1: 14.8, w: 2.2, at: [-7, 7], quoins: true, down: 4 }], bands: [[8.8, 9.1, 0.12], [21.8, 22.2, 0.16], [23.8, 24.3, 0.2], ...stripes(11, 13, 15.2, 17, 19)] }); for (const u of [-7, 7]) k.block("stone #bda57a", f, u - 1.4, u + 1.4, 16.8, 20.4, 0, 0.2); for (const u of [-4.2, 4.2]) k.block(TRIM, f, u - 0.35, u + 0.35, 8.4, 24.6, 0, 0.35);
      k.mould(TRIM, f, -f.long / 2, f.long / 2, [[0, 24.6], [0.6, 25.2], [0.6, 25.5], [-0.2, 25.7]]); ridge(k, SLATE, WALL, [43, 54, -23.8, -4.4], 25.4, 34.4, "y"); ridge(k, SLATE, WALL, [48, 54, -18.4, -9.8], 25.6, 34.6, "x"); const g = sides(box(48.45, 48.55, -23, -5))[NESW.e]; k.row(IRON, g, -g.long / 2, g.long / 2, 0.9, 0.08, 34.3, 35.4, -0.04, 0.04);
      gable(k, f, 0, 9, 25.4, 9.6, { ...o, wall: "stone #c0a877", steps: 5, top: 1 }); for (let i = -2; i <= 2; i++) k.pane(GLASS, f, i * 1.1 - 0.35, i * 1.1 + 0.35, 27.4, 29.8 + (2 - abs(i)) * 0.7, 0.17); const [x, , z] = f.at(0, 0, -0.3); figure(k, "copper #6fa08c", x, -z, 35.6, 3); for (const e of [-1, 1]) k.slab("copper #6fa08c", f, [[e * 0.1, 37], [e * 1, 38.8], [e * 0.3, 38.2]], -0.5, -0.35); }
    // The towers, 11.4 m wide, with steep roofs in two steps, a lantern and a long point.
    for (const [y0, y1, dial] of [[-35.1, -23.7, true], [-4.5, 6.9, false]]) {
      const b = box(43.2, 54.7, y0, y1), f = sides(b), [x, y] = [48.95, (y0 + y1) / 2], eave = 32.8;
      f.forEach((q, i) => facade(k, q, { ...o, y0: SOIL, y1: eave, corners: true, rows: i === NESW.e ? [{ y0: SOIL + 0.4, y1: 3.8, at: [0], w: 3, down: 2, across: 2, bars: "paint #4b3a2c" }, { y0: 9.4, y1: 20.4, at: [0], w: 5.2, arch: true, down: 6, across: 4, deep: 0.55, frame: 0.6 }, { y0: 27.2, y1: 30.8, w: 1.6, n: 3, arch: true, across: 2 }] : [{ y0: 27.2, y1: 30.8, w: 1.6, n: 3, arch: true, across: 2 }, ...(i === NESW.w ? [] : [{ y0: 9.4, y1: 14, at: [2.6], w: 1.8, quoins: true }])], bands: [[7.8, 8.4, 0.25], [21.9, 22.4, 0.2], [25.9, 26.3, 0.16], [31.4, 31.8, 0.18], ...stripes(1.6, 3.2, 5, 11, 13, 15, 17, 19, 28.4)] }));
      for (const q of f) { for (let i = -2; i <= 2; i++) k.block("stone #bda57a", q, i * 1.95 - 0.8, i * 1.95 + 0.8, 23, 25.5, 0, 0.12); k.row(TRIM, q, -q.long / 2, q.long / 2, 0.9, 0.45, 31.8, 32.4, 0, 0.35); }
      k.block("metal #3d5a4c", f[NESW.e], -4, 4, 4.4, 4.7, 0, 2.6); k.ledge(TRIM, b, [[0, 32.3], [0.55, 32.6], [0.55, 33], [-0.2, 33.2]]);
      slope(k, SLATE, b, [[-0.4, 33], [1.1, 36.4], [3.15, 46.4]]); const deck = grow(b, -3.0); k.ledge("lead #6b7176", deck, [[0, 46.2], [0.35, 46.5], [0.35, 46.8], [0, 47]]); cresting(k, grow(b, -2.9), 46.8, 1.1, 0.55);
      for (const [px, py] of grow(b, 0.1)) k.turned("lead #6b7176", px, py, [[0.45, 33], [0.45, 34.4], [0.2, 34.8], [0.12, 37], [0.02, 38.2]], 8);
      for (const q of f) { dormer(k, q, 0, 34, { ...o, wall: "stone #b99b5c", roof: SLATE, w: 3.4, h: 3.6, d: -0.6, back: 3, tip: 2.4 }); if (dial) { k.block("stone #b99b5c", q, -1.6, 1.6, 34, 37.4, -0.6, -0.5); clock(k, q, 0, 35.8, 1.35, -0.48); } for (const [u, h] of [[-1.6, 40.6], [1.6, 40.6], [0, 43]]) { const d = -(h - 36.4) * 0.205 - 1; dormer(k, q, u * 0.8, h, { ...o, wall: SLATE, trim: "lead #7c8286", roof: SLATE, w: 0.7, h: 0.8, d, back: 0.7, tip: 0.9 }); } }
      // The lantern: open arches under a pointed roof.
      const m = "lead #666c71"; for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) k.square(m, x + dx * 1.75, y + dy * 1.75, [[0.3, 46.8], [0.3, 50.2]]); k.square("metal #24282b", x, y, [[1.2, 46.8], [1.2, 50.2]]); k.square(m, x, y, [[2.2, 50], [2.5, 50.3], [2.5, 50.6], [1.5, 52.6], [0.95, 54.6], [0.5, 56.6], [0.12, 58.6], [0.06, 61.6]]); for (const [dx, dy] of [[-1, 0], [1, 0], [0, 1], [0, -1]]) k.square(m, x + dx * 1.9, y + dy * 1.9, [[0.4, 50.4], [0.4, 51.4], [0.02, 53]]); ball(k, GOLD, x, y, 58.8, 0.28); s.bar(GOLD, [x - 0.5, 60.4, -y], [x + 0.5, 60.4, -y], 0.1);
      // The range behind it.
      const r = [30.2, 43.4, y0, y1]; for (const i of [0, 2]) facade(k, sides(box(...r))[i], { ...o, y0: 18, y1: 26.6, n: 3, rows: [{ y0: 21, y1: 24.6, w: 1.6, arch: true }], bands: [[19.6, 20, 0.12], [25.6, 26, 0.16]] }); facade(k, sides(box(...r))[NESW.w], { ...o, y0: 18, y1: 26.6, n: 3, rows: [{ y0: 21, y1: 24.6, w: 1.6, arch: true }] }); ridge(k, SLATE, WALL, r, 26.6, 34, "x");
    }
    // The old drawing school at the west corner, and the pavilion in its pond, are plainer.
    const annex = (r, eave, top, along, hip) => { const b = box(...r); for (const q of sides(b)) facade(k, q, { ...o, y0: SOIL, y1: eave, n: max(1, near(q.long / 3.6)), rows: [{ y0: 1.4, y1: 4.2, w: 1.5 }, ...(eave > 9 ? [{ y0: 6, y1: 9, w: 1.5 }] : [])], bands: [[5, 5.3, 0.1], [eave - 0.5, eave, 0.25]] }); ridge(k, SLATE, WALL, r, eave, top, along, { hip, over: 0.3 }); };
    annex([-59.4, -45, 36.5, 49.5], 11.4, 16.4, "y", [3, 3]); annex([-59, -49.4, 49.5, 54.8], 12, 17.6, "x", [0, 0]); annex([-65, -58.4, 29.4, 39.2], 11.2, 17.8, "y", [3, 3]); annex([-58.4, -42.6, 30.8, 36.6], 11, 14, "x", [0, 0]); annex([-42.6, -34, 31, 38.6], 7, 10.6, "x", [0, 0]);
    { const b = box(-34, -10.6, 31.6, 34); for (const q of sides(b)) k.pane("stone #b9b2a4", q, -q.long / 2, q.long / 2, SOIL, 7.8, 0); k.lid("lead #8a9094", b, 7.8); }
    return save(k, "rijksmuseum", "Rijksmuseum", "w431070185", [52.35998, 4.88495], 50, "Its plan and roofs follow 3DBAG, and the points of its towers AHN4, which measures them at 62.1 and 61.2 m. Windows, stone bands, reliefs and colors are estimated from openly licensed photos. The Asian Pavilion of 2013 stays out, because its architects' rights still run.");
  },

  // x runs north along the front on Dam, which faces -y.
  async paleis() {
    const k = masonry(), { s } = k, WALL = "ashlar #a99a7e", TRIM = "stone #b5a78b", ROOF = "slate #605f5e", SOIL = -0.3, EAVE = 25, o = { wall: WALL, trim: TRIM };
    const rows = [{ y0: 0.9, y1: 2.9, w: 1.35, down: 2, across: 3, bars: "metal #4a4a48" }, { y0: 5.6, y1: 9.6, w: 1.5, down: 4 }, { y0: 11, y1: 12.9, w: 1.5, down: 2 }, { y0: 15.9, y1: 19.7, w: 1.5, down: 4 }, { y0: 21, y1: 22.7, w: 1.5, down: 2 }];
    const front = (f, n, u0 = -f.long / 2, u1 = f.long / 2, first = rows[0]) => {
      facade(k, f, { ...o, y0: SOIL, y1: EAVE - 1.4, u0, u1, n, rows: [first, ...rows.slice(1)], bands: [[3.7, 4.2, 0.28], [4.2, 4.6, 0.2], [13.4, 14.1, 0.16], [14.1, 14.6, 0.45], [14.6, 15, 0.2]] });
      const w = (u1 - u0) / n; for (let i = 0; i <= n; i++) { const u = min(u1 - 0.42, max(u0 + 0.42, u0 + w * i)); for (const [a, b] of [[4.6, 13.4], [15, 23.4]]) { k.block(TRIM, f, u - 0.38, u + 0.38, a, b - 0.9, 0, 0.24); k.block(TRIM, f, u - 0.52, u + 0.52, b - 0.9, b, 0, 0.36); k.block(TRIM, f, u - 0.48, u + 0.48, a, a + 0.4, 0, 0.32); } }
      // Garlands between the two rows of windows.
      for (let i = 0; i < n; i++) { const u = u0 + w * (i + 0.5); for (const y of [10.35, 20.4]) k.block(TRIM, f, u - 0.6, u + 0.6, y - 0.18, y + 0.2, 0, 0.16); }
      k.mould(TRIM, f, u0, u1, [[0, 23.4], [0.18, 23.6], [0.18, 24.1], [0.4, 24.2], [0.9, 24.7], [0.9, 25], [-0.4, 25.3]]); k.row(TRIM, f, u0, u1, 0.75, 0.32, 24.15, 24.6, 0.2, 0.75);
    };
    const wing = (r, [sd, ed, nd, wd]) => sides(box(...r)).forEach((f, i) => { const n = [sd, ed, nd, wd][i]; if (n) front(f, n); });
    // Corner pavilions, the wings between them, and the raised middles of both fronts.
    const corners = [[-38.7, -26.9, -27.4, -15.5], [29.4, 41.3, -27.4, -15.5], [-38.7, -26.9, 18, 30], [29.4, 41.3, 18, 30]];
    corners.forEach((r, i) => wing(r, [3, 3, 3, 3])); wing([-26.9, -11.4, -26.4, -16], [5, 0, 0, 0]); wing([13.9, 29.4, -26.4, -16], [5, 0, 0, 0]); wing([-26.9, -11.4, 18.5, 28.9], [0, 0, 5, 0]); wing([13.9, 29.4, 18.5, 28.9], [0, 0, 5, 0]);
    wing([-37.6, -27.2, -15.5, 18], [0, 0, 0, 9]); wing([30, 40.2, -15.5, 18], [0, 9, 0, 0]);
    const gate = { y0: 0.1, y1: 3.1, w: 1.5, arch: true, down: 2, bars: "paint #4b3d30" };
    for (const [r, i] of [[[-11.4, 13.9, -31.2, -24], NESW.s], [[-11.4, 13.9, 26, 33.8], NESW.n]]) { const f = sides(box(...r)); front(f[i], 7, undefined, undefined, gate); for (const j of [1, 3]) front(f[j], 1); }
    // Roofs: a low slope to a narrow deck, hipped at the corners.
    const long = (r, along) => { const b = box(...r), h = (along === "x" ? r[3] - r[2] : r[1] - r[0]) / 2; ridge(k, ROOF, WALL, r, EAVE + 0.2, 32.3, along, { over: -0.1 }); return h; };
    long([-30, 32, -26.4, -16.2], "x"); long([-30, 32, 18.5, 28.8], "x"); long([-37.7, -27.2, -22, 24], "y"); long([30, 40.2, -22, 24], "y"); for (const r of corners) { const b = box(...r); slope(k, ROOF, b, [[-0.1, EAVE + 0.2], [5.4, 33.9]]); const x = (r[0] + r[1]) / 2, y = (r[2] + r[3]) / 2; k.square(TRIM, x, y, [[0.6, 33.6], [0.6, 34.9], [0.8, 35.1]]); k.turned("copper #5f7a70", x, y, [[0.7, 35.1], [0.95, 36], [0.5, 37], [0.6, 37.5], [0.1, 38.2]], 8); }
    for (const r of [[-11.4, 13.9, -31.2, -18], [-11.4, 13.9, 22, 33.8]]) ridge(k, ROOF, WALL, r, EAVE + 0.2, 32.4, "y");
    // The two pediments, full of carved figures, with bronze ones on their corners.
    for (const [f, atlas] of [[sides(box(-11.4, 13.9, -31.2, 0))[NESW.s], false], [sides(box(-11.4, 13.9, 0, 33.8))[NESW.n], true]]) {
      const e = f.long / 2 + 0.6; k.slab("stone #cfc3a8", f, [[-e + 0.8, 25.2], [e - 0.8, 25.2], [0, 32.2]], -0.8, 0.1); for (const q of [-1, 1]) k.slab(TRIM, f, q > 0 ? [[e, 25.1], [e, 25.9], [0, 33.3], [0, 32.4]] : [[0, 32.4], [0, 33.3], [-e, 25.9], [-e, 25.1]], -0.9, 0.85);
      let seed = 7; const roll = () => ((seed = (seed * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 46; i++) { const u = (roll() * 2 - 1) * (e - 3), high = (1 - abs(u) / e) * 7 - 1.3; if (high < 0.7) continue; const y = 25.5 + roll() * (high - 0.6), a = 0.35 + roll() * 0.4, t = a * (1 + roll()); k.block("stone #d6cbb2", f, u - a / 2, u + a / 2, y, min(y + t, 25.4 + high), 0.1, 0.32 + roll() * 0.3); }
      const put = (u, y, t) => { const [x, , z] = f.at(u, 0, -0.4); k.square(TRIM, x, -z, [[0.6, y - 0.4], [0.6, y + 0.5]]); figure(k, "copper #4f7468", x, -z, y + 0.5, t); return [x, -z]; }; put(-e + 0.8, 25.9, 3.4); put(e - 0.8, 25.9, 3.4); const [x, n] = put(0, 33, atlas ? 3.2 : 3.6); if (atlas) ball(k, "copper #5b8273", x, n, 38.3, 1.75);
    }
    // Chimneys along the ridges.
    for (const [x, y] of [[-29, 23.8], [-13, 23.8], [13.5, 23.8], [31, 23.8], [-27.8, -21.4], [-12.8, -21.4], [15.4, -21.4], [30.6, -21.4], [-32.7, 8], [35.3, 8], [-32.7, -6], [35.3, -9]]) k.square(TRIM, x, y, [[0.75, 30], [0.75, 34.4], [0.95, 34.7], [0.95, 35.2], [0.7, 35.3]]);
    for (const [r, i, n] of [[[-26.9, 29.4, -26.4, 0], 0, 0], [[-37.6, 40.2, -15.5, 18], 1, 1], [[-26.9, 29.4, 0, 28.9], 2, 0], [[-37.6, 40.2, -15.5, 18], 3, 1]]) { const f = sides(box(...r))[i]; for (const u of n ? [-12, -4, 4, 12] : [-24, -18.5, 18.5, 24]) dormer(k, f, u, 26.6, { ...o, roof: ROOF, w: 1.5, h: 1.7, d: -1.4, back: 1.8, tip: 0.7 }); }
    for (const r of corners) sides(box(...r)).forEach((f, i) => { if ((r[2] < 0) === (i === 0) && i % 2 === 0 || (r[0] < 0 ? i === 3 : i === 1)) dormer(k, f, 0, 26.6, { ...o, roof: ROOF, w: 1.5, h: 1.7, d: -1.2, back: 1.6, tip: 0.7 }); });
    // The Citizens' Hall between the two courts, and the galleries around them.
    const hall = box(-8.4, 10.7, -16.4, 18.6); for (const i of [1, 3]) facade(k, sides(hall)[i], { ...o, y0: 15, y1: 26.2, n: 7, rows: [{ y0: 17.4, y1: 21.4, w: 1.6 }, { y0: 22.6, y1: 24.6, w: 1.6, down: 2 }], bands: [[25.2, 26, 0.3]] }); k.s.skin(ROOF, [[-8.6, 11, 26], [-4.2, 6.9, 33.3], [-0.6, 4.8, 34.2]].map(([a, b, y]) => lift(box(a, b, -16.4, 20), y))); 
    for (const [a, b, c, d] of [[-27.2, -8.4, -20.5, -8.4], [10.7, 30, 10.7, 22.3]]) { const court = box(c, d, -9.2, 11.1), rim = box(a, b, -16.2, 18.5); k.s.skin("lead #84898c", [lift(court, 16.2), lift(box(max(a, c - 6.5), min(b, d + 6.5), -16.2, 18.5), 20.8)], { cap: false }); const inside = court.map((_, i) => court[(4 - i) % 4]); for (const f of sides(inside)) facade(k, f, { ...o, y0: SOIL, y1: 16.2, n: max(3, near(f.long / 3.4)), rows: [{ y0: 1, y1: 3.6, w: 1.5 }, { y0: 5.6, y1: 9.6, w: 1.5 }, { y0: 11, y1: 14, w: 1.5 }] }); k.lid("stone #8f887a", court, 0.02); const outer = box(a, b, -16.2, 18.5).map((_, i, l) => l[(4 - i) % 4]); for (const f of sides(outer)) k.pane(WALL, f, -f.long / 2, f.long / 2, 16, 25.6, 0); void rim; }
    // The dome on its eight-sided drum, from the scan: 11 m wide, 51.3 m to the top of the dome and 59.5 m to the ship on it.
    const [x, y] = [1.4, -21.9], DARK = "stone #8d8068", eight = (r, h) => Array.from({ length: 8 }, (_, i) => { const a = ((i + 0.5) / 8) * 2 * PI; return [x + r * cos(a), h, -(y + r * sin(a))]; });
    k.square(DARK, x, y, [[5.7, 24], [5.7, 34], [6.1, 34.3], [6.1, 34.8], [5.6, 35]]); s.skin(DARK, [[5.7, 34.8], [5.7, 37.2], [5.95, 37.4], [5.95, 37.8], [5.3, 38]].map(([r, h]) => eight(r, h)));
    const drum = eight(5.2, 0).map(([a, , b]) => [a, -b]); for (const f of sides(drum)) { k.wall(DARK, f, -f.long / 2, f.long / 2, 37.8, 45, 0, [hole(0, 2.1, 38.9, 43.8, { arch: true, deep: 0.9, fill: (h, d) => { k.pane("metal #2a2c2b", f, h.u0, h.u1, h.y0, h.y1, d); } })]); for (const e of [-1, 1]) { const [px, , pz] = f.at((e * f.long) / 2 - e * 0.32, 0, 0.25); k.turned(TRIM, px, -pz, [[0.36, 37.9], [0.3, 38.3], [0.26, 43.8], [0.4, 44.4]], 8); } for (let i = -2; i <= 2; i++) k.block(TRIM, f, i * 0.42 - 0.08, i * 0.42 + 0.08, 38.9, 39.8, -0.35, -0.2); }
    s.skin(TRIM, [[5.25, 44.3], [5.7, 44.6], [5.7, 45.1], [6.15, 45.6], [6.15, 46], [5.1, 46.3]].map(([r, h]) => eight(r, h))); clock(k, sides(drum)[5] ?? sides(drum)[0], 0, 45.3, 0.01, 0);
    k.turned("copper #7f9a92", x, y, [[4.95, 46.2], [4.9, 46.9], [4.55, 48.2], [3.9, 49.4], [2.9, 50.5], [1.7, 51.2], [1.1, 51.4]], 24); for (let i = 0; i < 16; i++) { const a = (i / 16) * 2 * PI, p = [[4.98, 46.6], [4.6, 48.2], [3.95, 49.45], [2.95, 50.55], [1.75, 51.25]].map(([r, h]) => [x + r * cos(a), h, -(y + r * sin(a))]); for (let j = 0; j < 4; j++) s.bar("copper #6b877e", p[j], p[j + 1], 0.14); }
    k.turned("copper #7f9a92", x, y, [[1.35, 51.2], [1.35, 51.7], [1, 51.8]], 12); for (let i = 0; i < 6; i++) { const a = (i / 6) * 2 * PI; k.turned("copper #6b877e", x + 0.85 * cos(a), y + 0.85 * sin(a), [[0.13, 51.7], [0.11, 53.8]], 6); } k.turned("copper #7f9a92", x, y, [[1, 53.7], [1.2, 53.9], [1.1, 54.2], [0.7, 54.9], [0.2, 55.4], [0.09, 56], [0.07, 58.2]], 12); ball(k, GOLD, x, y, 56.4, 0.26);
    s.bar(GOLD, [x, 57.4, -y], [x, 59.5, -y], 0.09); s.bar(GOLD, [x - 0.8, 57.9, -y], [x + 0.8, 57.9, -y], 0.22, 0.3); for (const [e, h] of [[-0.4, 0.9], [0.4, 1]]) s.bar(GOLD, [x + e, 58, -y], [x + e, 58 + h, -y], 0.5, 0.05);
    return save(k, "royal-palace", "Royal Palace of Amsterdam", "r3580875", [52.37314, 4.89136], 88, "Its plan, roofs and dome follow 3DBAG, and the ship on the dome AHN4, which measures it at 59.5 m. Windows, flat columns, chimneys and statues are estimated from openly licensed photos, and the carving in the pediments is only suggested.");
  },

  // x runs north, y along the church from the choir to the tower.
  async wester() {
    const k = masonry(), { s } = k, WALL = "brick #855343", TRIM = "stone #d8cbb0", SAND = "ashlar #8a7a62", ROOF = "slate #525150", LEAD = "lead #8d9294", DARK = "lead #55585a", SOIL = -0.3, o = { wall: WALL, trim: TRIM };
    const tall = { w: 3.2, arch: true, across: 4, down: 8, deep: 0.45, frame: 0.45, quoins: true };
    // The nave and the two crossing roofs of the same shape as it.
    const nave = [-6.5, 6.5, -8.4, 40.6]; ridge(k, ROOF, WALL, nave, 23.2, 35.8, "y"); for (const i of [1, 3]) facade(k, sides(box(...nave))[i], { ...o, y0: 15, y1: 23.2, u0: -24, u1: 24, rows: [{ ...tall, y0: 17.6, y1: 22, w: 2.6, down: 4, at: [-19, -4, 4, 19].map((u) => (i === 1 ? u : -u)) }], bands: [[22.5, 23.2, 0.3]] });
    for (const [y0, y1] of [[-0.6, 9.4], [23.4, 33.4]]) {
      const r = [-15.3, 15.3, y0, y1], b = box(...r), f = sides(b); ridge(k, ROOF, WALL, r, 23, 32.4, "x"); for (const i of [0, 2]) for (const [u0, u1] of [[-15.3, -6.5], [6.5, 15.3]]) facade(k, f[i], { ...o, y0: 15, y1: 23, u0, u1, bands: [[22.3, 23, 0.3]] });
      for (const i of [1, 3]) { const q = f[i]; facade(k, q, { ...o, y0: SOIL, y1: 23, rows: [{ ...tall, y0: 5.6, y1: 21, w: 3.8, down: 14, at: [0] }], bands: [[3.8, 4.2, 0.2]] }); for (const u of [-3.9, 3.9]) { k.block(TRIM, q, u - 0.75, u + 0.75, SOIL, 4.6, 0, 1.1); const [px, , pz] = q.at(u, 0, 0.6); k.turned(TRIM, px, -pz, [[0.6, 4.6], [0.55, 5.2], [0.48, 16], [0.7, 16.8], [0.7, 17.2]], 12); k.block(TRIM, q, u - 0.8, u + 0.8, 17.2, 18.6, 0, 1.2); k.block(TRIM, q, u - 0.6, u + 0.6, 18.6, 21.4, 0, 0.8); k.block(TRIM, q, u - 0.8, u + 0.8, 21.4, 22, 0, 1); k.turned(TRIM, px, -pz, [[0.4, 22], [0.5, 22.6], [0.2, 23.2], [0.3, 23.7], [0.04, 24.3]], 8); }
        gable(k, q, 0, 9.9, 23, 9.8, { ...o, top: 0.6 }); k.slab(TRIM, q, [[-1.7, 32], [1.7, 32], [0, 33.4]], -0.7, 0.45); for (const e of [-1, 1]) for (const [u, y] of [[4.6, 23.6], [3.4, 26]]) k.hoop(TRIM, q, [e * u, y], [[0.7, 0.05], [0.7, 0.35], [0.2, 0.35], [0.2, 0.05]], 12); }
    }
    // Low aisles between them.
    for (const [y0, y1] of [[-7.2, -0.6], [9.4, 23.4], [33.4, 40.8]]) for (const [x0, x1, i] of [[-14.9, -6.5, 3], [6.5, 14.9, 1]]) { const r = [x0, x1, y0, y1], f = sides(box(...r)); facade(k, f[i], { ...o, y0: SOIL, y1: 13, n: max(1, near((y1 - y0) / 6.2)), rows: [{ ...tall, y0: 4.6, y1: 11.6, down: 6 }], bands: [[3.4, 3.8, 0.2], [12.3, 13, 0.35]] }); for (const j of [0, 2]) facade(k, f[j], { ...o, y0: SOIL, y1: 13, bands: [[12.3, 13, 0.35]] }); const x = i === 1 ? x1 : x0, d = i === 1 ? -1 : 1; k.slab(ROOF, f[i], [[-f[i].long / 2, 13], [f[i].long / 2, 13], [f[i].long / 2, 13.1], [-f[i].long / 2, 13.1]], -0.4, 0.4); k.s.skin(ROOF, [box(x0, x1, y0, y1), box(min(x + d * 1.9, i === 1 ? x0 : x1), max(x + d * 1.9, i === 1 ? x0 : x1), y0, y1)].map((p, n) => lift(p, n ? 16.6 : 13.1))); }
    { const e = sides(box(-6.5, 6.5, -8.4, 0))[0]; facade(k, e, { ...o, y0: SOIL, y1: 23.2, rows: [{ ...tall, y0: 6, y1: 20.6, w: 4, down: 13, at: [0] }], bands: [[3.8, 4.2, 0.2], [22.5, 23.2, 0.3]] }); gable(k, e, 0, 12.8, 23.2, 12.6, { ...o, top: 0.8 }); for (const u of [-5.8, 5.8]) k.block(TRIM, e, u - 0.6, u + 0.6, SOIL, 22, 0, 1.4); const w = sides(box(-6.5, 6.5, 0, 40.6))[2]; k.slab(WALL, w, [[-6.5, 15], [6.5, 15], [6.5, 23.2], [0, 35.7], [-6.5, 23.2]], -0.4, 0); }
    // The tower. Its lower half is brick, then a stage of sandstone and two of wood under lead. Widths and steps are from photos and the scan together.
    const [x, y] = [-0.3, 45.8], sq = (w) => box(x - w / 2, x + w / 2, y - w / 2, y + w / 2), posts = (w, y0, y1, r, m) => { for (const [a, b] of sq(w)) k.turned(m, a, b, [[r * 1.3, y0], [r * 1.3, y0 + 0.4], [r, y0 + 0.6], [r * 0.88, y1 - 0.9], [r * 1.35, y1 - 0.2], [r * 1.35, y1]], 10); }, rail = (w, y0, m) => { for (const f of sides(sq(w))) { k.block(m, f, -w / 2, w / 2, y0, y0 + 0.25, -0.35, 0); k.row(m, f, -w / 2, w / 2, 0.5, 0.24, y0 + 0.25, y0 + 1.15, -0.28, -0.05); k.block(m, f, -w / 2, w / 2, y0 + 1.15, y0 + 1.4, -0.38, 0.03); } for (const [a, b] of sq(w - 0.4)) { k.square(m, a, b, [[0.35, y0], [0.35, y0 + 1.6]]); ball(k, m, a, b, y0 + 1.95, 0.32); } };
    const BASE = sq(10.6); for (const f of sides(BASE)) { facade(k, f, { ...o, trim: SAND, y0: SOIL, y1: 40.6, rows: [{ y0: 30, y1: 38.4, w: 1.4, at: [-1.4, 1.4], arch: true, across: 1, down: 6, deep: 0.8, bars: "paint #4a4238" }, { y0: 7, y1: 12, w: 2, at: [0], arch: true, down: 5 }], bands: [[3.8, 4.3, 0.25], [18, 18.6, 0.3], [27.8, 28.2, 0.2]] }); for (const u of [-3, 3]) k.block(SAND, f, u - 0.5, u + 0.5, 18.6, 40.4, 0, 0.35); k.block(SAND, f, -5.3, -4.7, SOIL, 40.4, 0, 0.12); k.block(SAND, f, 4.7, 5.3, SOIL, 40.4, 0, 0.12); }
    k.ledge(SAND, BASE, [[0, 40.2], [0.35, 40.6], [0.35, 41], [0.9, 41.5], [0.9, 41.9], [-1.5, 42]]); k.lid(SAND, sq(10), 41.95); rail(11.6, 41.9, SAND);
    const TWO = sq(7.7); for (const f of sides(TWO)) { k.wall(SAND, f, -f.long / 2, f.long / 2, 41.9, 54, 0, [hole(0, 3.9, 44.4, 51.6, { arch: true, deep: 0.45, fill: (h, d) => k.pane("ashlar #a8946f", f, h.u0, h.u1, h.y0, h.y1, d) })]);
      // The city's arms: three crosses on red and black, under a blue crown.
      k.slab("paint #3f86b5", f, [[-1.05, 47.4], [-0.7, 46.4], [0, 45.7], [0.7, 46.4], [1.05, 47.4], [1, 49.4], [-1, 49.4]], -0.4, -0.2); k.block("paint #a93a2c", f, -0.62, 0.62, 46.6, 49.2, -0.2, -0.12); k.block("paint #1d1c1c", f, -0.24, 0.24, 46.6, 49.2, -0.12, -0.08); for (const yy of [47.1, 47.9, 48.7]) for (const e of [-1, 1]) s.bar("paint #ece6d6", f.at(-0.2, yy - 0.2 * e, -0.05), f.at(0.2, yy + 0.2 * e, -0.05), 0.08, 0.04); k.block(GOLD, f, -0.7, 0.7, 49.4, 49.8, -0.35, -0.05); k.slab("paint #3f86b5", f, [[-0.62, 49.8], [0.62, 49.8], [0.5, 50.5], [0, 50.9], [-0.5, 50.5]], -0.35, -0.1); }
    posts(7.9, 42, 53.2, 0.62, SAND); k.ledge(SAND, sq(9), [[-0.7, 53], [0, 53.2], [0, 54], [0.75, 54.7], [0.75, 55.2], [-1.8, 55.4]]); k.lid(LEAD, sq(8), 55.35); for (const [a, b] of sq(9.2)) k.turned("paint #4a92c4", a, b, [[0.3, 55.2], [0.3, 55.5], [0.6, 56.1], [0.62, 56.7], [0.3, 57.2], [0.42, 57.5], [0.06, 58]], 10), ball(k, GOLD, a, b, 58.15, 0.16);
    const stage = (w, y0, y1, m, open, clockAt) => { for (const f of sides(sq(w))) { const r = w * 0.3; k.wall(m, f, -w / 2, w / 2, y0, y1, 0, [hole(-r * 0.62, r * 0.95, open[0], open[1], { arch: true, deep: 0.6, fill: (h, d) => k.pane("metal #23262a", f, h.u0, h.u1, h.y0, h.y1, d) }), hole(r * 0.62, r * 0.95, open[0], open[1], { arch: true, deep: 0.6, fill: (h, d) => k.pane("metal #23262a", f, h.u0, h.u1, h.y0, h.y1, d) })]); if (clockAt) { k.block(LEAD, f, -1.75, 1.75, y0, clockAt + 1.6, 0, 0.45); k.slab(LEAD, f, [[-1.95, clockAt + 1.6], [1.95, clockAt + 1.6], [0, clockAt + 2.5]], 0, 0.55); clock(k, f, 0, clockAt, 1.35, 0.45, "paint #9c2f26"); } } };
    stage(5.6, 55.3, 65, DARK, [60.2, 63.8], 57.1); for (const f of sides(sq(5.6))) k.row("copper #5f7d6e", f, -1.6, 1.6, 0.8, 0.5, 60.6, 61.5, -0.4, 0); posts(6.1, 57.2, 64.4, 0.42, LEAD); for (const [a, b] of sq(6.1)) k.square(LEAD, a, b, [[0.65, 55.3], [0.65, 57.2]]); k.ledge(DARK, sq(6.9), [[-0.6, 64.2], [0, 64.4], [0, 65], [0.55, 65.5], [0.55, 65.9], [-1.4, 66]]); k.lid(LEAD, sq(6.6), 65.95); rail(6.8, 65.9, LEAD);
    stage(3.9, 66, 73.4, DARK, [68, 72.2]); posts(4.3, 66.2, 73, 0.3, LEAD); k.ledge(DARK, sq(4.8), [[-0.4, 72.9], [0, 73], [0, 73.5], [0.45, 73.9], [0.45, 74.3], [-1, 74.6]]); k.lid(DARK, sq(3.6), 74.5);
    // The emperor's crown, a gold ball and the cross.
    k.turned(DARK, x, y, [[1.6, 74.3], [1.5, 75], [1.75, 75.3]], 12); k.turned(GOLD, x, y, [[1.65, 75.2], [1.8, 75.4], [1.8, 75.9], [1.55, 76]], 16); for (let i = 0; i < 8; i++) { const a = (i / 8) * 2 * PI; k.turned(GOLD, x + 1.75 * cos(a), y + 1.75 * sin(a), [[0.2, 75.8], [0.3, 76.3], [0.04, 77]], 6); } k.turned("paint #4a9fd0", x, y, [[1.45, 75.9], [1.6, 76.8], [1.5, 77.8], [1.1, 78.8], [0.5, 79.4], [0.2, 79.6]], 16);
    for (let i = 0; i < 4; i++) { const a = (i / 4) * 2 * PI + 0.4, p = [[1.5, 76], [1.66, 76.9], [1.56, 77.9], [1.16, 78.9], [0.4, 79.6]].map(([r, h]) => [x + r * cos(a), h, -(y + r * sin(a))]); for (let j = 0; j < 4; j++) s.bar(i % 2 ? "paint #a93a2c" : GOLD, p[j], p[j + 1], 0.36, 0.12); }
    ball(k, GOLD, x, y, 80.2, 0.62); s.bar(IRON, [x, 80.7, -y], [x, 85, -y], 0.14); s.bar(IRON, [x, 83, -y - 0.95], [x, 83, -y + 0.95], 0.13); s.bar(GOLD, [x, 81.4, -y - 0.4], [x, 81.4, -y + 0.4], 0.12);
    return save(k, "westerkerk", "Westerkerk", "w99205257", [52.37451, 4.8842], 86.5, "The church follows 3DBAG. The tower's plan does too, but its scan is blurred, so the heights of its stages are estimated from the scan and photos together, up to the 85 m that the church gives. Windows, clocks, arms and colors are estimated from openly licensed photos.", { replaces: ["w99203577"] });
  },

  // x runs along the front, which faces -y, from west to east.
  async centraal() {
    const k = masonry(), { s } = k, WALL = "brick #a14f3b", TRIM = "stone #d6c6a2", SLATE = "slate #5b5a59", SOIL = -1.2, o = { wall: WALL, trim: TRIM }, PALE = "stone #dccfaf";
    const rows = [{ y0: 1, y1: 3.8, w: 1.9, down: 2, across: 3 }, { y0: 6.2, y1: 10.2, w: 1.9, across: 3, quoins: true }, { y0: 12.2, y1: 16, w: 1.9, across: 3, quoins: true }], bands = [[4.6, 5, 0.18], [11, 11.4, 0.16], [17, 17.4, 0.14], [2.4, 2.65, 0.05], [7.6, 7.85, 0.05], [9, 9.25, 0.05], [13.6, 13.85, 0.05], [15, 15.25, 0.05]];
    const range = (r, i, n, eave = 18) => { const f = sides(box(...r))[i]; facade(k, f, { ...o, y0: SOIL, y1: eave, n, rows, bands }); k.row(TRIM, f, -f.long / 2, f.long / 2, 1, 0.45, eave - 0.9, eave - 0.3, 0, 0.3); k.mould(TRIM, f, -f.long / 2, f.long / 2, [[0, eave - 0.3], [0.5, eave], [0.5, eave + 0.3], [-0.3, eave + 0.4]]); return f; };
    const steep = (r, eave = 18.2, top = 22.9) => { const b = box(...r); slope(k, SLATE, b, [[-0.3, eave], [3.2, top - 0.4], [4.6, top]], "lead #7b8286"); cresting(k, grow(b, -3.4), top - 0.3, 0.9, 1.4); };
    // The two long wings.
    const west = [-108.5, -40, -18.6, 0.4], east = [6, 59, -20.4, -1.2], w = range(west, 0, 19), e = range(east, 0, 15); range(west, 2, 14); range(east, 2, 11); range(west, 3, 5); steep([-108.5, -36, -18.6, 0.4]); steep([-2, 62, -20.4, -1.2]);
    for (const [f, spots] of [[w, [-14.4, 3.6, 21.6]], [e, [-14.1, 7]]]) { for (const u of spots) { k.block(WALL, f, u - 3.4, u - 3, SOIL, 18, 0, 0.4); k.block(WALL, f, u + 3, u + 3.4, SOIL, 18, 0, 0.4); gable(k, f, u, 6.4, 18, 6.4, { ...o, top: 2.6 }); ridge(k, SLATE, WALL, [f.mid[0] + u - 3, f.mid[0] + u + 3, f.mid[1] - 0.3, f.mid[1] + 6], 18.2, 24, "y"); } for (let u = -f.long / 2 + 2.6; u < f.long / 2 - 1; u += 3.6) if (!spots.some((q) => abs(q - u) < 4.4)) dormer(k, f, u, 19, { ...o, roof: SLATE, w: 1.1, h: 1.1, d: -0.7, back: 1.2, tip: 0.9 }); }
    // The west end and the royal pavilion at the east end.
    const pavilion = (r, top, n, tip) => { const b = box(...r), f = sides(b); f.forEach((q, i) => range(r, i, i % 2 ? n[1] : n[0], 19)); slope(k, SLATE, b, [[-0.4, 19.2], [2, 23.2], [min(5.4, (r[1] - r[0]) * 0.32), top]], "lead #7b8286"); cresting(k, grow(b, -min(5.4, (r[1] - r[0]) * 0.32)), top, 1.2, 0.8); if (tip) gable(k, f[0], 0, (r[1] - r[0]) * 0.72, 19, 8.6, { ...o, steps: 4, top: 2.2 }); return f; };
    pavilion([57.6, 74, -22.6, -1.6], 27, [4, 5]); { const r = [59.6, 69.4, -33.4, -22], f = sides(box(...r)); for (const i of [0, 1, 3]) range(r, i, i ? 3 : 2, 19); ridge(k, SLATE, WALL, [60.4, 68.6, -33.2, -14], 19.2, 26, "y"); gable(k, f[0], 0, 9.8, 19, 8.6, { ...o, steps: 5, top: 3 }); k.block(PALE, f[0], -1.6, 1.6, 17, 20.4, 0, 0.35); }
    { const r = [-98, -91, -19.4, -10], f = sides(box(...r)); range(r, 0, 2, 20); for (const i of [1, 3]) k.pane(WALL, f[i], -f[i].long / 2, f[i].long / 2, 17, 20, 0); slope(k, SLATE, box(...r), [[-0.3, 20.2], [2.4, 26.4]]); cresting(k, grow(box(...r), -2.4), 26.4, 1, 0.6); }
    // The middle block, three tall windows under the arms of the country.
    const mid = [-31, -3, -30.4, -1], f = sides(box(...mid)), q = f[0]; facade(k, q, { ...o, y0: SOIL, y1: 20.6, n: 5, rows: [{ y0: 0.2, y1: 4, w: 3.8, down: 2, across: 4 }, { y0: 6, y1: 10.4, w: 3, across: 3, quoins: true }, { y0: 12.4, y1: 19.4, w: 3.2, at: [-5.6, 0, 5.6], arch: true, across: 3, down: 5, quoins: true, frame: 0.45 }, { y0: 12.4, y1: 16.6, w: 3, at: [-11.2, 11.2], across: 3, quoins: true }], bands: [[4.7, 5.2, 0.22], [11.2, 11.7, 0.2], [18, 18.3, 0.05], [7.6, 7.85, 0.05], [9.2, 9.45, 0.05], [14, 14.25, 0.05], [16, 16.25, 0.05]] }); for (const i of [1, 2, 3]) facade(k, f[i], { ...o, y0: SOIL, y1: 20.6, n: 6, rows, bands });
    k.block("metal #6c7376", q, -13.8, 13.8, 3.9, 4.6, 0, 3); for (const u of [-8.4, -2.8, 2.8, 8.4]) k.block(TRIM, q, u - 0.45, u + 0.45, 5.2, 22.8, 0, 0.45); k.block(PALE, q, -14, 14, 20.6, 22.8, -0.4, 0.2); for (let i = -6; i <= 6; i++) k.pane("stone #b69a62", q, i * 2.1 - 0.7, i * 2.1 + 0.7, 21, 22.4, 0.23); k.mould(TRIM, q, -14, 14, [[0.2, 22.7], [0.7, 23.1], [0.7, 23.4], [-0.3, 23.5]]);
    { const b = box(-27.6, -6.4, -30.2, -8.6); slope(k, SLATE, box(-31, -3, -30, -1), [[0, 20.6], [2.6, 23.4]], "lead #7b8286"); slope(k, SLATE, b, [[-0.2, 23.2], [5, 30.8]], "lead #7b8286"); cresting(k, grow(b, -5), 30.8, 1.4, 0.8); for (const g of sides(b)) for (const [u, y] of [[-6, 24.4], [6, 24.4], [-3.6, 27], [3.6, 27]]) dormer(k, g, u, y, { ...o, wall: SLATE, roof: SLATE, w: 0.9, h: 1, d: -(y - 23.2) * 0.66 - 0.5, back: 0.9, tip: 0.8 }); gable(k, q, 0, 8.4, 23.4, 9, { ...o, steps: 5, top: 3.4, window: false }); k.hoop(PALE, q, [0, 26], [[1.9, 0.12], [1.9, 0.3], [0.01, 0.3]], 20); k.slab(GOLD, q, [[-0.7, 25.6], [0, 24.7], [0.7, 25.6], [0.7, 26.8], [-0.7, 26.8]], 0.3, 0.42); }
    // The two towers. The west one shows the wind, and the east one the time.
    for (const [x0, x1, time] of [[-40.2, -31.4, false], [-2.6, 6.2, true]]) {
      const b = box(x0, x1, -31.4, -22.4), t = sides(b), x = (x0 + x1) / 2, y = -26.9; t.forEach((g, i) => { facade(k, g, { ...o, y0: SOIL, y1: 25.6, corners: true, rows: i === 2 ? [] : [{ y0: 12.6, y1: 16.2, w: 2.6, at: [0], across: 3, quoins: true }, { y0: 0.6, y1: 3.4, w: 2, at: [0], down: 2 }], bands: [[4.7, 5.2, 0.2], [11.2, 11.7, 0.2], [17.6, 18.1, 0.18], [24, 24.4, 0.15], ...[1.8, 13.8, 15.2].map((v) => [v, v + 0.25, 0.05])] }); if (i !== 2) { k.block(PALE, g, -3.2, 3.2, 5.6, 10.8, 0, 0.14); for (const u of [-1.6, 0, 1.6]) k.pane("stone #b69a62", g, u - 0.6, u + 0.6, 6, 10.4, 0.17); } k.block(PALE, g, -3.5, 3.5, 18.2, 23.8, 0, 0.16); clock(k, g, 0, 21, 1.95, 0.16, time ? "paint #b4553c" : "paint #c08a4a"); k.row(TRIM, g, -g.long / 2, g.long / 2, 0.75, 0.4, 24.5, 25.2, 0, 0.35); });
      k.ledge(TRIM, b, [[0, 25.1], [0.55, 25.5], [0.55, 25.9], [-0.2, 26.1]]); slope(k, SLATE, b, [[-0.4, 25.9], [0.9, 28.4], [2.5, 34]], "lead #7b8286"); cresting(k, grow(b, -2.5), 34, 1.5, 0.5); for (const [a, c] of grow(b, 0.1)) k.turned("lead #6b7176", a, c, [[0.35, 26], [0.35, 27], [0.1, 27.4], [0.02, 29.4]], 8); for (const g of t) { dormer(k, g, 0, 27.6, { ...o, wall: WALL, roof: SLATE, w: 1.3, h: 1.5, d: -0.7, back: 1.6, tip: 1.3 }); dormer(k, g, 0, 31, { ...o, wall: WALL, roof: SLATE, w: 0.7, h: 0.9, d: -1.75, back: 0.9, tip: 0.9 }); }
      k.square(WALL, x, y, [[0.75, 34], [0.75, 36]]); k.square(TRIM, x, y, [[0.95, 36], [0.95, 36.4], [0.6, 36.6], [0.6, 38], [0.85, 38.2], [0.85, 38.5], [0.45, 38.9], [0.45, 39.6], [0.08, 41.1]]);
    }
    // The train sheds, whose arched roofs the scan measured, and the flat roof between them. The bus station of 2012 behind them is only a plain vault, because its architects' rights still run.
    const shed = (x0, x1, y0, y1, foot, top) => { const n = 18, c = (y0 + y1) / 2, r = (y1 - y0) / 2, at = (i) => { const a = -1 + (2 * i) / n, h = foot + (top - foot) * Math.pow(max(0, 1 - Math.pow(abs(a), 2.1)), 0.78); return [c + a * r, h]; }; for (let i = 0; i < n; i++) { const [a, h] = at(i), [b, g] = at(i + 1), glass = i > 5 && i < 12, m = glass ? "metal #a9aaa4" : "metal #9b9a93"; s.quad(m, [x0, h, -a], [x1, h, -a], [x1, g, -b], [x0, g, -b]); s.quad("metal #5c6264", [x0, g - 0.15, -b], [x1, g - 0.15, -b], [x1, h - 0.15, -a], [x0, h - 0.15, -a]); } for (let x = x0; x <= x1 + 0.1; x += (x1 - x0) / 34) for (let i = 0; i < n; i++) { const [a, h] = at(i), [b, g] = at(i + 1); s.bar("metal #6d7476", [x, h + 0.08, -a], [x, g + 0.08, -b], 0.3, 0.22); }
      // Glass ends, open below for the trains.
      for (const [x, e2] of [[x0, -1], [x1, 1]]) for (let i = 0; i < n; i++) { const [a, h] = at(i), [b, g] = at(i + 1), l = 12.4; if (min(h, g) <= l) continue; const p = [[x, l, -a], [x, l, -b], [x, g, -b], [x, h, -a]]; s.quad("glass #707e83", ...(e2 > 0 ? p : p.reverse())); s.bar("paint #5b6d62", [x + e2 * 0.1, l, -a], [x + e2 * 0.1, h, -a], 0.16); } };
    const platform = (x0, x1, y0, y1) => { const b = box(x0, x1, y0, y1); plain(k, "brick #8d5a49", b, SOIL, 4, undefined); k.lid("stone #9c968b", b, 4); };
    platform(-172, 137, 0.6, 46); platform(-231, 128.5, 46, 103); shed(-172, 137, 1.4, 45.4, 11.6, 25.7); shed(-231, 128.5, 65.6, 101.4, 11.6, 25.5);
    { const b = box(-231, 128.5, 48.6, 62.6); k.s.skin("metal #9b9a93", [lift(b, 15.6), lift(b, 16.4)], { base: true }); for (let x = -225; x < 128; x += 12) for (const y of [51, 60]) k.square("metal #6d7476", x, y, [[0.22, 4], [0.22, 15.8]]); for (const [y, x0] of [[1.6, -172], [45, -172], [66, -231], [101, -231]]) for (let x = x0 + 4; x < 128; x += 9.2) k.square("metal #6d7476", x, y, [[0.3, 4], [0.3, 12]]); }
    { const n = 8, c = 130, r = 26.5, at = (i) => { const a = -1 + (2 * i) / n; return [c + a * r, 8.4 + 11.6 * Math.pow(max(0, 1 - a * a), 0.7)]; }; for (let i = 0; i < n; i++) { const [a, h] = at(i), [b, g] = at(i + 1), m = "metal #a5a69e"; s.quad(m, [-231, h, -a], [136, h, -a], [136, g, -b], [-231, g, -b]); s.quad("metal #5c6264", [-231, g - 0.2, -b], [136, g - 0.2, -b], [136, h - 0.2, -a], [-231, h - 0.2, -a]); } for (const y of [105, 155]) for (let x = -226; x < 136; x += 22.5) k.square("metal #8b9193", x, y, [[0.4, SOIL], [0.4, 9]]); }
    return save(k, "amsterdam-centraal", "Amsterdam Centraal", "w57856845", [52.37846, 4.90048], -30.5, "3DBAG has only a flat block here, so its plan and roofs are measured from the laser scan AHN4, which gives the towers 41 m above Stationsplein. The bus station of 2012 is only a plain vault. Windows, stone bands, gables and colors are estimated from openly licensed photos.", { credit: "Actueel Hoogtebestand Nederland (AHN4)", source: "https://www.ahn.nl/", license: "CC0-1.0", replaces: ["w269124500"] });
  },

  // An eight-sided mill of thatch on a brick base, with its sails facing southwest.
  async gooyer() {
    const k = masonry(), { s } = k, THATCH = "slate #6f6658", WALL = "brick #6f4d3e", GREEN = "paint #2f4a3c", WHITE = "paint #e8e4d8", WOOD = "paint #8b8170", SOIL = -0.3;
    const eight = (r) => Array.from({ length: 8 }, (_, i) => { const a = ((i + 0.5) / 8) * 2 * PI; return [r * cos(a), r * sin(a)]; }), body = [[6.5, 6], [6.75, 6.2], [6.2, 7.2], [5.75, 8.8], [5.5, 11], [5.3, 13.4], [5.05, 18.2], [4.55, 21], [4.05, 24], [3.6, 27], [3.45, 28.2]], R = (y) => { for (let i = 1; i < body.length; i++) if (y <= body[i][1]) { const [[a, p], [b, q]] = [body[i - 1], body[i]]; return a + ((b - a) * max(0, y - p)) / (q - p); } return 3.4; }, deg = PI / 180;
    const base = eight(6.35); for (const [i, f] of sides(base).entries()) { facade(k, f, { y0: SOIL, y1: 6.1, wall: WALL, trim: "stone #b9ab92", rows: [i % 2 ? { y0: 2, y1: 4.4, w: 1.3, at: [0], down: 3 } : { y0: SOIL + 0.1, y1: 2.7, w: 1.6, at: [0], down: 2, bars: "paint #3b5a4a" }] }); }
    s.skin(THATCH, body.map(([r, y]) => lift(eight(r), y)));
    const windows = (y, w, h, d = 0) => { for (const f of sides(eight(R(y)))) { k.block(WHITE, f, -w / 2 - 0.12, w / 2 + 0.12, y - 0.12, y + h + 0.12, -0.4, 0.14 + d); k.pane(GLASS, f, -w / 2, w / 2, y, y + h, 0.17 + d); k.pane(WHITE, f, -0.04, 0.04, y, y + h, 0.19 + d); k.pane(WHITE, f, -w / 2, w / 2, y + h / 2 - 0.04, y + h / 2 + 0.04, 0.19 + d); } };
    windows(8.4, 0.95, 1.4, 0.1); windows(11.6, 0.95, 1.3); windows(21.6, 0.75, 1.1); windows(25.4, 0.55, 0.8);
    // The stage: 18 m up, on struts that lean out from the wall.
    const STAGE = 18.1, out = eight(10.6), inner = eight(5); out.forEach((a, i) => { const b = out[(i + 1) % 8], c = inner[(i + 1) % 8], d = inner[i], up = (p, y) => [p[0], y, -p[1]]; s.quad(WOOD, up(a, STAGE), up(b, STAGE), up(c, STAGE), up(d, STAGE)); s.quad("paint #4a4438", up(a, STAGE - 0.3), up(d, STAGE - 0.3), up(c, STAGE - 0.3), up(b, STAGE - 0.3)); });
    for (const f of sides(out)) { const h = f.long / 2; k.block(GREEN, f, -h, h, STAGE - 0.35, STAGE + 0.05, -0.15, 0.05); for (const y of [0.55, 1.1]) k.block(y > 1 ? GREEN : WHITE, f, -h, h, STAGE + y, STAGE + y + 0.1, -0.1, 0); k.row(GREEN, f, -h, h, 1.35, 0.12, STAGE, STAGE + 1.15, -0.12, 0); const g = sides(eight(5.5))[sides(out).indexOf(f)]; void g; }
    for (let i = 0; i < 8; i++) { const a = out[i], b = out[(i + 1) % 8], c = eight(5.42)[i], d = eight(5.42)[(i + 1) % 8]; for (let j = 0; j < 6; j++) { const t = (j + 0.5) / 6, m = (p, q) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], [ax, ay] = m(a, b), [cx, cy] = m(c, d); s.bar(WHITE, [cx, 12.9, -cy], [cx + (ax - cx) * 0.93, STAGE - 0.3, -(cy + (ay - cy) * 0.93)], 0.2); s.bar(WOOD, [cx, STAGE - 0.45, -cy], [ax, STAGE - 0.45, -ay], 0.2); } }
    // The cap turns with the wind. Here its sails face southwest, where the wind most often comes from.
    const HEAD = 225, c = cos(HEAD * deg), d = sin(HEAD * deg), P = (a, b, y) => [a * c - b * d, y, -(a * d + b * c)];
    k.turned(WHITE, 0, 0, [[3.5, 28.1], [3.62, 28.2], [3.62, 28.5], [3.5, 28.6]], 24); const cap = (a) => { const t = (a + 3.7) / 7.6; return { half: 3.35 - 0.9 * Math.pow(abs(t - 0.42) * 1.7, 2), top: 31.6 + 1.7 * sin(PI * min(1, t * 1.05)) * 0.9 + t * 0.7 }; };
    const ribs = Array.from({ length: 9 }, (_, i) => { const a = -3.7 + (i * 7.6) / 8, { half, top } = cap(a); return Array.from({ length: 9 }, (_, j) => { const q = (j / 8) * PI; return P(a, half * cos(q), 28.5 + (top - 28.5) * Math.pow(sin(q), 0.75)); }); });
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) s.quad(THATCH, ribs[i][j + 1], ribs[i][j], ribs[i + 1][j], ribs[i + 1][j + 1]); for (const [r, front] of [[ribs[8], true], [ribs[0], false]]) for (let j = 1; j < 8; j++) s.tri(front ? GREEN : THATCH, ...(front ? [r[0], r[j + 1] ?? r[8], r[j]].reverse() : [r[0], r[j + 1] ?? r[8], r[j]]));
    // The sails, 26.6 m across, and the shaft they turn on.
    const HUB = 30.4, X = 5.2, T = (r, a, dx = 0) => P(X + dx, r * cos(a), HUB + r * sin(a)); s.bar("metal #2e3230", P(2, 0, HUB - 0.35), P(X + 0.7, 0, HUB + 0.05), 0.7);
    for (let i = 0; i < 4; i++) { const a = (i * 90 + 24) * deg, e = [cos(a), sin(a)], n = [sin(a), -cos(a)], at = (r, q, dx = 0) => P(X + dx + (i % 2) * 0.3, e[0] * r + n[0] * q, HUB + e[1] * r + n[1] * q); s.bar("paint #3b3f3a", at(0, 0), at(13.3, 0), 0.34, 0.3); for (const q of [0.75, 1.35, 1.95]) s.bar(WOOD, at(2.6, q, 0.1), at(13.1, q, 0.02), 0.08); s.bar(WHITE, at(2.6, -0.42, 0.12), at(13.1, -0.42, 0.06), 0.42, 0.06); for (let r = 2.6; r <= 13.15; r += 0.5) s.bar(WOOD, at(r, -0.3, 0.05), at(r, 1.98, 0.12), 0.07); }
    // The long tail that turns the cap, down to the stage.
    s.bar(GREEN, P(-3, 0, 31), P(-8.3, 0, STAGE + 1), 0.34); for (const e of [-1, 1]) { s.bar(GREEN, P(-0.6, e * 3.9, 29.6), P(-8.2, e * 0.3, STAGE + 1.6), 0.26); s.bar(GREEN, P(1, e * 4, 29.4), P(-8, e * 0.4, STAGE + 2.4), 0.2); } s.bar(GREEN, P(-0.6, -4.2, 29.6), P(-0.6, 4.2, 29.6), 0.32); void T; s.bar(WHITE, P(-3.4, 0, 31.6), P(-5.6, 0, 32.2), 0.12);
    return save(k, "de-gooyer", "De Gooyer", "w269052487", [52.36682, 4.92619], 0, "The stage at 18.1 m and the cap follow 3DBAG and the laser scan AHN4. The sails are 26.6 m across, as the mill's published size says, and face southwest, though the real ones turn with the wind. The brick base, struts, windows and colors are estimated from openly licensed photos.");
  },
};

fs.mkdirSync(folder, { recursive: true });
for (const [name, make] of Object.entries(draw)) if (!only || only === name) await make();
