// The Provo City Center Temple: the brick walls of the old Provo Tabernacle, with four steep gables, eight-sided corner towers, art glass, and a white lantern under a slate spire.
// The plan follows OpenStreetMap. The public laser scan of 2013 caught the finished brick shell, and gave the slope of the roofs and how far the towers stand above the eaves.
// The other heights were measured in two openly licensed photos on Wikimedia Commons, after solving where each camera stood, and scaled to the published height of 150 feet with a statue of 13 feet. The statue itself is left out.
//   node site/scripts/art/provo-city-center-temple.mjs OUT.glb
import { archOf, gon, kit, rect } from "./temple-kit.mjs";

const [out] = process.argv.slice(2), { PI, abs, cos, hypot, max, min, sin, tan, round } = Math;
if (!out) throw new Error("Say where to save it: node site/scripts/art/provo-city-center-temple.mjs OUT.glb");
const k = kit(), BRICK = "brick #b87c60", DARK = "brick #a3674e", STONE = "ashlar #d9c9aa", CREAM = "paint #e9e0cb", WHITE = "paint #f4f3ef", SHADE = "paint #dddcd6", SLATE = "slate #6b7074", EDGE = "metal #3b3f42", COPPER = "metal #5a4338", LEAD = "paint #3d5458", TEAL = "glass #7fa9a8", BLUE = "glass #4f7f96", GOLD = "gold #d9a93f", IRON = "metal #26292b", GLOW = "lamp #ffdca0", LIT = "lamp #8fb0a4", LOW = -4;
const BELT = 5.7, EAVE = 12.2, RIDGE = 19.2, TX = 20, TY = 10.45, AP = 3.1, MX = 20.3, MY = 11.3;

// The shared bar draws its sides facing inward, which gives them the wrong light, so turn them around here.
{ const bar = k.bar; k.bar = (m, ...more) => { const from = k.s.sets.get(m)?.length ?? 0; bar(m, ...more); const p = k.s.sets.get(m); for (let i = from; i < p.length; i += 9) for (let j = 3; j < 6; j++) [p[i + j], p[i + j + 3]] = [p[i + j + 3], p[i + j]]; }; }

// ---- Walls, and thin work on them ----

/** A wall that looks along `n`, `o` out from the spot `c`, from `u0` to `u1` across. Spots on it are given from the middle, growing to the right as seen from outside. */
function face(m, n, u0, u1, o, low, high, { c = [0, 0], top } = {}) {
  const at = (u) => [c[0] + n[0] * o - n[1] * u, c[1] + n[1] * o + n[0] * u], w = k.wall(m, at(u0), at(u1), low, high, top ? { top: (u) => top(u + u0) } : {});
  return { n, u0, u1, p: (u, z, q = 0) => w.p(u - u0, z, q), block: (mm, a, b, ...r) => w.block(mm, a - u0, b - u0, ...r), course: (mm, a, b, line) => w.course(mm, a - u0, b - u0, line), window: (u, ...r) => w.window(u - u0, ...r), done: () => w.done() };
}
const strip = (w, m, [u0, z0], [u1, z1], wide, o) => { const l = hypot(u1 - u0, z1 - z0) || 1, a = (-(z1 - z0) / l) * wide * 0.5, b = ((u1 - u0) / l) * wide * 0.5; k.quad(m, w.p(u0 - a, z0 - b, o), w.p(u1 - a, z1 - b, o), w.p(u1 + a, z1 + b, o), w.p(u0 + a, z0 + b, o)); };
/** A raised line on a wall: a front and four sides. */
const rib = (w, m, a, b, wide, o, foot = 0) => { const l = hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (-(b[1] - a[1]) / l) * wide * 0.5, z = ((b[0] - a[0]) / l) * wide * 0.5, c = [[a[0] - x, a[1] - z], [b[0] - x, b[1] - z], [b[0] + x, b[1] + z], [a[0] + x, a[1] + z]]; k.quad(m, ...c.map((q) => w.p(...q, o))); c.forEach((q, i) => { const e = c[(i + 1) % 4]; k.quad(m, w.p(...q, foot), w.p(...e, foot), w.p(...e, o), w.p(...q, o)); }); };
const line = (w, m, pts, wide, o, foot) => pts.slice(1).forEach((q, i) => rib(w, m, pts[i], q, wide, o, foot));
const arch = (kind, u, z, wide, n = 12) => archOf(kind, n).map(([x, y]) => [u + x * wide, z + y * wide]);
/** A low arch: part of a circle, `rise` high over `wide`. */
const low = (u, z, wide, rise, n = 10) => { const r = (wide * wide) / 8 / rise + rise / 2, a = Math.asin(wide / 2 / r); return Array.from({ length: n + 1 }, (_, i) => { const t = -a + (2 * a * i) / n; return [u + r * sin(t), z + r * cos(t) - (r - rise)]; }); };
const LEDGE = (z, o = 0.16, h = 0.3) => [[0, z - h], [o * 0.45, z - h * 0.75], [o, z - h * 0.35], [o, z], [0, z + h * 0.55]];
/** A stone of an arch, that stands across it at `t` of the way along the curve. */
function voussoir(w, pts, t, long, wide, o, m = STONE) { const i = min(pts.length - 2, Math.floor(t * (pts.length - 1))), f = t * (pts.length - 1) - i, [a, b] = [pts[i], pts[i + 1]], p = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; rib(w, m, p, [p[0] + n[0] * long, p[1] + n[1] * long], wide, o); }

/** Art glass on a wall at `at`: a pane that is teal by day and lit from inside after dark, in a border, leads in a grid, and a flower at its foot and head. */
function art(w, u, z0, spring, wide, at, { pointed = true, rows = 6 } = {}) {
  const h = wide / 2, top = pointed ? [...arch("pointed", u, spring, wide, 10)].reverse() : [[u + h, spring], [u - h, spring]], pts = [[u - h, z0], [u + h, z0], ...top], mid = [u, (z0 + spring) / 2], inner = pts.map(([x, z]) => [u + (x - u) * 0.72, mid[1] + (z - mid[1]) * 0.93]), o = at + 0.012;
  pts.forEach((p, i) => { const j = (i + 1) % pts.length; k.quad(BLUE, w.p(...p, at), w.p(...pts[j], at), w.p(...inner[j], at), w.p(...inner[i], at)); k.tri(LIT, w.p(...mid, at), w.p(...inner[i], at), w.p(...inner[j], at)); strip(w, LEAD, inner[i], inner[j], 0.025, o); });
  for (let i = 1; i <= rows; i++) { const z = z0 + ((spring - z0) * i) / (rows + (pointed ? 0 : 1)); strip(w, LEAD, [u - h, z], [u + h, z], 0.018, o); }
  for (const s of wide > 0.6 ? [-0.18, 0.18] : [0]) strip(w, LEAD, [u + wide * s, z0], [u + wide * s, spring + (pointed ? h * 0.7 : 0)], 0.018, o);
  const q = h * 0.42, z = z0 + (spring - z0) * 0.16; for (const [x, y, r] of [[0, 0.5, 1], [-0.9, 0, 0.75], [0.9, 0, 0.75]]) { const c = [u + x * q, z + y * q]; for (let i = 0; i < 6; i++) { const [a, b] = [i, i + 1].map((v) => (v / 6) * 2 * PI); k.tri("glass #35607c", w.p(...c, o + 0.004), w.p(c[0] + q * r * cos(a) * 0.6, c[1] + q * r * sin(a), o + 0.004), w.p(c[0] + q * r * cos(b) * 0.6, c[1] + q * r * sin(b), o + 0.004)); } }
}
/** The stones over a pointed arch: one at its point, two on its shoulders and two at its feet, with brick between them. */
function crown(w, u, spring, wide, { long = 0.34, o = 0.1 } = {}) {
  const a = arch("pointed", u, spring, wide + 0.06, 12), tip = a[6]; line(w, DARK, arch("pointed", u, spring, wide + 0.34, 12), 0.24, 0.05);
  for (const t of [0.24, 0.76]) voussoir(w, a, t, long, 0.36, o);
  { const s = 0.2, z = tip[1] - 0.06; k.quad(STONE, w.p(u - s, z, o), w.p(u + s, z, o), w.p(u + s * 1.5, z + long * 1.05, o), w.p(u - s * 1.5, z + long * 1.05, o)); w.block(STONE, u - s, u + s, z, z + long * 1.05, o - 0.01); w.block(STONE, u - s * 1.55, u + s * 1.55, z + long * 1.02, z + long * 1.2, o + 0.05); }
  for (const s of [-1, 1]) w.block(STONE, u + s * (wide / 2 + 0.2) - 0.19, u + s * (wide / 2 + 0.2) + 0.19, spring - 0.28, spring + 0.1, o);
}
/** An upper window: a pointed arch with two sashes. */
function upper(w, u, z0, spring, wide, more) {
  w.window(u, z0, spring, wide, { arch: "pointed", deep: 0.3, glass: CREAM, frame: CREAM, jamb: CREAM, bars: 1, bar: 0.07, parts: 12 }); art(w, u, z0 + 0.1, spring, wide - 0.24, -0.25);
  const z = z0 + (spring - z0) * 0.58; w.block(CREAM, u - wide / 2 + 0.05, u + wide / 2 - 0.05, z - 0.05, z + 0.06, -0.14, { back: -0.3 }); line(w, CREAM, [[u - wide / 2 - 0.04, z0], ...arch("pointed", u, spring, wide + 0.08), [u + wide / 2 + 0.04, z0]], 0.1, 0.05);
  w.block(STONE, u - wide / 2 - 0.2, u + wide / 2 + 0.2, z0 - 0.2, z0, 0.14); crown(w, u, spring, wide, more);
}
/** A lower window: two sashes under a smooth stone with a low arch over it. */
function lower(w, u, z0, z1, wide) {
  const rise = wide * 0.16, a = low(u, z1 + 0.5, wide, rise);
  w.window(u, z0, z1, wide, { deep: 0.3, glass: CREAM, frame: CREAM, jamb: CREAM, bars: 1, bar: 0.07 }); art(w, u, z0 + 0.1, z1 - 0.1, wide - 0.24, -0.25, { pointed: false, rows: 5 });
  const m = (z0 + z1) / 2; w.block(CREAM, u - wide / 2 + 0.05, u + wide / 2 - 0.05, m - 0.05, m + 0.05, -0.14, { back: -0.3 });
  w.block(STONE, u - wide / 2, u + wide / 2, z1, z1 + 0.5, 0.04); a.slice(1).forEach((q, i) => k.quad(STONE, w.p(a[i][0], z1 + 0.5, 0.04), w.p(q[0], z1 + 0.5, 0.04), w.p(...q, 0.04), w.p(...a[i], 0.04)));
  for (const s of [-1, 1]) w.block(CREAM, u + s * (wide / 2 + 0.03) - 0.05, u + s * (wide / 2 + 0.03) + 0.05, z0, z1, 0.05); w.block(CREAM, u - wide / 2 - 0.08, u + wide / 2 + 0.08, z1 - 0.04, z1 + 0.06, 0.07);
  line(w, DARK, low(u, z1 + 0.65, wide + 0.2, rise), 0.28, 0.06); w.block(STONE, u - wide / 2 - 0.2, u + wide / 2 + 0.2, z0 - 0.2, z0, 0.14);
  for (const s of [-1, 1]) w.block(STONE, u + s * (wide / 2 + 0.26) - 0.2, u + s * (wide / 2 + 0.26) + 0.2, z1 + 0.42, z1 + 0.78, 0.1);
  w.block(STONE, u - 0.15, u + 0.15, z1 + 0.55, z1 + 1.02, 0.13); w.block(STONE, u - 0.23, u + 0.23, z1 + 1.02, z1 + 1.14, 0.17);
}
/** A blind panel of smooth stone. */
function blind(w, u, z0, spring, wide, pointed) {
  const a = pointed ? arch("pointed", u, spring, wide, 10) : low(u, spring, wide, wide * 0.18); w.block(STONE, u - wide / 2, u + wide / 2, z0, spring, 0.045); a.slice(1).forEach((q, i) => k.quad(STONE, w.p(a[i][0], spring, 0.045), w.p(q[0], spring, 0.045), w.p(...q, 0.045), w.p(...a[i], 0.045)));
  w.block(STONE, u - wide / 2 - 0.14, u + wide / 2 + 0.14, z0 - 0.18, z0, 0.13); if (pointed) crown(w, u, spring, wide, { long: 0.3 });
  else { line(w, DARK, low(u, spring + 0.14, wide + 0.2, wide * 0.18), 0.24, 0.06); w.block(STONE, u - 0.14, u + 0.14, spring + 0.1, spring + 0.56, 0.13); w.block(STONE, u - 0.21, u + 0.21, spring + 0.56, spring + 0.67, 0.17); for (const s of [-1, 1]) w.block(STONE, u + s * (wide / 2 + 0.22) - 0.17, u + s * (wide / 2 + 0.22) + 0.17, spring - 0.1, spring + 0.24, 0.1); }
}
/** A row of little brick brackets under a ledge at `z`. */
function brackets(w, a, b, z, step = 0.62) {
  const many = max(1, round((b - a) / step)), s = (b - a) / many; w.course(BRICK, a, b, [[0, z - 0.52], [0.24, z - 0.5], [0.24, z]]);
  for (let i = 0; i < many; i++) { const u = a + (i + 0.5) * s; w.block(BRICK, u - 0.15, u + 0.15, z - 0.98, z - 0.44, 0.23); w.block(DARK, u - 0.1, u + 0.1, z - 1.14, z - 0.98, 0.15); for (const q of [-1, 1]) k.tri(BRICK, ...[[u + q * 0.15, z - 0.74], [u + q * s * 0.5, z - 0.5], [u + q * 0.15, z - 0.5]].map(([x, y]) => w.p(x, y, 0.22)).map((v, j, l) => (q > 0 ? v : l[2 - j]))); }
}
/** What every wall has: a stone foot, a stone belt, and flat piers. */
function dress(w, piers = [], { from = w.u0, to = w.u1, top = EAVE - 0.5 } = {}) {
  w.block(STONE, from, to, LOW, 0.62, 0.16); w.course(STONE, from, to, [[0.16, 0.62], [0.16, 0.7], [0, 0.86]]); w.course(STONE, from, to, LEDGE(BELT));
  for (const [u, wide] of piers) { w.block(BRICK, u - wide / 2, u + wide / 2, 0.62, BELT - 0.25, 0.24); w.block(BRICK, u - wide / 2, u + wide / 2, BELT, top, 0.2); w.block(STONE, u - wide / 2 - 0.06, u + wide / 2 + 0.06, LOW, 0.74, 0.34); w.course(STONE, u - wide / 2 - 0.06, u + wide / 2 + 0.06, [[0.24, BELT - 0.32], [0.3, BELT - 0.24], [0.4, BELT - 0.1], [0.4, BELT], [0.2, BELT + 0.2]]); w.block(STONE, u - wide / 2 - 0.03, u + wide / 2 + 0.03, BELT + 0.75, BELT + 0.95, 0.27, { lean: 0.05 }); }
}
/** A gutter and its white board along a level eave. */
const eave = (w, a, b, z = EAVE) => { w.course(CREAM, a, b, [[0.12, z - 0.5], [0.2, z - 0.42], [0.28, z - 0.18], [0.55, z - 0.1]]); w.course(COPPER, a, b, [[0.5, z - 0.12], [0.62, z - 0.1], [0.68, z + 0.06], [0.58, z + 0.06]]); };
const spout = (w, u, z1 = EAVE - 0.2) => { k.bar(COPPER, w.p(u, 0.1, 0.22), w.p(u, z1, 0.22), 0.14, 0.14); for (const z of [1.6, 3.8, BELT + 0.4, 8, 10.2]) w.block(COPPER, u - 0.12, u + 0.12, z, z + 0.08, 0.31); w.block(COPPER, u - 0.17, u + 0.17, z1 - 0.3, z1 + 0.05, 0.36, { lean: -0.05 }); };
/** Two painted doors under a glass light, deep in a low arch. */
function door(w, u, wide, z1, { deep = 0.8, single = false } = {}) {
  const rise = wide * 0.14; w.window(u, 0.02, z1, wide, { arch: "round", rise: 0.28, deep, glass: CREAM, frame: CREAM, jamb: CREAM, bars: 1, bar: 0.08, parts: 12 });
  const h = wide / 2 - 0.12, top = single ? z1 - 0.1 : z1 * 0.7, at = -deep + 0.05, leaves = single ? [[-h, h]] : [[-h, 0], [0, h]];
  for (const [a, b] of leaves) { w.block("paint #ded5be", u + a + 0.03, u + b - 0.03, 0.05, top, at + 0.05, { back: -deep }); for (const [z0, z2] of [[0.25, top * 0.36], [top * 0.41, top * 0.62], [top * 0.67, top - 0.18]]) for (const q of [0.27, 0.73]) { const c = u + a + (b - a) * q, g = (b - a) * 0.17; line(w, SHADE, [[c - g, z0], [c + g, z0], [c + g, z2], [c - g, z2], [c - g, z0]], 0.05, at + 0.09, at + 0.04); } }
  if (!single) { w.block(CREAM, u - h - 0.1, u + h + 0.1, top, top + 0.2, at + 0.16, { back: -deep }); art(w, u, top + 0.25, z1 + 0.1, wide * 0.8, at, { pointed: false, rows: 2 }); for (const s of [-0.1, 0.1]) rib(w, IRON, [u + s, 1], [u + s, 1.5], 0.05, at + 0.17, at + 0.1); }
  const a = low(u, z1, wide + 0.12, rise); line(w, CREAM, [[u - wide / 2 - 0.06, 0], ...a, [u + wide / 2 + 0.06, 0]], 0.16, 0.08); line(w, DARK, low(u, z1 + 0.22, wide + 0.5, rise * 1.05), 0.34, 0.09);
  w.block(STONE, u - 0.22, u + 0.22, z1 + rise - 0.02, z1 + rise + 0.72, 0.2); w.block(STONE, u - 0.3, u + 0.3, z1 + rise + 0.66, z1 + rise + 0.8, 0.26);
}
const FONT = { D: "0006 0626 2644 4442 4220 2000", E: "4000 0006 0646 0333", F: "0006 0646 0333", H: "0006 4046 0343", I: "2026", L: "0600 0040", N: "0006 0640 4046", O: "1030 3041 4145 4536 3616 1605 0501 0110", R: "0006 0636 3645 4544 4433 3303 2340", S: "4536 3616 1605 0504 0413 1333 3342 4241 4130 3010 1001", T: "2026 0646", U: "0601 0110 1030 3041 4146" };
function letters(w, m, text, u, z, high, o) { const s = high / 6, adv = (c) => (c === " " ? 3.2 : c === "I" ? 2.2 : 5.4), wide = [...text].reduce((t, c) => t + adv(c), 0) - 1.4; let x = u - (wide * s) / 2; for (const c of text) { const shift = c === "I" ? -1.5 : 0; for (const q of (FONT[c] ?? "").split(" ").filter(Boolean)) { const [a, b, d, e] = [...q].map(Number); strip(w, m, [x + (a + shift) * s, z + b * s], [x + (d + shift) * s, z + e * s], high * 0.13, o); } x += adv(c) * s; } }

// ---- The hall: long walls with three bays on each side of a gable ----

const N = [0, 1], S = [0, -1], E = [1, 0], W = [-1, 0], HW = 5.4, BAYS = [15, 11, 7.05];
for (const n of [N, S]) for (const s of [-1, 1]) {
  const [a, b] = s < 0 ? [-17, -HW] : [HW, 17], w = face(BRICK, n, a, b, MY, LOW, EAVE);
  for (const u of BAYS) { upper(w, s * u, 6.55, 8.75, 1.24); lower(w, s * u, 1.15, 3.75, 1.24); } w.done(); dress(w, [[s * 13, 0.55], [s * 9.03, 0.55], [s * 16.75, 0.5]]); brackets(w, a, b, EAVE - 0.42); eave(w, a, b); spout(w, s * (HW + 0.35));
}
for (const n of [E, W]) for (const s of [-1, 1]) {
  const [a, b] = s < 0 ? [-7.5, -HW + 0.1] : [HW - 0.1, 7.5], w = face(BRICK, n, a, b, MX, LOW, EAVE); upper(w, s * 6.5, 6.55, 8.75, 0.95); lower(w, s * 6.5, 1.15, 3.75, 0.95); w.done(); dress(w); brackets(w, a, b, EAVE - 0.42); eave(w, a, b); spout(w, s * (HW + 0.18));
}

// ---- The four gables ----

const APEX = 19.45, FOOT = 11.75, HALF = 6.3, SWEEP = [[0, 0], [0.13, 0.155], [0.26, 0.31], [0.4, 0.475], [0.52, 0.61], [0.64, 0.735], [0.75, 0.838], [0.85, 0.915], [0.93, 0.965], [1, 1]], drop = SWEEP.map(([u, z]) => [u * HALF, APEX - z * (APEX - FOOT)]);
const roofAt = (u) => { const v = abs(u); for (let i = 0; i + 1 < drop.length; i++) if (v <= drop[i + 1][0]) return drop[i][1] + ((drop[i + 1][1] - drop[i][1]) * (v - drop[i][0])) / (drop[i + 1][0] - drop[i][0]); return FOOT; };
function wing(n, o, back, { tablet = false, entry = true } = {}) {
  const w = face(BRICK, n, -HW, HW, o, LOW, EAVE, { top: (u) => roofAt(u) - 0.2 });
  // The great window: two lights with pointed heads and a diamond between them, under a deep brick arch.
  const Z = 6.75, SP = 9.15, WW = 2.7;
  w.window(0, Z, SP, WW, { arch: "pointed", deep: 0.42, steps: 2, glass: CREAM, frame: CREAM, jamb: CREAM, bars: 1, bar: 0.09, parts: 16 });
  for (const s of [-1, 1]) { const u = s * 0.56; art(w, u, Z + 0.15, SP + 0.15, 0.92, -0.36, { rows: 8 }); line(w, CREAM, [[u - 0.52, Z], ...arch("pointed", u, SP + 0.15, 1.04), [u + 0.52, Z]], 0.13, -0.2, -0.42); w.block(CREAM, u - 0.5, u + 0.5, 8.05, 8.2, -0.2, { back: -0.42 }); }
  { const at = -0.35, q = [[0, SP + 0.55], [0.36, SP + 1.12], [0, SP + 1.85], [-0.36, SP + 1.12]]; k.quad(BLUE, ...q.map((v) => w.p(...v, at))); k.quad(TEAL, ...q.map(([u, z]) => w.p(u * 0.62, SP + 1.15 + (z - SP - 1.15) * 0.62, at + 0.01))); line(w, CREAM, [...q, q[0]], 0.1, -0.24, -0.42); }
  w.block(CREAM, -0.09, 0.09, Z, SP + 0.6, -0.16, { back: -0.42 }); w.block(STONE, -WW / 2 - 0.42, WW / 2 + 0.42, Z - 0.26, Z, 0.26); w.block(BRICK, -WW / 2 - 0.25, WW / 2 + 0.25, Z - 0.6, Z - 0.26, 0.12);
  line(w, CREAM, [[-WW / 2 - 0.05, Z], ...arch("pointed", 0, SP, WW + 0.1, 16), [WW / 2 + 0.05, Z]], 0.14, 0.07); for (const [g, o2] of [[0.42, 0.1], [0.85, 0.17]]) line(w, g > 0.5 ? BRICK : DARK, arch("pointed", 0, SP, WW + g, 16), 0.26, o2);
  w.block(STONE, -0.22, 0.22, SP + 2.42, SP + 3.18, 0.26); w.block(STONE, -0.32, 0.32, SP + 3.12, SP + 3.28, 0.32); line(w, SHADE, [[-0.12, SP + 2.55], [0.12, SP + 2.55], [0.12, SP + 3.02], [-0.12, SP + 3.02], [-0.12, SP + 2.55]], 0.03, 0.29);
  for (const s of [-1, 1]) { upper(w, s * 3.3, Z, 9.05, 1.06); lower(w, s * 3.3, 1.15, 3.75, 1.06); }
  if (entry) door(w, 0, 2.25, 3.35); else lower(w, 0, 1.15, 3.75, 1.3);
  w.done(); dress(w, [[-HW + 0.42, 0.84], [HW - 0.42, 0.84], [-1.98, 0.62], [1.98, 0.62]], { top: 12.2 });
  // The arch above, with five stones, and a tablet on the side where people enter from the avenue.
  const AZ = 12.95, AW = 3.3, a = arch("pointed", 0, AZ, AW, 14).map(([u, z]) => [u, AZ + (z - AZ) * 0.72]); line(w, DARK, a.map(([u, z]) => [u * 1.12, AZ + (z - AZ) * 1.1]), 0.36, 0.12); for (const t of [0.13, 0.32, 0.68, 0.87]) voussoir(w, a, t, 0.5, 0.52, 0.2); { const z = AZ + AW * 0.866 * 0.72; w.block(STONE, -0.36, 0.36, z - 0.05, z + 0.46, 0.2); w.block(STONE, -0.24, 0.24, z + 0.42, z + 0.6, 0.18); }
  for (const s of [-1, 1]) { w.block(BRICK, s * 1.98 - 0.31, s * 1.98 + 0.31, 12.2, AZ - 0.32, 0.13); w.block(STONE, s * 1.98 - 0.42, s * 1.98 + 0.42, AZ - 0.34, AZ + 0.04, 0.22); w.block(DARK, s < 0 ? -1.65 : 0.36, s < 0 ? -0.36 : 1.65, AZ - 0.34, AZ - 0.16, 0.1); }
  if (tablet) { a.slice(1).forEach((q, i) => k.quad(CREAM, w.p(a[i][0], AZ + 0.02, 0.06), w.p(q[0], AZ + 0.02, 0.06), w.p(...q, 0.06), w.p(...a[i], 0.06))); w.block(STONE, -1.7, 1.7, AZ - 0.1, AZ + 0.03, 0.14); [["HOLINESS", 1.3], ["TO THE LORD", 0.98], ["THE HOUSE", 0.56], ["OF THE LORD", 0.24]].forEach(([t, z]) => letters(w, "paint #6b5a45", t, 0, AZ + z, 0.21, 0.075)); }
  // Brackets that climb under the white boards.
  for (const s of [-1, 1]) { for (let i = 1; i <= 7; i++) { const u = s * (0.55 + i * 0.66), z = roofAt(u) - 0.85; w.block(BRICK, u - 0.15, u + 0.15, z - 0.92, z + 0.1, 0.26); w.block(DARK, u - 0.1, u + 0.1, z - 1.08, z - 0.92, 0.17); } const u = s * (HW - 0.42); w.block(BRICK, u - 0.3, u + 0.3, 9.9, 11.5, 0.34); w.block(DARK, u - 0.16, u + 0.16, 10.15, 11.2, 0.355); w.block(BRICK, u - 0.2, u + 0.2, 9.68, 9.9, 0.28); w.block(DARK, u - 0.11, u + 0.11, 9.5, 9.68, 0.22); }
  const board = [[0, -1.02], [0.1, -0.98], [0.14, -0.72], [0.3, -0.66], [0.34, -0.36], [0.56, -0.28], [0.6, 0.02]];
  for (const s of [-1, 1]) for (let i = 0; i + 1 < drop.length; i++) { const [p, q] = s < 0 ? [[-drop[i + 1][0], drop[i + 1][1]], [-drop[i][0], drop[i][1]]] : [drop[i], drop[i + 1]]; for (let j = 0; j + 1 < board.length; j++) { const [[a0, b0], [a1, b1]] = [board[j], board[j + 1]]; k.quad(CREAM, w.p(p[0], p[1] + b0, a0), w.p(q[0], q[1] + b0, a0), w.p(q[0], q[1] + b1, a1), w.p(p[0], p[1] + b1, a1)); } }
  // The roof, its underside and its dark edge.
  const far = 0.66, near = -(o - back);
  for (const s of [-1, 1]) for (let i = 0; i + 1 < drop.length; i++) { const [p, q] = s < 0 ? [[-drop[i + 1][0], drop[i + 1][1]], [-drop[i][0], drop[i][1]]] : [drop[i], drop[i + 1]]; k.quad(SLATE, w.p(p[0], p[1] + 0.1, far), w.p(q[0], q[1] + 0.1, far), w.p(q[0], q[1] + 0.1, near), w.p(p[0], p[1] + 0.1, near)); k.quad(EDGE, w.p(p[0], p[1] - 0.02, far), w.p(q[0], q[1] - 0.02, far), w.p(q[0], q[1] + 0.1, far), w.p(p[0], p[1] + 0.1, far)); k.quad(CREAM, w.p(p[0], p[1] - 0.06, near * 0.4), w.p(q[0], q[1] - 0.06, near * 0.4), w.p(q[0], q[1] - 0.06, far), w.p(p[0], p[1] - 0.06, far)); }
  k.bar(EDGE, w.p(0, APEX + 0.13, far), w.p(0, APEX + 0.13, near), 0.2, 0.1); for (const s of [-1, 1]) k.bar(COPPER, w.p(s * HALF, FOOT + 0.05, far), w.p(s * HALF, FOOT + 0.05, -4.2), 0.16, 0.18);
  // The white block on its point, on two long brackets, with a small gable of its own.
  for (const s of [-1, 1]) for (const [z0, z1, q] of [[17.1, 17.5, 0.3], [17.5, 18.1, 0.42], [18.1, 18.75, 0.6]]) w.block(CREAM, s * 0.36 - 0.17, s * 0.36 + 0.17, z0, z1, q);
  w.block(CREAM, -0.6, 0.6, 18.55, 19.95, 0.76, { back: -0.55 }); w.block(CREAM, -0.7, 0.7, 18.5, 18.68, 0.88, { back: -0.6 }); w.block(CREAM, -0.76, 0.76, 19.9, 20.04, 0.98, { back: -0.75 }); { const p = (u, z, q) => w.p(u, z, q), A = [-0.84, 20.04], B = [0.84, 20.04], C = [0, 20.82]; k.tri(CREAM, p(...A, 0.94), p(...B, 0.94), p(...C, 0.94)); k.tri(CREAM, p(...B, -0.7), p(...A, -0.7), p(...C, -0.7)); k.quad(SLATE, p(...A, 1.04), p(...C, 1.04), p(...C, -0.82), p(...A, -0.82)); k.quad(SLATE, p(...C, 1.04), p(...B, 1.04), p(...B, -0.82), p(...C, -0.82)); line({ p }, WHITE, [[-0.78, 20.1], [0, 20.78], [0.78, 20.1]], 0.12, 1.05, 0.9); line({ p }, SHADE, Array.from({ length: 15 }, (_, i) => [0.32 * cos((i / 14) * 2 * PI), 19.28 + 0.32 * sin((i / 14) * 2 * PI)]), 0.09, 0.86, 0.76); }
  // The short sides of the wing.
  for (const s of [-1, 1]) { const m = [-n[1] * s, n[0] * s], c = [0, 0], from = back + (o - back) * 0 , ends = [from, o].map((v) => v * (-m[1] * n[0] + m[0] * n[1])), v = face(BRICK, m, min(...ends), max(...ends), HW, LOW, FOOT, { c }); v.done(); dress(v, [[ends[1] - Math.sign(ends[1]) * 0.42, 0.84]], { top: 11.2 }); brackets(v, v.u0, v.u1, FOOT - 0.3); v.course(CREAM, v.u0, v.u1, [[0.13, FOOT - 0.36], [0.2, FOOT - 0.25], [0.85, FOOT - 0.08]]); }
}
wing(S, 13.75, MY); wing(N, 13.75, MY); wing(E, 23.6, MX, { tablet: true }); wing(W, 23.6, MX, { entry: false });
// The gables' roofs run on to the middle, over the hipped roof between them.
for (const [n, o, to] of [[S, MY, 4.4], [N, MY, 4.4], [E, MX, 6], [W, MX, 6]]) { const p = (u, z, q) => [n[0] * q - n[1] * u, n[1] * q + n[0] * u, z]; for (const s of [-1, 1]) for (let i = 0; i + 1 < drop.length; i++) { const [a, b] = s < 0 ? [[-drop[i + 1][0], drop[i + 1][1]], [-drop[i][0], drop[i][1]]] : [drop[i], drop[i + 1]]; k.quad(SLATE, p(a[0], a[1] + 0.1, o), p(b[0], b[1] + 0.1, o), p(b[0], b[1] + 0.1, to), p(a[0], a[1] + 0.1, to)); } k.bar(EDGE, p(0, APEX + 0.13, o), p(0, APEX + 0.13, to), 0.2, 0.1); }
{ const X = MX + 0.62, Y = MY + 0.62, R = X - Y + 0.6, z = EAVE + 0.04, top = RIDGE + 0.2, a = [[-X, -Y, z], [X, -Y, z], [X, Y, z], [-X, Y, z]], l = [-R, 0, top], r = [R, 0, top]; k.quad(SLATE, a[0], a[1], r, l); k.quad(SLATE, a[2], a[3], l, r); k.tri(SLATE, a[1], a[2], r); k.tri(SLATE, a[3], a[0], l); for (const [p, q] of [[a[0], l], [a[3], l], [a[1], r], [a[2], r], [l, r]]) k.bar(EDGE, [p[0], p[1], p[2] + 0.04], [q[0], q[1], q[2] + 0.04], 0.16, 0.08); }

// ---- The corner towers ----

const oct = (x, y, ap) => gon(x, y, ap / cos(PI / 8), 8, 22.5);
for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
  const c = [sx * TX, sy * TY], H = AP * tan(PI / 8), TOP = 15.35;
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4, n = [cos(a), sin(a)].map((v) => (abs(v) < 1e-9 ? 0 : v)), diag = i % 2 === 1, x = n[0] * sx, y = n[1] * sy, w = face(BRICK, n, -H, H, AP, LOW, TOP, { c }), seen = x + y > -0.1 && !(x < -0.8 || y < -0.8);
    if (seen) {
      w.window(0, 13.05, 14.45, 0.72, { deep: 0.24, glass: CREAM, frame: CREAM, jamb: CREAM, bars: 1, bar: 0.06 }); art(w, 0, 13.12, 14.38, 0.54, -0.2, { pointed: false, rows: 3 }); w.block(CREAM, -0.32, 0.32, 13.72, 13.8, -0.1, { back: -0.24 }); w.block(STONE, -0.5, 0.5, 12.87, 13.05, 0.12); w.block(STONE, -0.13, 0.13, 14.5, 14.86, 0.12); w.block(STONE, -0.2, 0.2, 14.84, 14.95, 0.16); for (const s of [-1, 1]) { w.block(STONE, s * 0.52 - 0.17, s * 0.52 + 0.17, 14.4, 14.68, 0.1); w.block(CREAM, s * 0.4 - 0.04, s * 0.4 + 0.04, 13.05, 14.45, 0.05); } line(w, DARK, low(0, 14.56, 0.9, 0.1), 0.2, 0.06);
      if (diag) upper(w, 0, 6.75, 9.15, 0.94, { long: 0.3 }); else blind(w, 0, 6.75, 9.15, 0.86, true);
      if (diag && x > 0 && y > 0) door(w, 0, 1.3, 2.6, { deep: 0.4, single: true }); else if (diag) lower(w, 0, 1.15, 3.7, 0.94); else blind(w, 0, 1.15, 4.15, 0.86, false);
    }
    w.done(); if (!seen) continue; w.block(STONE, -H, H, LOW, 0.62, 0.14); w.course(STONE, -H - 0.05, H + 0.05, [[0.14, 0.62], [0.14, 0.7], [0, 0.86]]);
    w.block(BRICK, -H, H, 11.0, 11.16, 0.08); w.block(DARK, -H + 0.25, H - 0.25, 11.3, 11.85, -0.001, { back: -0.06 }); for (const [z0, z1] of [[11.2, 11.32], [11.84, 11.96]]) w.block(BRICK, -H, H, z0, z1, 0.09); for (const s of [-1, 1]) w.block(BRICK, s * (H - 0.13) - 0.13, s * (H - 0.13) + 0.13, 11.3, 11.86, 0.08);
  }
  const o8 = oct(...c, AP); k.molding(STONE, o8, LEDGE(BELT, 0.17)); k.molding(BRICK, o8, [[0, 12.35], [0.07, 12.4], [0.07, 12.52], [0, 12.58]]);
  k.molding(CREAM, o8, [[0, TOP - 0.25], [0.1, TOP - 0.2], [0.13, TOP + 0.12], [0.3, TOP + 0.22], [0.36, TOP + 0.5], [0.62, TOP + 0.66], [0.66, TOP + 0.86]]); k.molding(EDGE, o8, [[0.62, TOP + 0.84], [0.76, TOP + 0.86], [0.78, TOP + 0.98], [0.7, TOP + 1]]);
  // The slate cap, which flares at its foot, and its copper finial.
  const z0 = TOP + 0.98, high = 24.75, R = AP + 0.76, caps = [[1, 0], [0.86, 0.075], [0.745, 0.165], [0.645, 0.27], [0.5, 0.43], [0.345, 0.61], [0.19, 0.79], [0.045, 1]].map(([r, t]) => [R * r, z0 + (high - z0) * t]);
  k.skin(SLATE, caps.map(([r, z]) => [oct(...c, r), z])); for (let i = 0; i < 8; i++) for (let j = 0; j + 1 < caps.length; j++) k.bar(EDGE, [...oct(...c, caps[j][0])[i], caps[j][1] + 0.02], [...oct(...c, caps[j + 1][0])[i], caps[j + 1][1] + 0.02], 0.08);
  k.lathe(COPPER, ...c, [[0.2, high - 0.15], [0.24, high], [0.13, high + 0.1], [0.1, high + 0.3], [0.3, high + 0.42], [0.36, high + 0.58], [0.28, high + 0.76], [0.1, high + 0.86], [0.1, high + 0.98], [0.19, high + 1.04], [0.1, high + 1.12], [0.055, high + 1.5], [0.045, high + 2.2], [0.09, high + 2.26], [0.01, high + 2.7]], 14);
  // Steps up to the corner door, between stone blocks with round caps, and a lamp on each side.
  const d = [sx * Math.SQRT1_2, sy * Math.SQRT1_2], deg = (Math.atan2(d[1], d[0]) * 180) / PI, q = (f, g) => [c[0] + d[0] * f - d[1] * g, c[1] + d[1] * f + d[0] * g]; k.prism(STONE, rect(...q(AP + 0.65, 0), 1.3, 1.9, deg), LOW, 0); for (let i = 0; i < 7; i++) k.prism(STONE, rect(...q(AP + 1.3 + 0.17 + i * 0.34, 0), 0.34, 1.9, deg), LOW, -(i + 1) * 0.165);
  for (const s of [-1, 1]) { k.prism(STONE, rect(...q(AP + 1.9, s * 1.12), 3.4, 0.34, deg), LOW, -0.55); const e = q(AP + 3.45, s * 1.12); k.prism(STONE, rect(...e, 0.62, 0.62, deg), LOW, -0.3); k.lathe(STONE, ...e, [[0.36, -0.3], [0.38, -0.2], [0.33, -0.12], [0.28, 0.06], [0.14, 0.2], [0.01, 0.24]], 14); const r = [q(AP + 0.2, s * 1.05), q(AP + 1.3, s * 1.05), q(AP + 3.5, s * 1.05)]; k.bar(IRON, [...r[0], 0.95], [...r[1], 0.95], 0.05); k.bar(IRON, [...r[1], 0.95], [...r[2], -0.2], 0.05); for (const [p, a, b] of [[r[0], -0.4, 0.95], [r[1], -0.5, 0.95], [r[2], -0.4, -0.2]]) k.bar(IRON, [...p, a], [...p, b], 0.045); const l = q(AP + 0.75, s * 1.08); post(l, 0, 2.5); }
}
/** An iron lamp with a lantern. */
function post([x, y], z, high) { k.lathe(IRON, x, y, [[0.17, z], [0.17, z + 0.12], [0.09, z + 0.3], [0.055, z + 0.5], [0.045, z + high - 0.5], [0.1, z + high - 0.42], [0.06, z + high - 0.36]], 10); k.lathe(GLOW, x, y, [[0.09, z + high - 0.36], [0.15, z + high]], 6); k.lathe(IRON, x, y, [[0.19, z + high - 0.01], [0.12, z + high + 0.12], [0.03, z + high + 0.2], [0.01, z + high + 0.32]], 6); }

// ---- The white tower ----

{ const B = 4.62, z0 = 13.5, z1 = 21.2;
  for (const n of [N, S, E, W]) { const w = face(WHITE, n, -B, B, B, z0, z1); w.done(); for (const s of [-1, 1]) { w.block(WHITE, s * (B - 0.42) - 0.42, s * (B - 0.42) + 0.42, z0, z1 - 1.05, 0.12); line(w, SHADE, [[s * (B - 0.42) - 0.2, 16], [s * (B - 0.42) - 0.2, 19.8], [s * (B - 0.42) + 0.2, 19.8], [s * (B - 0.42) + 0.2, 16]], 0.05, 0.15); }
    line(w, WHITE, [[-3.5, 14.5], [3.5, 14.5], [3.5, 19.7], [-3.5, 19.7], [-3.5, 14.5]], 0.16, 0.1); line(w, SHADE, [[-3.2, 14.8], [3.2, 14.8], [3.2, 19.4], [-3.2, 19.4], [-3.2, 14.8]], 0.07, 0.05); w.course(WHITE, -B - 0.1, B + 0.1, [[0, z1 - 1.12], [0.16, z1 - 1.08], [0.2, z1 - 0.94], [0.06, z1 - 0.9]]); for (const u of [-3, 0, 3]) line(w, SHADE, [[u - 1.25, z1 - 0.72], [u + 1.25, z1 - 0.72], [u + 1.25, z1 - 0.2], [u - 1.25, z1 - 0.2], [u - 1.25, z1 - 0.72]], 0.05, 0.05); }
  const sq = rect(0, 0, B * 2, B * 2), T = z1 + 0.92; k.molding(WHITE, sq, [[0, z1 - 0.05], [0.14, z1], [0.18, z1 + 0.2], [0.36, z1 + 0.32], [0.5, z1 + 0.5], [0.58, z1 + 0.78], [0.62, T]]); k.molding(EDGE, sq, [[0.6, T - 0.02], [0.68, T], [0.68, T + 0.07], [0.5, T + 0.08]]); k.flat(SHADE, rect(0, 0, B * 2 + 1.25, B * 2 + 1.25), T + 0.03);
  // A low rail with an urn on each post.
  const r = B + 0.28; for (const n of [N, S, E, W]) { const w = face(WHITE, n, -r, r, r, T, T + 0.02); w.block(WHITE, -r, r, T, T + 0.12, 0.06, { back: -0.08 }); w.block(WHITE, -r, r, T + 0.42, T + 0.52, 0.08, { back: -0.1 }); for (let i = 0; i < 44; i++) { const u = -r + ((i + 0.5) * 2 * r) / 44; w.block(WHITE, u - 0.05, u + 0.05, T + 0.1, T + 0.44, 0.03, { back: -0.05 }); } }
  for (const x of [-1, -0.34, 0.34, 1]) for (const y of [-1, -0.34, 0.34, 1]) { if (abs(x) < 1 && abs(y) < 1) continue; const big = abs(x) === 1 && abs(y) === 1 ? 1.2 : 0.95; k.box(WHITE, x * r, y * r, 0.44 * big, 0.44 * big, T, T + 0.6); k.box(WHITE, x * r, y * r, 0.56 * big, 0.56 * big, T + 0.6, T + 0.68); k.lathe(WHITE, x * r, y * r, [[0.1, 0.66], [0.08, 0.76], [0.2, 0.86], [0.25, 1], [0.22, 1.12], [0.08, 1.2], [0.1, 1.28], [0.06, 1.42], [0.01, 1.58]].map(([a, z]) => [a * big, T + 0.68 + (z - 0.66) * big]), 12); }
  // The lantern: eight sides, each with a pointed window of two lights.
  const L = 3.22, h = L * tan(PI / 8), z3 = 28.15;
  for (let i = 0; i < 8; i++) { const a = (i * PI) / 4, w = face(WHITE, [cos(a), sin(a)], -h, h, L, T, z3), sill = T + 0.85, sp = 25.35;
    w.window(0, sill, sp, 1.5, { arch: "pointed", deep: 0.34, steps: 2, glass: WHITE, frame: WHITE, jamb: WHITE, bars: 1, bar: 0.07, parts: 12 }); w.done(); for (const s of [-1, 1]) { const u = s * 0.29; art(w, u, sill + 0.1, sp + 0.05, 0.46, -0.29, { rows: 5 }); line(w, WHITE, [[u - 0.27, sill], ...arch("pointed", u, sp + 0.05, 0.54, 8), [u + 0.27, sill]], 0.08, -0.18, -0.34); } { const q = [[0, sp + 0.28], [0.17, sp + 0.56], [0, sp + 0.92], [-0.17, sp + 0.56]]; k.quad(TEAL, ...q.map((v) => w.p(...v, -0.28))); line(w, WHITE, [...q, q[0]], 0.06, -0.2, -0.34); } w.block(WHITE, -0.7, 0.7, sp - 0.35, sp - 0.24, -0.18, { back: -0.34 }); w.block(WHITE, -0.9, 0.9, sill - 0.16, sill, 0.1);
    line(w, WHITE, arch("pointed", 0, sp, 1.76, 12), 0.13, 0.09); line(w, WHITE, arch("pointed", 0, sp - 0.05, 2.14, 12), 0.12, 0.14); w.block(WHITE, -0.13, 0.13, sp + 1.72, sp + 2.18, 0.2); w.block(WHITE, -0.2, 0.2, sp + 2.14, sp + 2.24, 0.24);
    for (const s of [-1, 1]) { const u = s * (h - 0.12); w.block(WHITE, u - 0.13, u + 0.13, T, z3 - 0.4, 0.13); w.block(SHADE, u - 0.17, u + 0.17, sp - 0.2, sp - 0.02, 0.19); line(w, SHADE, [[s * 1.05, sp + 1.15], [s * 1.05, z3 - 0.52], [s * 0.3, z3 - 0.52]], 0.04, 0.03); } line(w, SHADE, [[-h + 0.2, z3 - 0.02], [h - 0.2, z3 - 0.02], [h - 0.2, z3 + 0.3], [-h + 0.2, z3 + 0.3], [-h + 0.2, z3 - 0.02]], 0.05, 0.16, 0.08); }
  const o8 = oct(0, 0, L); k.molding(WHITE, o8, [[0, z3 - 0.36], [0.16, z3 - 0.3], [0.16, z3 - 0.16], [0.1, z3 - 0.12], [0.1, z3 + 0.4], [0.26, z3 + 0.5], [0.34, z3 + 0.68], [0.6, z3 + 0.84], [0.68, z3 + 1.02]]); k.molding(EDGE, o8, [[0.66, z3 + 1], [0.78, z3 + 1.02], [0.78, z3 + 1.12], [0.66, z3 + 1.14]]);
  const f0 = z3 + 1.1, tip = 41.5, R = L + 0.76, cap = [[1, 0], [0.87, 0.028], [0.75, 0.066], [0.645, 0.112], [0.555, 0.17], [0.48, 0.245], [0.405, 0.345], [0.325, 0.47], [0.235, 0.62], [0.14, 0.79], [0.05, 0.96], [0.04, 1]].map(([q, t]) => [R * q, f0 + (tip - f0) * t]);
  k.skin(SLATE, cap.map(([q, z]) => [oct(0, 0, q), z])); for (let i = 0; i < 8; i++) { for (let j = 0; j + 1 < cap.length; j++) k.bar(EDGE, [...oct(0, 0, cap[j][0])[i], cap[j][1] + 0.02], [...oct(0, 0, cap[j + 1][0])[i], cap[j + 1][1] + 0.02], 0.07); }
  // The spire ends in a plain round gold cap. The statue above it is left out on purpose, because a sculpture has its own protection.
  k.lathe(EDGE, 0, 0, [[0.2, tip - 0.35], [0.24, tip - 0.1], [0.22, tip]], 14); k.lathe(GOLD, 0, 0, [[0.2, tip - 0.06], [0.36, tip + 0.02], [0.46, tip + 0.16], [0.5, tip + 0.3], [0.44, tip + 0.42], [0.3, tip + 0.5], [0.24, tip + 0.62], [0.01, tip + 0.64]], 22);
}
// Its floor lies above the gardens, up seven steps. The grounds have the same number.
for (const p of k.s.sets.values()) for (let i = 1; i < p.length; i += 3) p[i] += 1.15;
k.save(out);
