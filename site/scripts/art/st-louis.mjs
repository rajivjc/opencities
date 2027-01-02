// Four stone landmarks of St. Louis: the Old Courthouse, Union Station with its clock tower and train shed, the Cathedral Basilica of Saint Louis, and the Saint Louis Art Museum.
// Plans are from OpenStreetMap. Heights of roofs, eaves, domes and towers are from the 2017 USGS laser scan (USGS_LPC_MO_StLouis_2017_LAS_2018), read at each spot.
// Windows, columns, colors and small parts are estimated from openly licensed photos on Wikimedia Commons, listed at each building.
// Each building is drawn in meters on its own axes, [right, back] on the plan with the ground at zero, and turned to its place at the end.
// Run with: node site/scripts/art/st-louis.mjs places/us/st-louis [id...]
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { addLandmark } from "../../../packages/opencities/src/builder/landmark.mjs";
import { box, grow, masonry, sides } from "./masonry.mjs";
import { cross, dot, sub } from "./tools.mjs";

const { PI, cos, sin, sqrt } = Math, SOUTH = 0, EAST = 1, NORTH = 2, WEST = 3;

/** More tools on top of masonry.mjs, for the parts these four share. */
function builder() {
  const k = masonry(), P = (u, v, y) => [u, y, -v];
  /** A flat piece that faces `out`, whichever way its corners were listed. */
  k.face = (m, out, ...p) => { const q = dot(cross(sub(p[1], p[0]), sub(p[2], p[0])), out) < 0 ? [...p].reverse() : p; for (let i = 1; i + 1 < q.length; i++) k.s.tri(m, q[0], q[i], q[i + 1]); };
  /** A roof with one ridge over [u0, u1] by [v0, v1]. `cut` is how far each end of the ridge stands in, so 0 is a gable and more is a slope. */
  k.ridge = (m, wall, [u0, u1, v0, v1], eave, top, along, { cut = [0, 0], over = 0.4 } = {}) => {
    const flip = along === "v", Q = (a, b, y) => (flip ? P(b, a, y) : P(a, b, y)), [a0, a1, b0, b1] = flip ? [v0, v1, u0, u1] : [u0, u1, v0, v1], mid = (b0 + b1) / 2, dip = ((top - eave) / ((b1 - b0) / 2)) * over;
    const [e0, e1] = [cut[0] ? a0 - over : a0 - 0.15, cut[1] ? a1 + over : a1 + 0.15], r0 = cut[0] ? a0 + cut[0] : e0, r1 = cut[1] ? a1 - cut[1] : e1, up = [0, 1, 0], y = eave - dip;
    k.face(m, up, Q(e0, b0 - over, y), Q(e1, b0 - over, y), Q(r1, mid, top), Q(r0, mid, top));
    k.face(m, up, Q(e0, b1 + over, y), Q(e1, b1 + over, y), Q(r1, mid, top), Q(r0, mid, top));
    for (const [c, e, r, a, s] of [[cut[0], e0, r0, a0, -1], [cut[1], e1, r1, a1, 1]]) {
      if (c) k.face(m, up, Q(e, b0 - over, y), Q(e, b1 + over, y), Q(r, mid, top));
      else { const out = flip ? [0, 0, -s] : [s, 0, 0]; k.face(wall, out, Q(a, b0, eave), Q(a, b1, eave), Q(a, mid, top)); }
    }
  };
  /** A cone or pyramid cap. */
  k.cap = (m, plan, y, [u, v, top]) => plan.forEach((a, i) => { const b = plan[(i + 1) % plan.length], mid = [(a[0] + b[0]) / 2 - u, 1, -((a[1] + b[1]) / 2 - v)]; k.face(m, mid, P(...a, y), P(...b, y), P(u, v, top)); });
  /** Rows of windows on one side. A row is { y0, y1, wide, n, arch, from, to, deep }. */
  k.windows = (m, f, u0, u1, y0, y1, d, rows, glass = "glass #3b444a") => {
    const holes = rows.flatMap(({ y0: a, y1: b, wide, n, arch = false, from = u0, to = u1, deep = 0.35 }) => Array.from({ length: n }, (_, i) => { const u = from + ((to - from) * (i + 0.5)) / n; return { u0: u - wide / 2, u1: u + wide / 2, y0: a, y1: b, deep, arch, fill: (h, e) => k.pane(glass, f, h.u0, h.u1, h.y0, h.y1, e) }; }));
    k.wall(m, f, u0, u1, y0, y1, d, holes);
  };
  /** A block with the same rows of windows on the sides asked for, and plain walls on the rest. */
  k.block4 = (m, plan, y0, y1, rows = {}) => sides(plan).forEach((f, i) => k.windows(m, f, -f.long / 2, f.long / 2, y0, y1, 0, rows[i] ?? []));
  k.P = P;
  return k;
}
const circle = (u, v, r, n = 24, from = 0) => Array.from({ length: n }, (_, i) => { const a = ((i + from) / n) * 2 * PI; return [u + r * cos(a), v + r * sin(a)]; });
const count = (long, pitch) => Math.max(1, Math.round(long / pitch));

/** Photos: https://commons.wikimedia.org/wiki/Category:Old_Courthouse_(St._Louis) */
function courthouse() {
  const k = builder(), W = "stone #dcd7cb", T = "stone #cdc7b9", R = "metal #8b8f90", G = "copper #8fb5a4", glass = "glass #3a4145";
  const EAVE = 15.4, TOP = 18.1, floors = (n) => [{ y0: 2.9, y1: 6.2, wide: 1.35, n }, { y0: 8.4, y1: 11.6, wide: 1.35, n }];
  const body = (plan, skip = []) => {
    sides(plan).forEach((f, i) => {
      if (skip.includes(i)) return;
      const h = f.long / 2, n = count(f.long, 3.7);
      k.pane(T, f, -h, h, -2, 1.5, 0.12);
      k.windows(W, f, -h, h, 1.5, EAVE, 0, floors(n), glass);
      // Flat columns between the windows carry a plain band and a ledge.
      for (let j = 0; j <= n; j++) { const u = -h + 0.45 + ((f.long - 0.9) * j) / n; k.block(W, f, u - 0.4, u + 0.4, 1.5, 12.6, 0, 0.18); }
      k.mould(T, f, -h, h, [[0.2, 12.6], [0.28, 13], [0.28, 14.3], [0.75, 14.7], [0.8, EAVE], [0, EAVE + 0.05]]);
    });
  };
  // Four wings around the dome, each with a low roof.
  const long = [-29, 33.4, -10.4, 10.3], tall = [-10.3, 10.4, -34.4, 36];
  for (const end of [[[-29, -10.3, long[2], long[3]], [EAST]], [[10.4, 33.4, long[2], long[3]], [WEST]], [[tall[0], tall[1], -34.4, -10.4], [NORTH]], [[tall[0], tall[1], 10.3, 36], [SOUTH]]]) body(box(...end[0]), end[1]);
  k.ridge(R, W, long, EAVE, TOP, "u", { over: 0.8 }); k.ridge(R, W, tall, EAVE, TOP, "v", { over: 0.8 });
  // The square blocks at the ends of the north and south wings, with a gable on each outer side.
  for (const [v0, v1] of [[20.2, 33.8], [-32.9, -19.9]]) for (const s of [-1, 1]) {
    const [u0, u1] = s < 0 ? [-19.1, -10.3] : [10.4, 19];
    body(box(u0, u1, v0, v1), [s < 0 ? EAST : WEST]);
    k.ridge(R, W, s < 0 ? [u0, 0, v0, v1] : [0, u1, v0, v1], EAVE, 17.4, "u", { over: 0.8 });
  }
  // Raised edges of the gables.
  const gable = (f, half, base, top, d) => { for (const s of [-1, 1]) k.slab(T, f, s < 0 ? [[-half, base], [0, top], [0, top + 0.45], [-half, base + 0.45]] : [[0, top], [half, base], [half, base + 0.45], [0, top + 0.45]], d, d + 0.7); };
  // The two great porches, with six fluted columns and steps down to the street.
  for (const [u0, u1, side] of [[33.4, 38.2, EAST], [-32.4, -29, WEST]]) {
    const plan = box(u0, u1, long[2], long[3]), f = sides(plan)[side], h = f.long / 2;
    k.lid(T, plan, 1.5); sides(plan).forEach((q) => k.pane(T, q, -q.long / 2, q.long / 2, -2, 1.5, 0));
    for (let i = 0; i < 6; i++) { const w = -h + 1.1 + ((f.long - 2.2) * i) / 5, [u, , v] = f.at(w, 0, -1); k.turned(W, u, -v, [[0.98, 1.5], [0.95, 1.9], [0.86, 2], [0.86, 6], [0.7, 12.1], [1, 12.5], [1, 12.8]], 14); }
    const beam = box(u0, u1, long[2], long[3]);
    k.lid(T, beam, 12.8, true); sides(beam).forEach((q, i) => { if (i === (side === EAST ? WEST : EAST)) return; k.mould(T, q, -q.long / 2, q.long / 2, [[-0.1, 12.8], [0, 13], [0, 14.3], [0.6, 14.7], [0.7, EAVE], [0, EAVE + 0.05]]); });
    k.ridge(R, W, side === EAST ? [u0 - 0.2, u1, long[2], long[3]] : [u0, u1 + 0.2, long[2], long[3]], EAVE, TOP, "u", { over: 0.8 });
    gable(f, h + 0.7, EAVE - 0.1, TOP, 0);
    for (let i = 0; i < 5; i++) k.block(T, f, -h + 1.8, h - 1.8, -2, 1.3 - i * 0.28, 0, 0.45 * (i + 1));
    // Three doors behind the columns.
    const back = sides(side === EAST ? box(-29, 33.4, long[2], long[3]) : box(-29, 33.4, long[2], long[3]))[side];
    for (const w of [-3.7, 0, 3.7]) k.block("wood #6d4630", back, w - 0.9, w + 0.9, 1.5, 5.4, 0, 0.2);
  }
  for (const [plan, side] of [[box(...tall), NORTH], [box(...tall), SOUTH]]) { const f = sides(plan)[side]; gable(f, f.long / 2 + 0.5, EAVE - 0.1, TOP, 0); }
  // The round base of the dome, a ring of columns with windows, a ring of round windows and the ribbed copper dome.
  k.s.skin(W, [[10.6, 12], [10.6, 18.2], [10.35, 18.6], [10.2, 25.2], [10.5, 25.4], [10.5, 26]].map(([r, y]) => circle(0, 0, r, 32).map((p) => k.P(...p, y))), { cap: true });
  sides(circle(0, 0, 9.2, 24)).forEach((f) => { k.windows(W, f, -f.long / 2, f.long / 2, 26, 31, 0, [{ y0: 26.5, y1: 30, wide: 1.1, n: 1, arch: true, deep: 0.3 }], glass); });
  for (let i = 0; i < 24; i++) { const a = (i / 24) * 2 * PI; k.turned(W, 9.95 * cos(a), 9.95 * sin(a), [[0.36, 26], [0.3, 26.3], [0.27, 30.4], [0.4, 30.8], [0.4, 31]], 8); }
  k.s.skin(T, [[9.2, 31], [10.3, 31.02], [10.35, 31.4], [10.85, 31.6], [10.9, 32], [9.3, 32.1]].map(([r, y]) => circle(0, 0, r, 48).map((p) => k.P(...p, y))), { cap: false });
  k.s.skin(W, [[9.25, 32], [9.15, 34.7], [9.5, 34.85], [9.5, 35.2], [8.95, 35.3]].map(([r, y]) => circle(0, 0, r, 48).map((p) => k.P(...p, y))), { cap: false });
  sides(circle(0, 0, 9.3, 24)).forEach((f) => { k.hoop(T, f, [0, 33.4], [[0.72, 0.02], [0.66, 0.16], [0.5, 0.16]], 12); k.hoop(glass, f, [0, 33.4], [[0.5, 0.08], [0, 0.08]], 12); });
  const curve = Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * 1.14; return [8.9 * cos(a), 35.3 + 8.9 * sin(a)]; });
  k.s.skin(G, curve.map(([r, y]) => circle(0, 0, r, 48).map((p) => k.P(...p, y))), { cap: true });
  for (let i = 0; i < 24; i++) { const a = (i / 24) * 2 * PI; for (let j = 0; j + 1 < curve.length; j++) { const at = ([r, y]) => k.P((r + 0.06) * cos(a), (r + 0.06) * sin(a), y); k.s.bar("copper #7fa595", at(curve[j]), at(curve[j + 1]), 0.22); } }
  // The lantern, with eight openings, a small dome, a gilded ball and the flagpole.
  k.turned(W, 0, 0, [[4, 43.2], [3.9, 44.3], [3.3, 44.5], [3.2, 45.5], [2.6, 45.6], [2.5, 46.2]], 16);
  k.turned(glass, 0, 0, [[1.5, 46.2], [1.5, 49.6]], 16);
  for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * 2 * PI; k.turned(W, 2 * cos(a), 2 * sin(a), [[0.34, 46.2], [0.3, 49.6]], 8); }
  k.turned(T, 0, 0, [[2.3, 49.6], [2.65, 49.9], [2.65, 50.3], [2, 50.5], [1.7, 51.6], [1.75, 51.8]], 16);
  k.turned(G, 0, 0, [[1.65, 51.8], [1.4, 52.7], [0.8, 53.6], [0.35, 54], [0.3, 55]], 16);
  k.turned("gold #c79a4a", 0, 0, [[0.2, 55], [0.6, 55.4], [0.6, 55.9], [0.1, 56.4]], 10);
  k.s.bar("metal #d9dcdc", k.P(0, 0, 56.2), k.P(0, 0, 66), 0.16);
  // Chimneys along the roofs.
  for (const [u, v] of [[-8.6, 24], [8.7, 24], [-8.6, -24], [8.7, -24], [-24, 8.4], [27, 8.4], [-24, -8.6], [27, -8.6]]) k.square(W, u, v, [[0.6, 15], [0.6, 18], [0.75, 18.1], [0.75, 18.4]]);
  return k;
}

const TILE = "tile #8c3d2b", STONE = "stone #a89b85", DARK = "stone #94876f";
/** The head house of Union Station, without the clock tower. Zero on its axes is its south-west corner. Photos: https://commons.wikimedia.org/wiki/Category:St._Louis_Union_Station */
function station() {
  const k = builder(), W = STONE, glass = "glass #353c40";
  const storeys = (long, top, pitch = 3.6) => [{ y0: 1, y1: 4.2, wide: 1.9, n: count(long, 4.8), arch: true }, ...[[6.2, 9], [11.2, 13.8], [15.6, 17.8]].filter(([, y]) => y < top - 0.8).map(([y0, y1]) => ({ y0, y1, wide: 1.25, n: count(long, pitch) }))];
  const base = (plan) => sides(plan).forEach((f) => k.mould(DARK, f, -f.long / 2, f.long / 2, [[0.25, -3], [0.25, 0.7], [0, 0.8]]));
  const house = (plan, top, pitch) => { base(plan); sides(plan).forEach((f) => { const h = f.long / 2; k.windows(W, f, -h, h, 0.7, top, 0, storeys(f.long, top, pitch), glass); k.mould(DARK, f, -h, h, [[0, 5.1], [0.18, 5.25], [0.18, 5.5], [0, 5.6]]); k.mould(DARK, f, -h, h, [[0, top - 0.6], [0.35, top - 0.3], [0.35, top], [0, top + 0.05]]); }); };
  /** A round tower with a pointed roof. */
  const turret = (u, v, r, wall, top) => {
    k.turned(DARK, u, v, [[r + 0.2, -3], [r + 0.2, 0.7], [r, 0.8]], 20);
    sides(circle(u, v, r, 16)).forEach((f, i) => k.windows(W, f, -f.long / 2, f.long / 2, 0.7, wall, 0, i % 2 ? [{ y0: 2, y1: 4.4, wide: 0.7, n: 1 }, { y0: 8.6, y1: 11.2, wide: 0.7, n: 1, arch: true }, { y0: wall - 4.4, y1: wall - 1.8, wide: 0.7, n: 1 }] : [], glass));
    k.turned(DARK, u, v, [[r, wall - 0.5], [r + 0.35, wall - 0.2], [r + 0.35, wall]], 20);
    k.turned(TILE, u, v, [[r + 0.5, wall - 0.05], [0.12, top]], 20); k.turned(DARK, u, v, [[0.16, top - 0.2], [0.16, top + 0.9]], 6);
  };
  /** A stone gable that stands up from the edge of a roof, with windows. */
  const dormer = (f, u, wide, y0, y1, top, deep) => {
    k.slab(W, f, [[u - wide / 2, y0], [u + wide / 2, y0], [u + wide / 2, y1], [u + wide * 0.28, y1 + (top - y1) * 0.45], [u, top], [u - wide * 0.28, y1 + (top - y1) * 0.45], [u - wide / 2, y1]], -0.5, 0.12);
    for (const s of wide > 3 ? [-1, 1] : [0]) k.block(glass, f, u + s * wide * 0.2 - 0.45, u + s * wide * 0.2 + 0.45, y0 + 0.6, y1 - 0.3, 0.1, 0.16);
    const roofs = [[-1, u - wide / 2, u], [1, u, u + wide / 2]];
    for (const [s, a, b] of roofs) { const p = s < 0 ? [f.at(a, y1, 0), f.at(b, top - 0.5, 0), f.at(b, top - 0.5, -deep), f.at(a, y1, -deep)] : [f.at(a, top - 0.5, 0), f.at(b, y1, 0), f.at(b, y1, -deep), f.at(a, top - 0.5, -deep)]; k.face(TILE, [0, 1, 0], ...p); }
    for (const s of [-1, 1]) { const e = u + (s * wide) / 2; k.s.quad(W, ...(s > 0 ? [f.at(e, y0, 0), f.at(e, y0, -deep), f.at(e, y1, -deep), f.at(e, y1, 0)] : [f.at(e, y0, -deep), f.at(e, y0, 0), f.at(e, y1, 0), f.at(e, y1, -deep)])); }
  };
  // The west end, with its ridge across the building.
  const west = box(0, 18.6, 0, 26.6); house(west, 18.4); k.ridge(TILE, W, [0, 18.6, 0, 26.6], 18.4, 29.9, "v", { over: 0.5 });
  for (const side of [SOUTH, NORTH]) { const f = sides(west)[side]; for (const u of [-2.6, 0, 2.6]) k.block(glass, f, u - 0.6, u + 0.6, 19.8, 22.6, 0, 0.06); k.slab(DARK, f, [[-9.5, 18.1], [0, 30.1], [0, 31], [-9.5, 19]], -0.4, 0.3); k.slab(DARK, f, [[0, 30.1], [9.5, 18.1], [9.5, 19], [0, 31]], -0.4, 0.3); }
  // The long wing, with a lower terrace along the street in front.
  const wing = box(18.6, 87, 0, 17.2); house(wing, 19.8); k.ridge(TILE, W, [18.6, 87, 0, 17.2], 19.8, 27.1, "u", { over: 0.5 });
  const front = box(18.6, 88, 17, 25.1); base(front); sides(front).forEach((f, i) => { if (i === SOUTH) return; const h = f.long / 2; k.windows(W, f, -h, h, 0.7, 10.7, 0, storeys(f.long, 10.7), glass); k.mould(DARK, f, -h, h, [[0, 10.2], [0.3, 10.5], [0.3, 11.5], [0, 11.5]]); }); k.lid(DARK, front, 10.75);
  { const n = sides(wing)[NORTH], s = sides(wing)[SOUTH]; for (const u of [28.5, 45, 60, 76]) dormer(n, 52.8 - u, 5.4, 19.4, 22.3, 26, 5); for (const u of [26, 35, 45, 55, 65, 75]) dormer(s, u - 52.8, 2.6, 19.4, 21.6, 23.6, 4); }
  // The grand hall in the middle, with a tall roof and two round towers at the front.
  const hall = [87, 137.2, 0, 29.2], plan = box(...hall); house(plan, 20.8, 4.2); k.ridge(TILE, W, hall, 20.8, 34.1, "u", { cut: [18.5, 17], over: 0.5 });
  { const f = sides(plan)[NORTH], at = (u) => 112.1 - u; for (const [u, w, t] of [[105, 5, 28.4], [112.5, 6, 29.4], [120, 5, 28.4]]) dormer(f, at(u), w, 20.4, 24.2, t, 7); for (const u of [100, 125]) dormer(f, at(u), 2.6, 20.4, 22.6, 25, 4);
    // Three broad arches and a glass canopy at the entrance.
    for (const u of [106.5, 112.5, 118.5]) { k.hoop(DARK, f, [at(u), 3.2], [[2.7, 0.02], [2.6, 0.3], [2, 0.3]], 16, 0, 0.5); k.hoop("glass #2c3236", f, [at(u), 3.2], [[2, 0.12], [0, 0.12]], 16, 0, 0.5); k.block("glass #2c3236", f, at(u) - 2, at(u) + 2, 0, 3.2, 0, 0.12); }
    k.block("metal #4a4d4c", f, at(120), at(105), 5.4, 5.7, 0, 4); }
  turret(90.3, 27.2, 3.9, 19.6, 30.6); turret(134.5, 27.2, 3.4, 19.6, 29.6);
  // The part behind the clock tower.
  const link = box(137.2, 153.7, 0, 17); house(link, 19.8); k.ridge(TILE, W, [137.2, 153.7, 0, 17], 19.8, 27.2, "u", { over: 0.5 });
  const step = box(137.2, 145.8, 17, 25); base(step); sides(step).forEach((f, i) => { if (i !== SOUTH) k.windows(W, f, -f.long / 2, f.long / 2, 0.7, 10.8, 0, storeys(f.long, 10.8), glass); }); k.lid(DARK, step, 10.8);
  // The east end, square with a steep roof that comes to a point, and small pointed towers at the corners.
  const east = box(153.7, 173.2, 0, 25.2); house(east, 23.4);
  k.cap(TILE, grow(east, 0.5), 23.3, [160.6, 12, 43.4]);
  for (const [u, v, t] of [[153.9, 0.6, 31.6], [170.6, 1.6, 31.6], [170.8, 22.8, 31.2]]) { k.square(W, u, v, [[2.3, -2], [2.3, 24.2], [2.55, 24.4], [2.55, 24.8]]); k.square(TILE, u, v, [[2.6, 24.8], [0.05, t]]); }
  for (const [side, us] of [[EAST, [0]], [SOUTH, [0]], [NORTH, [3]]]) { const f = sides(east)[side]; for (const u of us) { dormer(f, u, 3.4, 23.2, 26, 29, 5); } }
  return k;
}

/** The train shed behind the head house and the low blocks around it, on the same axes. In the scan, its roof is one broad, shallow arch across all the tracks, with raised strips every 20 m and a long raised ridge. */
function trainShed() {
  const k = builder(), P = k.P, ROOF = "plain #a5a7a4", LOW = "plain #7d8486", STEEL = "metal #5a6164", WALL = "concrete #a59b89", glass = "glass #3a4348";
  const arch = [[-11, 5], [-3, 6.9], [5, 8.8], [13, 10.8], [21, 13], [29, 14.9], [37, 16.4], [45, 17.7], [53, 18.7], [61, 19.4], [69, 19.9], [77, 20.2], [85, 20.3], [93, 20.1], [101, 19.7], [109, 19.1], [117, 18.1], [125, 17], [133, 15.7], [141, 13.9], [149, 12], [157, 10], [165, 7.8], [174.3, 5.2]], [N, S] = [-20.8, -270.6], up = [0, 1, 0];
  for (let i = 0; i + 1 < arch.length; i++) {
    const [[a, y], [b, z]] = [arch[i], arch[i + 1]]; k.face(LOW, up, P(a, N, y), P(b, N, z), P(b, S, z), P(a, S, y));
    for (const [v, o] of [[N, [0, 0, -1]], [S, [0, 0, 1]]]) k.face(LOW, o, P(a, v, y), P(b, v, z), P(b, v, z - 2.6), P(a, v, y - 2.6));
    if (a < 21 || b > 149) continue;
    for (let v = -34; v >= -254; v -= 20) {
      const h = 3.1, [n, m] = [v + 5.2, v - 5.2]; k.face(ROOF, up, P(a, n, y + h), P(b, n, z + h), P(b, m, z + h), P(a, m, y + h));
      k.face(STEEL, [0, 0, -1], P(a, n, y), P(b, n, z), P(b, n, z + h), P(a, n, y + h)); k.face(STEEL, [0, 0, 1], P(a, m, y), P(b, m, z), P(b, m, z + h), P(a, m, y + h));
    }
  }
  for (let v = -34; v >= -254; v -= 20) for (const [u, y, s] of [[21, 13, -1], [149, 12, 1]]) k.face(STEEL, [s, 0, 0], P(u, v + 5.2, y - 0.2), P(u, v - 5.2, y - 0.2), P(u, v - 5.2, y + 3.1), P(u, v + 5.2, y + 3.1));
  k.block4(STEEL, box(76.5, 91.5, -262, -28.5), 19.6, 24.2); k.ridge(ROOF, STEEL, [76.5, 91.5, -262, -28.5], 24.2, 26.1, "v", { over: 0.3 });
  // Steel posts carry the edges, with dark glass behind them.
  for (const [u, s, y] of [[-11, -1, 5], [174.3, 1, 5.2]]) for (let v = N; v > S + 1; v -= 10.4) { const w = Math.max(v - 10.4, S); k.face(glass, [s, 0, 0], P(u - s * 0.8, v, -6), P(u - s * 0.8, w, -6), P(u - s * 0.8, w, y), P(u - s * 0.8, v, y)); k.s.bar(STEEL, P(u, v, -6), P(u, v, y), 0.5); }
  for (let i = 0; i + 1 < arch.length; i++) { const [[a, y], [b, z]] = [arch[i], arch[i + 1]]; k.face(glass, [0, 0, 1], P(a, S + 0.8, -6), P(b, S + 0.8, -6), P(b, S + 0.8, z - 0.2), P(a, S + 0.8, y - 0.2)); k.s.bar(STEEL, P(a, S, -6), P(a, S, y), 0.5); }
  // The low hotel wing between the shed and the head house, and the blocks to its west.
  for (const [q, top, n] of [[box(-11.2, 177.4, -20.8, 0), 9.6, 3], [box(-49.9, 0, 0, 18.4), 9.4, 3], [box(-45, 0, 18.4, 24.8), 9.4, 3], [box(-49.6, -11.2, -110, -20.9), 5, 1]]) {
    sides(q).forEach((f) => { k.windows(WALL, f, -f.long / 2, f.long / 2, -4, top + 0.6, 0, n > 1 ? [1, 5.4].map((y) => ({ y0: y, y1: y + 2.2, wide: 1.6, n: count(f.long, 4.2) })) : [], glass); }); k.lid("plain #9b9a95", q, top);
  }
  return k;
}

/** The clock tower. Zero on its axes is its middle. */
function clock() {
  const k = builder(), W = STONE, glass = "glass #353c40", plan = box(-5.05, 5.05, -5.2, 5.2);
  sides(grow(plan, 0.35)).forEach((f) => k.mould(DARK, f, -f.long / 2, f.long / 2, [[0, -3], [0, 5], [-0.33, 5.6]]));
  // Narrow windows climb the shaft one above the other.
  sides(plan).forEach((f) => k.windows(W, f, -f.long / 2, f.long / 2, 5, 52, 0, [...[12, 18, 24, 30, 36].map((y) => ({ y0: y, y1: y + 2.6, wide: 0.75, n: 1 }))], glass));
  for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) k.square(W, u * 4.75, v * 4.9, [[0.75, 5], [0.75, 38], [0.6, 39]]);
  // Four clocks.
  sides(plan).forEach((f) => {
    k.hoop(DARK, f, [0, 45.6], [[1.95, 0.02], [1.9, 0.3], [1.55, 0.3]], 24); k.hoop("lit #e8dfc4", f, [0, 45.6], [[1.55, 0.2], [0, 0.2]], 24);
    k.block("metal #2b2d2e", f, -0.09, 0.09, 45.6, 46.9, 0.2, 0.28); k.slab("metal #2b2d2e", f, [[0, 45.5], [0.9, 45.9], [0.86, 46.05], [-0.04, 45.65]], 0.2, 0.28);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI, u = 1.35 * sin(a), y = 45.6 + 1.35 * cos(a); k.block("metal #2b2d2e", f, u - 0.06, u + 0.06, y - 0.06, y + 0.06, 0.2, 0.26); }
  });
  // A row of blocks carries the open top, where four sides have three arches.
  sides(plan).forEach((f) => { k.row(DARK, f, -f.long / 2, f.long / 2, 1.05, 0.5, 51, 52.2, 0, 0.5); });
  const top = grow(plan, 0.5), h = 60.8; k.lid(DARK, top, 52, true);
  sides(top).forEach((f) => { k.windows(W, f, -f.long / 2, f.long / 2, 52, h, 0, [{ y0: 53.6, y1: 54.9, wide: 0.55, n: 7 }, { y0: 56.2, y1: 60, wide: 1.7, n: 3, arch: true, deep: 0.7 }], "glass #23282b"); k.mould(DARK, f, -f.long / 2, f.long / 2, [[0, 55.2], [0.2, 55.35], [0.2, 55.6], [0, 55.7]]); });
  k.cap(TILE, grow(plan, 1.5), h - 0.1, [0.4, -0.4, 71.4]); k.lid("wood #5b3a2b", grow(plan, 1.5), h - 0.1, true);
  // A round stair with a stone point stands at the north-west corner.
  k.turned(W, -4.6, 4.7, [[1.5, 5], [1.5, 60.8], [1.7, 61], [1.7, 61.4], [1.45, 61.5], [1.45, 66.2], [1.75, 66.5], [1.75, 66.9], [1.4, 67], [0.08, 75]], 12);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * 2 * PI + 0.3; k.turned("glass #23282b", -4.6 + 1.42 * cos(a), 4.7 + 1.42 * sin(a), [[0.22, 62], [0.22, 65.6]], 6); }
  return k;
}

/** Photos: https://commons.wikimedia.org/wiki/Category:Cathedral_Basilica_of_St._Louis */
function basilica() {
  const k = builder(), W = "stone #918e88", D = "stone #7f7c76", G = "tile #3c5a4b", glass = "glass #39434a";
  const band = (f, y, d = 0.35) => k.mould(D, f, -f.long / 2, f.long / 2, [[0, y - 0.7], [d, y - 0.4], [d, y], [0, y + 0.03]]);
  const arcade = (f, y) => k.row(D, f, -f.long / 2, f.long / 2, 1, 0.45, y - 1.3, y - 0.6, 0, 0.3);
  const part = (plan, top, rows, lid = true) => { sides(plan).forEach((f, i) => { k.pane(D, f, -f.long / 2, f.long / 2, -3, 1, 0.15); k.windows(W, f, -f.long / 2, f.long / 2, 1, top, 0, rows[i] ?? [], glass); band(f, top); }); if (lid) k.lid(D, plan, top - 0.05); };
  const high = (n) => [{ y0: 15.5, y1: 22, wide: 1.7, n, arch: true, deep: 0.5 }];
  // The nave runs from the street in front, at the bottom of the plan, to the back.
  const nave = box(-12.9, 12.9, -39.7, 39.7); part(nave, 27.3, { [EAST]: high(12), [WEST]: high(12) }, false);
  sides(nave).forEach((f) => arcade(f, 27.3)); k.lid(D, nave, 26);
  k.ridge(G, W, [-10.4, 10.4, -33, 33], 27.6, 32.8, "v", { over: 0.2 }); for (const s of [-1, 1]) k.block4(D, s < 0 ? box(-10.4, 10.4, -33.2, -32.6) : box(-10.4, 10.4, 32.6, 33.2), 26, 27.7);
  // A broad arch fills the back wall.
  { const f = sides(nave)[NORTH]; k.hoop(D, f, [0, 15], [[8.2, 0.02], [8, 0.4], [7.2, 0.4]], 24, 0, 0.5); }
  // Lower aisles along both sides.
  const low = [{ y0: 5, y1: 8, wide: 1.2, n: 9, arch: true }];
  part(box(-19.2, -12.8, -32.6, 40.4), 10.6, { [WEST]: low, [NORTH]: [{ y0: 5, y1: 8, wide: 1.2, n: 2, arch: true }] }); part(box(12.8, 19.4, -32.6, 40.3), 10.8, { [EAST]: low, [NORTH]: [{ y0: 5, y1: 8, wide: 1.2, n: 2, arch: true }] });
  // Four strong corners around the dome.
  for (const u of [-1, 1]) for (const v of [-1, 1]) { const q = box(...(u < 0 ? [-18.2, -11] : [11, 18.3]), ...(v < 0 ? [-18.8, -11.9] : [11.8, 18.8])); part(q, 30.4, Object.fromEntries([0, 1, 2, 3].map((i) => [i, [{ y0: 24.6, y1: 27.8, wide: 0.9, n: 3, arch: true }]]))); sides(q).forEach((f) => arcade(f, 30.4)); }
  // A round arm on each side, under half a cone of green tiles.
  for (const s of [-1, 1]) {
    const c = s * 18.6, half = Array.from({ length: 13 }, (_, i) => { const a = -PI / 2 + (i / 12) * PI; return [c + s * 12.5 * cos(a), 0.3 + 12.3 * sin(a) * s]; }), ring = [...half, [s * 12, s * 12.6 + 0.3], [s * 12, -s * 12.3 + 0.3]];
    sides(ring).forEach((f, i) => { if (i > 11) return; k.pane(D, f, -f.long / 2, f.long / 2, -3, 1, 0.2); k.windows(W, f, -f.long / 2, f.long / 2, 1, 23.8, 0, [{ y0: 4, y1: 6.4, wide: 1, n: 1, arch: true }, { y0: 13, y1: 19, wide: 1.7, n: 1, arch: true, deep: 0.5 }], glass); k.mould(D, f, -f.long / 2, f.long / 2, [[0, 10.2], [0.3, 10.4], [0.3, 10.8], [0, 11]]); band(f, 23.8, 0.5); k.face(G, [0, 1, 0], f.at(-f.long / 2, 23.8, 0.4), f.at(f.long / 2, 23.8, 0.4), k.P(s * 15.6, 0.3, 30)); });
  }
  // The dome stands on eight sides, then on a round wall with arches.
  k.s.skin(W, [[17, 25], [17, 33.8], [14.6, 34.6]].map(([r, y]) => circle(0, 0, r, 8, 0.5).map((p) => k.P(...p, y))), { cap: true });
  const wall = circle(0, 0, 14.4, 24);
  sides(wall).forEach((f) => { k.windows(W, f, -f.long / 2, f.long / 2, 34, 45.2, 0, [{ y0: 36.4, y1: 42.6, wide: 1.7, n: 1, arch: true, deep: 0.6 }], glass); });
  for (const p of circle(0, 0, 14.5, 24)) k.turned(D, ...p, [[0.5, 34.4], [0.42, 34.8], [0.42, 42], [0.6, 42.6], [0.6, 43]], 8);
  k.s.skin(D, [[14.3, 43.6], [15, 44], [15, 45.3], [12, 45.4], [11.7, 46.8], [11.2, 46.9]].map(([r, y]) => circle(0, 0, r, 48).map((p) => k.P(...p, y))), { cap: false });
  const curve = Array.from({ length: 10 }, (_, i) => { const a = (i / 9) * 1.5; return [11.4 * cos(a), 46.8 + 10.2 * sin(a)]; });
  k.s.skin(G, curve.map(([r, y]) => circle(0, 0, r, 48).map((p) => k.P(...p, y))), { cap: true });
  k.turned(W, 0, 0, [[1.4, 56.6], [1.4, 57.6], [0.9, 57.8], [0.5, 59.3]], 12); k.s.bar("gold #c9a552", k.P(0, 0, 59.2), k.P(0, 0, 62.4), 0.2); k.s.bar("gold #c9a552", k.P(-0.75, 0, 61.4), k.P(0.75, 0, 61.4), 0.2);
  // The front: a gable with a rose window, between two towers.
  const gable = box(-10.2, 10.2, -47.9, -39.7), f = sides(gable)[SOUTH]; part(gable, 21.8, { [EAST]: [{ y0: 13, y1: 18, wide: 1.2, n: 2, arch: true }], [WEST]: [{ y0: 13, y1: 18, wide: 1.2, n: 2, arch: true }] }, false); k.ridge(G, W, [-10.2, 10.2, -47.9, -39.7], 21.8, 28.6, "v", { over: 0.3 });
  for (const s of [-1, 1]) k.slab(D, f, s < 0 ? [[-10.6, 21.3], [0, 28.4], [0, 29.3], [-10.6, 22.2]] : [[0, 28.4], [10.6, 21.3], [10.6, 22.2], [0, 29.3]], -0.4, 0.45);
  k.hoop(D, f, [0, 16.8], [[5.6, 0.02], [5.4, 0.6], [4.7, 0.6], [4.5, 0.3], [3.9, 0.3]], 36); k.hoop("glass #2d3a48", f, [0, 16.8], [[3.9, 0.12], [0, 0.12]], 36);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI; k.s.bar(W, f.at(0.7 * cos(a), 16.8 + 0.7 * sin(a), 0.22), f.at(3.8 * cos(a), 16.8 + 3.8 * sin(a), 0.22), 0.16); k.hoop(W, f, [2.95 * cos(a + 0.26), 16.8 + 2.95 * sin(a + 0.26)], [[0.75, 0.16], [0.72, 0.28], [0.55, 0.28]], 10); } k.hoop(W, f, [0, 16.8], [[0.95, 0.16], [0.9, 0.3], [0.55, 0.3]], 16);
  for (const [u, w, y] of [[0, 2.4, 8.4], [-6, 1.8, 6.6], [6, 1.8, 6.6]]) { k.hoop(D, f, [u, y - w], [[w + 1, 0.02], [w + 0.9, 0.7], [w, 0.7]], 16, 0, 0.5); for (const s of [-1, 1]) k.block(D, f, u + s * (w + 0.45) - 0.45, u + s * (w + 0.45) + 0.45, -1, y - w, 0, 0.7); k.hoop("wood #4d3527", f, [u, y - w], [[w, 0.2], [0, 0.2]], 16, 0, 0.5); k.block("wood #4d3527", f, u - w, u + w, -1, y - w, 0, 0.2); }
  k.block(D, f, -4, 4, -3, 0.4, 0, 2.6); k.block(D, f, -5, 5, -3, 0, 0, 3.6);
  for (const s of [-1, 1]) { k.turned(W, s * 10.3, -47.9, [[1.15, -3], [1.15, 22.5], [1.4, 22.8], [1.4, 23.3]], 10); k.turned(D, s * 10.3, -47.9, [[1.35, 23.3], [0.08, 26.6]], 10); }
  for (const s of [-1, 1]) {
    // The narrow piece beside each tower, then the tower: plain below, open arches above, four small gables and a green point.
    part(s < 0 ? box(-16.2, -10.2, -46.5, -38) : box(10.2, 16.4, -46.5, -38), 18.6, { [SOUTH]: [{ y0: 4, y1: 7, wide: 1, n: 2, arch: true }, { y0: 12, y1: 16, wide: 1, n: 2, arch: true }] });
    const c = s * 20, q = box(c - 3.95, c + 3.95, -47.9, -39), t = [c, -43.45];
    sides(q).forEach((g) => { const h = g.long / 2; k.pane(D, g, -h, h, -3, 1.2, 0.2); k.windows(W, g, -h, h, 1.2, 39.4, 0, [{ y0: 6, y1: 9, wide: 0.6, n: 1 }, { y0: 14, y1: 17, wide: 0.6, n: 1 }, { y0: 21.5, y1: 26.3, wide: 1.3, n: 2, arch: true, from: -2.6, to: 2.6, deep: 0.6 }, { y0: 30.5, y1: 36.4, wide: 1.25, n: 3, arch: true, from: -3, to: 3, deep: 0.8 }], glass); band(g, 19.6); band(g, 28.8); band(g, 38, 0.45); k.row(D, g, -h, h, 0.9, 0.4, 36.9, 37.4, 0, 0.35);
      k.slab(W, g, [[-1.8, 39.3], [1.8, 39.3], [0, 42.2]], -0.5, 0.1); k.block(glass, g, -0.4, 0.4, 39.6, 40.8, 0.1, 0.14); });
    k.lid(D, q, 39.3);
    for (const a of [-1, 1]) for (const b of [-1, 1]) { k.turned(W, c + a * 3.6, -43.45 + b * 4.1, [[0.75, 38], [0.75, 41.4], [0.9, 41.6]], 8); k.turned(D, c + a * 3.6, -43.45 + b * 4.1, [[0.9, 41.6], [0.05, 43.2]], 8); }
    k.cap(G, box(c - 2.9, c + 2.9, t[1] - 3.3, t[1] + 3.3), 39.4, [...t, 48.6]);
  }
  // Low rooms at the back end in a half circle.
  part(box(-13.7, 14.2, 40, 46), 7.4, { [EAST]: [{ y0: 3, y1: 5.6, wide: 1.1, n: 2, arch: true }], [WEST]: [{ y0: 3, y1: 5.6, wide: 1.1, n: 2, arch: true }] });
  { const end = [...Array.from({ length: 11 }, (_, i) => { const a = (i / 10) * PI; return [7 * cos(a), 46 + 7.2 * sin(a)]; })]; sides(end).forEach((g, i) => { if (i > 9) return; k.pane(D, g, -g.long / 2, g.long / 2, -3, 1, 0.15); k.windows(W, g, -g.long / 2, g.long / 2, 1, 7.6, 0, i % 2 ? [{ y0: 3, y1: 5.8, wide: 1.1, n: 1, arch: true }] : [], glass); band(g, 7.6); }); k.lid(D, end, 7.55); }
  return k;
}

/** The museum's first building, of 1904. Photos: https://commons.wikimedia.org/wiki/Category:Saint_Louis_Art_Museum */
function museum() {
  const k = builder(), W = "stone #a8a296", D = "stone #989285", S = "metal #8d9391", glass = "glass #333c43";
  const top = (f, y, d = 0.5) => { const h = f.long / 2; k.mould(D, f, -h, h, [[0, y - 1.6], [0.12, y - 1.5], [0.12, y - 0.8], [d, y - 0.45], [d, y - 0.1], [0, y]]); k.row(D, f, -h, h, 1, 0.45, y - 0.8, y - 0.5, 0.1, d - 0.05); };
  const part = (plan, y, rows = {}) => { sides(plan).forEach((f, i) => { const h = f.long / 2; k.pane(D, f, -h, h, -3, 1.4, 0.2); k.windows(W, f, -h, h, 1.4, y, 0, rows[i] ?? [], glass); top(f, y); }); k.lid(D, plan, y - 0.9); };
  // Two wings, with long skylights on their roofs. Their walls have panels in place of windows.
  for (const [u0, u1, v0, v1, e0, e1] of [[-54.6, -14.5, -24.2, 26.8, -54.7, -39], [13.5, 51, -24, 27, 35.4, 51.2]]) {
    part(box(u0, u1, v0, v1), 13.2);
    const pav = box(e0, e1, 26, 28); part(pav, 14);
    for (const side of [NORTH, SOUTH]) { const f = sides(box(u0, u1, v0, side === NORTH ? 26.9 : v1))[side], h = f.long / 2, n = count(f.long - 16, 2.9); for (let i = 0; i < n; i++) { const w = -h + 8 + ((f.long - 16) * (i + 0.5)) / n; k.block(D, f, w - 1.1, w + 1.1, 8.7, 10.2, 0, 0.1); } k.mould(D, f, -h, h, [[0, 7.7], [0.2, 7.85], [0.2, 8.1], [0, 8.2]]); }
    { const f = sides(pav)[NORTH]; k.hoop(D, f, [0, 5.2], [[2.3, 0.02], [2.2, 0.3], [1.4, 0.3]], 16, 0, 0.5); k.hoop(glass, f, [0, 5.2], [[1.4, 0.12], [0, 0.12]], 16, 0, 0.5); k.block(glass, f, -1.4, 1.4, 1.4, 5.2, 0, 0.12); for (const w of [-6.8, -4.4, 4.4, 6.8]) k.block(W, f, w - 0.45, w + 0.45, 1.4, 12, 0, 0.3); }
    // The raised middle, with a low roof, and the glass roofs beside it.
    const a = u0 + 0.6, b = u1 - 0.4; part(box(a, b, -5.6, 8.6), 16); k.ridge(S, W, [a, b, -5.6, 8.6], 16, 18, "u", { over: 0.3 });
    for (const [v, w] of [[-14.6, 8], [17.4, 8]]) { const q = [a + 14, b - 1.5, v - w / 2, v + w / 2]; k.block4(D, box(...q), 12, 13.6); k.ridge("glass #9fb0b4", D, q, 13.6, 14.9, "u", { over: 0.15 }); }
  }
  // The tall hall in the middle, with a broad arched window in each gable.
  const hall = [-10.9, 11.7, -26.8, 29.6], plan = box(...hall), mid = 0.4;
  part(box(-17.2, 14.2, -26.9, 30.1), 17.8, {});
  sides(plan).forEach((f, i) => { const h = f.long / 2; k.windows(W, f, -h, h, 16, 24, 0, i === EAST || i === WEST ? [{ y0: 18.6, y1: 22.4, wide: 3.6, n: 5, arch: true, deep: 0.5 }] : [], glass); if (i === EAST || i === WEST) top(f, 24, 0.7); });
  k.ridge(S, W, hall, 24, 27.1, "v", { over: 0.7 });
  for (const side of [NORTH, SOUTH]) {
    const f = sides(plan)[side], h = f.long / 2 + 0.7; k.hoop(D, f, [0, 18.2], [[6, 0.02], [5.9, 0.5], [5, 0.5]], 32, 0, 0.5); k.hoop(glass, f, [0, 18.2], [[5, 0.12], [0, 0.12]], 32, 0, 0.5);
    for (const w of [-3, -1, 1, 3]) k.block(D, f, w - 0.12, w + 0.12, 18.2, 18.2 + sqrt(25 - w * w), 0.1, 0.25); for (const y of [19.8, 21.4]) { const w = sqrt(25 - (y - 18.2) ** 2); k.block(D, f, -w, w, y - 0.08, y + 0.08, 0.1, 0.22); }
    for (const s of [-1, 1]) k.slab(D, f, s < 0 ? [[-h, 23.6], [0, 26.8], [0, 27.8], [-h, 24.6]] : [[0, 26.8], [h, 23.6], [h, 24.6], [0, 27.8]], -0.3, 0.7);
    for (const s of [-1, 1]) k.turned("gold #c7a04c", f.at(s * (h - 0.4), 0, 0.2)[0], -f.at(s * (h - 0.4), 0, 0.2)[2], [[0.5, 24.5], [0.6, 25], [0.2, 25.9]], 8);
  }
  // The front porch: six columns, a ledge with six standing figures, and wide steps.
  const f = sides(box(-10.6, 11.4, 25, 30.1))[NORTH];
  for (let i = 0; i < 6; i++) { const w = -9.6 + i * 3.84, [x, , z] = f.at(w, 0, 1.6); k.square(D, x, -z, [[0.85, 1.4], [0.85, 1.9]]); k.turned(W, x, -z, [[0.78, 1.9], [0.7, 2.3], [0.7, 6], [0.6, 12.2], [0.62, 12.4], [0.95, 13.6]], 14); k.square(D, x, -z, [[0.95, 13.6], [0.95, 13.9]]); k.turned(D, x, -z, [[0.35, 16.4], [0.42, 17.4], [0.3, 18.2], [0.18, 18.4], [0.2, 18.8], [0.05, 19]], 8); }
  k.block(W, f, -11, 11, 13.9, 16, 0, 2.6); k.mould(D, f, -11, 11, [[2.6, 14.9], [3.1, 15.3], [3.1, 15.8], [2.6, 16], [2.6, 16.4], [0, 16.4]]);
  for (const w of [-7.68, -3.84, 0, 3.84, 7.68]) { k.block(Math.abs(w) < 5 ? "wood #3d2c22" : glass, f, w - 0.95, w + 0.95, 1.4, 6, 0, 0.12); k.block(D, f, w - 1.3, w + 1.3, 8, 11, 0, 0.15); }
  k.block(D, f, -11.4, 11.4, -3, 1.4, 0, 3); for (let i = 0; i < 6; i++) k.block(D, f, -9.4, 9.4, -3, 1.15 - i * 0.24, 3, 3.45 + i * 0.45);
  for (const s of [-1, 1]) { k.block(D, f, s * 10.6 - 1, s * 10.6 + 1, -3, 2.4, 3, 6); const [x, , z] = f.at(s * 10.6, 0, 4.4); k.turned(W, x, -z, [[0.8, 2.4], [0.9, 3.4], [0.5, 4.6], [0.3, 5], [0.05, 5.4]], 8); }
  return k;
}

const SCAN = "Its plan is from OpenStreetMap and its heights are from the 2017 US Geological Survey laser scan. ";
/** `spot` is the zero of a building's own axes, and `turn` how far they turn counterclockwise from east. `lower` takes off the meters by which the map's ground stands over the one the heights were counted from. */
export const MODELS = {
  "old-courthouse": { lower: 0.5, name: "Old Courthouse", building: "w42341614", spot: [38.625698, -90.189308], turn: -17, draw: courthouse, notes: "The spacing of windows and columns, the colors and the flagpole's height are estimated from openly licensed photos." },
  "union-station": { lower: 1.3, name: "St. Louis Union Station", building: "w481462775", spot: [38.629337, -90.208586], turn: -15, draw: station, notes: "Windows, dormers, doors, colors and the points of the round towers are estimated from openly licensed photos." },
  "union-station-shed": { lower: 0, name: "Union Station train shed", building: "w108705187", spot: [38.629337, -90.208586], turn: -15, draw: trainShed, notes: "What stands under the roof isn't drawn. Its sides, posts and colors are estimated from openly licensed photos and the aerial photo." },
  "union-station-tower": { lower: 3, name: "Union Station clock tower", building: "w481462774", spot: [38.629177, -90.206847], turn: -15, draw: clock, notes: "The clocks, windows, colors and the stone point at the corner are estimated from openly licensed photos." },
  "cathedral-basilica": { lower: 0.9, name: "Cathedral Basilica of Saint Louis", building: "w477985197", spot: [38.642543, -90.254653], turn: -14.8, draw: basilica, notes: "The scan has no points on some of the green tiles, so the lower part of the dome and the points of the two towers are estimated. So are windows, small parts and colors, from openly licensed photos." },
  "saint-louis-art-museum": { lower: 0.8, name: "Saint Louis Art Museum", building: "r20743888", spot: [38.639303, -90.294568], turn: -37.6, draw: museum, notes: "Columns, figures, windows, skylights and colors are estimated from openly licensed photos." },
};

/** One building as a .glb file, turned to its place. */
export function drawn(id) { const o = MODELS[id]; if (!o) throw new Error(`${id} isn't one of ${Object.keys(MODELS).join(", ")}.`); const k = o.draw(); k.turn(o.turn); k.lower(o.lower); return k.save(); }

if (process.argv[1]?.endsWith("st-louis.mjs")) {
  const [folder = "places/us/st-louis", ...ids] = process.argv.slice(2), dir = mkdtempSync(join(tmpdir(), "st-louis-"));
  try {
    for (const id of ids.length ? ids : Object.keys(MODELS)) {
      const { name, building, spot, notes } = MODELS[id], file = join(dir, `${id}.glb`);
      writeFileSync(file, drawn(id));
      await addLandmark(folder, file, { id, name, building, at: spot, by: "trxphxle", source: "https://www.usgs.gov/3d-elevation-program", credit: "US Geological Survey 3D Elevation Program", license: "ODbL-1.0", notes: `Drawn in code by site/scripts/art/st-louis.mjs. ${SCAN}${notes}` }, console.log);
    }
  } finally { rmSync(dir, { recursive: true }); }
}
