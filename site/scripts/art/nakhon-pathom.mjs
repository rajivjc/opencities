// Draws the landmarks of Nakhon Pathom as light 3D models. Run: node site/scripts/art/nakhon-pathom.mjs <github-username>
// Outlines and places are from OpenStreetMap and Overture. Shapes and colors are estimated from openly licensed photos on Wikimedia Commons, named in each model's notes.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const by = process.argv[2], place = new URL("../../../places/th/nakhon-pathom/", import.meta.url), out = new URL("buildings/", place);
if (!by) throw new Error("Give your GitHub username.");
const { cos, sin, PI } = Math, KY = 111320;

/** The same chance every time, so a new run changes nothing. */
const chance = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
/** A light model: corners in decimeters east, up and north of a spot, and faces by color. */
function model([lat, lon]) {
  const corners = [], faces = new Map(), kx = KY * cos((lat * PI) / 180), of = (color) => faces.get(color) ?? faces.set(color, []).get(color);
  const put = ([e, n], up) => corners.push([e, up, n].map((v) => Math.round(v * 10))) - 1;
  const m = {
    /** A place on the map in meters east and north. */
    spot: ([a, b]) => [(b - lon) * kx, (a - lat) * KY],
    /** Corners as [east, north, up], counterclockwise as seen from outside. */
    face(points, color) { const p = points.map(([e, n, up]) => put([e, n], up)), f = of(color); for (let i = 1; i + 1 < p.length; i++) f.push(p[0], p[i], p[i + 1]); },
    /** A solid between two rings, counterclockwise from above, with a flat top. */
    solid(low, a, high, b, color, top = color) { const f = of(color), p = low.map((q) => put(q, a)), t = high.map((q) => put(q, b)), n = p.length; for (let i = 0; i < n; i++) { const j = (i + 1) % n; f.push(p[i], p[j], t[j], p[i], t[j], t[i]); } const g = of(top); for (let i = 1; i + 1 < n; i++) g.push(t[0], t[i], t[i + 1]); },
    circle: ([e, n], r, k = 12) => Array.from({ length: k }, (_, i) => [e + r * cos((i * 2 * PI) / k), n + r * sin((i * 2 * PI) / k)]),
    /** A box along a line, with its width to both sides. */
    along: ([x0, y0], [x1, y1], half) => { const l = Math.hypot(x1 - x0, y1 - y0), px = (-(y1 - y0) / l) * half, py = ((x1 - x0) / l) * half; return [[x0 - px, y0 - py], [x1 - px, y1 - py], [x1 + px, y1 + py], [x0 + px, y0 + py]]; },
    /** `from` is another spot to measure from, as meters east, north and up. The builder presses whatever is lower than its spot onto the ground, so a model on a slope starts at the foot. */
    save(id, name, notes, replaces = [], { from: [fe, fn, fu] = [0, 0, 0], ...more } = {}) {
      const put = corners.map(([e, up, n]) => [e - Math.round(fe * 10), up - Math.round(fu * 10), n - Math.round(fn * 10)]);
      const models = new URL("../models/", out); mkdirSync(models, { recursive: true });
      writeFileSync(new URL(`${id}.json`, models), JSON.stringify({ id, name, building: id, by, at: [Math.round((lat + fn / KY) * 1e6) / 1e6, Math.round((lon + fe / kx) * 1e6) / 1e6], corners: put.flatMap((c, i) => c.map((n, k) => n - (put[i - 1]?.[k] ?? 0))), faces: [...faces].map(([color, list]) => [color, "plain", ...list]), source: "https://www.openstreetmap.org/copyright", license: "ODbL-1.0", near: false, replaces, ...more, notes }) + "\n");
      console.log(name, corners.length, "corners");
    },
  };
  return m;
}

/** A tower with equal sides, from [height, radius, color] rings: each color runs up to the next ring. */
const tower = (m, c, n, turn, rings) => { const ring = (r) => Array.from({ length: n }, (_, i) => { const a = turn + ((i + 0.5) * 2 * PI) / n; return [c[0] + r * cos(a), c[1] + r * sin(a)]; }); for (let i = 0; i + 1 < rings.length; i++) if (rings[i + 1][0] > rings[i][0]) m.solid(ring(rings[i][1]), rings[i][0], ring(rings[i + 1][1]), rings[i + 1][0], rings[i][2]); };
const GOLD = "#d2a22c", BRIGHT = "#e2b843", DEEP = "#b58722";

/** Things drawn along an axis: `u` runs along it, `v` to its left. */
function axis(m, c, turn) {
  const x = cos(turn), y = sin(turn), at = (u, v, z) => [c[0] + x * u - y * v, c[1] + y * u + x * v, z];
  const a = {
    at,
    /** A shape seen from the end, as [v, up] corners counterclockwise, pulled along the axis. */
    prism(shape, u0, u1, color, end = color) { const n = shape.length; for (let i = 0; i < n; i++) { const p = shape[i], q = shape[(i + 1) % n]; m.face([at(u1, ...p), at(u0, ...p), at(u0, ...q), at(u1, ...q)], color); } m.face(shape.map((p) => at(u1, ...p)), end); m.face(shape.map((p) => at(u0, ...p)).reverse(), end); },
    box: (u0, u1, v0, v1, low, high, color, topColor = color) => m.solid([[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => at(u, v).slice(0, 2)), low, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => at(u, v).slice(0, 2)), high, color, topColor),
    /** A thin horn that leans out from a roof's corner. */
    horn(u, v, z, du, dv, high, color) { const w = 0.16, p = [[-w, -w], [w, -w], [w, w], [-w, w]], ring = (k, s) => p.map(([e, n]) => at(u + du * k + e * s, v + dv * k + n * s).slice(0, 2)); m.solid(ring(0, 1.5), z - 0.3, ring(1, 1), z + high * 0.45, color); m.solid(ring(1, 1), z + high * 0.45, ring(0.6, 0.2), z + high, color); },
    /** A roof in two steps on each side, with trimmed ends and horns. `half` is its half length, `w` how far the eaves reach. */
    roof({ u0, u1, w, ridge, eave, tile, trim, horn = trim, out = [1, 1] }) {
      const k = ridge - eave, mid = [w * 0.56, ridge - k * 0.66], low = [w, eave], start = [w * 0.5, ridge - k * 0.68];
      const sheet = ([v0, z0], [v1, z1], t, s) => { const q = [[v0, z0], [v0, z0 - t], [v1, z1 - t], [v1, z1]]; return s > 0 ? q : q.map(([v, z]) => [-v, z]).reverse(); };
      for (const s of [1, -1]) {
        a.prism(sheet([0, ridge], mid, 0.3, s), u0, u1, tile); a.prism(sheet(start, low, 0.3, s), u0, u1, tile);
        for (const [u, o] of [[u0, out[0]], [u1, out[1]]]) if (o) { a.prism(sheet([0, ridge + 0.22], [mid[0], mid[1] + 0.2], 0.62, s), u - 0.24, u + 0.24, trim); a.prism(sheet([start[0], start[1] + 0.2], [low[0], low[1] + 0.2], 0.55, s), u - 0.24, u + 0.24, trim); const d = u === u0 ? -1 : 1; a.horn(u, s * low[0], low[1], d * 0.1, s * 0.5, 1.1, horn); a.horn(u, s * mid[0], mid[1], d * 0.1, s * 0.4, 0.9, horn); }
      }
      a.prism([[-0.2, ridge - 0.1], [0.2, ridge - 0.1], [0.2, ridge + 0.3], [-0.2, ridge + 0.3]], u0, u1, trim);
      for (const [u, d, o] of [[u0, -1, out[0]], [u1, 1, out[1]]]) if (o) a.horn(u, 0, ridge + 0.2, d * 0.7, 0, 2, horn);
    },
    /** The wall under a gable, up to its roof. */
    gable(u, d, w, ridge, eave, color) { const k = ridge - eave, z = ridge - 0.35, p = [[-w * 0.8, eave + k * 0.12], [w * 0.8, eave + k * 0.12], [w * 0.54, z - k * 0.64], [0, z], [-w * 0.54, z - k * 0.64]], q = p.map(([v, h]) => at(u, v, h)); m.face(d > 0 ? q : q.reverse(), color); },
    /** A flat picture on an end wall, such as a door, as [v, up] corners. */
    panel(u, d, shape, color) { const q = shape.map(([v, h]) => at(u, v, h)); m.face(d > 0 ? q : q.reverse(), color); },
    /** A window on a long wall. */
    window(u, v, s, half, low, high, color) { const q = [at(u + half, v, low), at(u - half, v, low), at(u - half, v, high), at(u + half, v, high)]; m.face(s > 0 ? q : q.reverse(), color); },
  };
  return a;
}
/** Rounded shapes along an axis, from [height, middle along, middle across, half length, half width] rings. */
const round = (m, a, rings, color, n = 14) => { const ring = ([, u, v, ru, rv]) => Array.from({ length: n }, (_, i) => a.at(u + ru * cos((i * 2 * PI) / n), v + rv * sin((i * 2 * PI) / n)).slice(0, 2)); for (let i = 0; i + 1 < rings.length; i++) m.solid(ring(rings[i]), rings[i][0], ring(rings[i + 1]), rings[i + 1][0], color); };
const spot2 = (a, u, v) => a.at(u, v).slice(0, 2);

const sq = (h) => h * Math.SQRT2, rad = (deg) => (deg * PI) / 180;
/** Four sides of a square, each as an axis that points away from the middle. */
const sides = (m, c, T) => [0, 1, 2, 3].map((i) => axis(m, c, T + (i * PI) / 2));

const WHITE = "#efede6", SHADE = "#d9d5ca", DARK = "#2f2925", BRICK = "#a5644a", WORN = "#8a5644", OLD = "#b98668", PLASTER = "#a89a88";
/** A rounded body along a path, from [along, across, middle height, half width, half height, color] rings: each color runs up to the next ring. */
const body = (m, a, path, n = 10) => {
  const rings = path.map(([u, v, z, w, h], i) => { const p = path[Math.max(0, i - 1)], q = path[Math.min(path.length - 1, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]), nu = -(q[1] - p[1]) / l, nv = (q[0] - p[0]) / l; return Array.from({ length: n }, (_, k) => { const t = (k * 2 * PI) / n; return a.at(u + nu * w * cos(t), v + nv * w * cos(t), z + h * sin(t)); }); });
  for (let i = 0; i + 1 < rings.length; i++) for (let k = 0; k < n; k++) { const j = (k + 1) % n; m.face([rings[i][k], rings[i][j], rings[i + 1][j], rings[i + 1][k]], path[i][5]); }
  m.face(rings.at(-1), path.at(-1)[5]); m.face([...rings[0]].reverse(), path[0][5]);
};

const limb = (m, a, [u0, v0, z0], [u1, v1, z1], r0, r1, color) => { const ring = (u, v, r) => Array.from({ length: 6 }, (_, i) => a.at(u + r * cos((i * PI) / 3), v + r * sin((i * PI) / 3)).slice(0, 2)); m.solid(ring(u0, v0, r0), z0, ring(u1, v1, r1), z1, color); };

/** An opening with a round top, as [v, up] corners. */
const arc = (v, w, z0, z1) => [[v - w, z0], [v + w, z0], ...Array.from({ length: 7 }, (_, i) => [v + w * cos((i * PI) / 6), z1 - w + w * sin((i * PI) / 6)])];
const rect = (v, w, z0, z1) => [[v - w, z0], [v + w, z0], [v + w, z1], [v - w, z1]];

// Phra Pathom Chedi: the great bell with its ringed spire, the round gallery about it, and the four halls with their stairs.
{
  const m = model([13.819677, 100.060104]), T = rad(9), C = [0, 0], ORANGE = "#d08a3a", LIGHT = "#dc9c4b", EDGE = "#b9702c", BRICK = "#8c4a38", BRICKDARK = "#6f3a2e", TILE = "#c9702f", GREEN = "#3c6a4c", PINK = "#e6d2c6", FLOOR = "#b9836d", N = 48;
  /** A flat or sloping ring between two circles, seen from above. */
  const annulus = (r0, z0, r1, z1, color, skip = () => false) => { for (let i = 0; i < N; i++) { const p = (i * 2 * PI) / N, q = ((i + 1) * 2 * PI) / N; if (skip((p + q) / 2)) continue; m.face([[r0 * cos(p), r0 * sin(p), z0], [r1 * cos(p), r1 * sin(p), z1], [r1 * cos(q), r1 * sin(q), z1], [r0 * cos(q), r0 * sin(q), z0]], color); } };
  const wallOut = (r, z0, z1, color, skip = () => false, d = 1) => { for (let i = 0; i < N; i++) { const p = (i * 2 * PI) / N, q = ((i + 1) * 2 * PI) / N; if (skip((p + q) / 2)) continue; const f = [[r * cos(p), r * sin(p), z0], [r * cos(q), r * sin(q), z0], [r * cos(q), r * sin(q), z1], [r * cos(p), r * sin(p), z1]]; m.face(d > 0 ? f : f.reverse(), color); } };
  const near = (t, w) => [0, 1, 2, 3].some((k) => { const d = t - T - (k * PI) / 2; return Math.abs(Math.atan2(sin(d), cos(d))) < w; });
  // The round terrace, with its wall and balustrade.
  wallOut(88, -1, 5, "#d8cfc0"); annulus(88, 5, 66, 5, FLOOR); wallOut(88.4, 4.6, 5.1, WHITE); wallOut(87.8, 5.9, 6.2, WHITE, (t) => near(t, 0.1)); wallOut(87.4, 5.9, 6.2, WHITE, (t) => near(t, 0.1), -1); annulus(87.8, 6.2, 87.4, 6.2, WHITE, (t) => near(t, 0.1));
  for (let i = 0; i < 40; i++) { const t = ((i + 0.5) * PI) / 20; if (near(t, 0.09)) continue; const p = [87.6 * cos(t), 87.6 * sin(t)]; tower(m, p, 4, t, i % 4 ? [[5, 0.3, WHITE], [6, 0.3, WHITE]] : [[5, 0.6, WHITE], [6.6, 0.6, WHITE], [7.3, 0.1, WHITE]]); }
  // The round gallery: arches outside, a wall between its two walks, and a roof in two steps.
  annulus(66, 6, 48, 6, "#c7a08c"); wallOut(66, 5, 6, SHADE); const hall = (t) => near(t, 0.13);
  wallOut(61, 6, 10.6, PINK, hall); wallOut(60.6, 6, 10.6, WHITE, hall, -1);
  annulus(66.4, 9.3, 63.2, 10.9, TILE, hall); annulus(63.4, 11, 60.4, 13.2, TILE, hall); annulus(60.4, 13.2, 57.4, 11, TILE, hall); annulus(57.6, 10.9, 54.6, 9.3, TILE, hall);
  annulus(66.5, 9.32, 65.8, 9.67, GREEN, hall); annulus(63.5, 11, 62.9, 11.44, GREEN, hall); annulus(57.9, 11.44, 57.3, 11, GREEN, hall); annulus(55.2, 9.67, 54.5, 9.32, GREEN, hall);
  wallOut(66.4, 8.9, 9.35, WHITE, hall); wallOut(65.7, 8.9, 9.6, WHITE, hall, -1); wallOut(63.3, 10.6, 11.05, WHITE, hall); wallOut(57.5, 10.6, 11.05, WHITE, hall, -1); wallOut(54.6, 8.9, 9.35, WHITE, hall, -1); wallOut(55.3, 8.9, 9.6, WHITE, hall); annulus(60.7, 13.3, 60.1, 13.3, WHITE, hall); wallOut(60.7, 13, 13.3, WHITE, hall); wallOut(60.1, 13, 13.3, WHITE, hall, -1);
  for (let i = 0; i < 72; i++) { const t = ((i + 0.5) * PI) / 36; if (hall(t)) continue; for (const r of [65.4, 55.6]) tower(m, [r * cos(t), r * sin(t)], 4, t, [[6, 0.45, WHITE], [9, 0.45, WHITE]]); const b = axis(m, C, t + PI / 72); if (i % 2 && !hall(t + PI / 72)) { b.panel(60.98, 1, arc(0, 0.75, 6.8, 9.8), "#8d2f2b"); b.panel(61.04, 1, [[-0.4, 6.9], [0.4, 6.9], [0.28, 8.2], [0, 9.1], [-0.28, 8.2]], GOLD); } }
  // The base of the chedi: white steps, then dark brick with a row of small leaves.
  tower(m, C, N, 0, [[6, 44.6, WHITE], [7.4, 44.6, WHITE], [7.41, 43.6, SHADE], [10, 43.4, WHITE], [10.5, 44, WHITE], [11.1, 44, "#c9beb0"], [11.11, 42.2, WHITE], [13.6, 42.2, WHITE], [14.2, 42.7, WHITE], [14.8, 42.7, "#c9beb0"], [14.81, 40.2, BRICK], [18.6, 40, BRICKDARK], [19.2, 40.6, BRICK], [19.9, 40.6, BRICKDARK], [19.91, 39.6, BRICKDARK], [20.6, 38.4, ORANGE], [20.61, 38.4, ORANGE]]);
  for (let i = 0; i < N; i++) { const b = axis(m, C, ((i + 1) * 2 * PI) / N), k = cos(PI / N); b.panel(42.2 * k + 0.12, 1, rect(0, 1.7, 12, 13.1), BRICKDARK); b.panel(40.15 * k + 0.1, 1, rect(0, 1.5, 15.7, 17.8), BRICKDARK); b.box(41.9 * k, 42.9 * k, -2.45, -2.05, 11.1, 14.6, WHITE); for (const v of [-1.1, 1.1]) b.panel(40.6 * k + 0.05, 1, [[v - 0.8, 19.85], [v + 0.8, 19.85], [v, 21.2]], "#e4d5c6"); }
  // The three great rings, the bell, the square throne, the columns and the spire.
  const swell = (z, r, h, d) => [[z, r - d, EDGE], [z + h * 0.18, r, ORANGE], [z + h * 0.62, r, LIGHT], [z + h * 0.92, r - d * 1.1, EDGE]];
  tower(m, C, N, 0, [[20.5, 38.2, ORANGE], [22.4, 37.2, EDGE], ...swell(22.6, 37, 3.2, 0.9), ...swell(25.8, 35.2, 3.1, 0.9), ...swell(28.9, 33.3, 3, 0.9), ...swell(31.9, 31.6, 1.7, 0.7), [33.7, 30.6, LIGHT], [35.2, 29.6, ORANGE], [39, 28.3, ORANGE], [44, 27.2, ORANGE], [49, 25.6, ORANGE], [53.5, 23.2, LIGHT], [57.5, 20, LIGHT], [60.8, 16, LIGHT], [63, 12, LIGHT], [63.6, 9, LIGHT]]);
  tower(m, C, 4, T, [[60.4, sq(11.3), EDGE], [61, sq(11.3), ORANGE], [65.6, sq(11), EDGE], [65.9, sq(12.2), ORANGE], [70.2, sq(12.2), LIGHT], [70.7, sq(12.9), LIGHT], [71.6, sq(12.9), ORANGE], [71.61, sq(12.9), ORANGE]]);
  tower(m, C, 24, 0, [[71.5, 7.8, "#6d3f22"], [74.4, 7.8, "#6d3f22"]]); for (let i = 0; i < 20; i++) { const t = (i * PI) / 10; tower(m, [9.2 * cos(t), 9.2 * sin(t)], 6, t, [[71.5, 0.6, LIGHT], [74.4, 0.6, LIGHT]]); }
  { const rings = [[74.2, 10.8, EDGE], [74.9, 11.2, ORANGE]]; for (let i = 0; i < 24; i++) { const k = i / 24, z = 74.9 + 39 * k, r = 10.9 * (1 - k) ** 1.02 + 1.35 * k; rings.push([z + 0.1, r - 0.4, EDGE], [z + 0.5, r, LIGHT]); } tower(m, C, 22, 0, [...rings, [114.2, 1.2, ORANGE], [115.8, 0.75, EDGE], [116.2, 0.3, "#3d5a4a"], [120.45, 0.05, "#3d5a4a"], [120.451, 0.05, "#3d5a4a"]]); }
  for (const b of sides(m, C, T)) { b.prism([[-0.12, 117], [0.12, 117], [0.12, 118.9], [-0.12, 118.9]], 0.9, 1.15, "#3d5a4a"); b.box(0.1, 1.1, -0.12, 0.12, 116.9, 117.15, "#3d5a4a"); }
  // The four halls, with the great one on the north side, and the stairs up to them.
  for (const [i, b] of sides(m, C, T).entries()) {
    const great = i === 1, W = great ? 8.2 : 6.6, top = great ? 24 : 18.5, eave = great ? 14.5 : 12, trim = "#efe9df", tile = GREEN, RED = "#8d2f2b";
    b.box(49, 78, -W - 2.6, W + 2.6, 5, 6.1, SHADE); b.box(50, 69, -W, W, 6, eave, PINK);
    b.roof({ u0: 49, u1: 70.5, w: W + 1.4, ridge: top, eave, tile, trim, out: [1, 1] }); b.gable(70, 1, W + 1, top, eave, WHITE); b.gable(49.6, -1, W + 1, top, eave, WHITE);
    for (const s of [1, -1]) { const c = axis(m, b.at(60.4, 0).slice(0, 2), T + (i * PI) / 2 + (s * PI) / 2); c.box(W - 1, W + 6.5, -4.4, 4.4, 6, eave - 2.6, PINK); c.roof({ u0: 0, u1: W + 7.4, w: 5.6, ridge: top - 4.4, eave: eave - 2.8, tile, trim, out: [0, 1] }); c.gable(W + 6.9, 1, 5.2, top - 4.4, eave - 2.8, WHITE); c.panel(W + 6.6, 1, arc(0, 1, 6.1, 9), RED); }
    // The open porch in front.
    const P = W - 1.6, pt = top - (great ? -1 : 2); for (const s of [1, -1]) for (const u of [70.6, 76.6]) b.box(u - 0.55, u + 0.55, s * (P - 0.6) - 0.55, s * (P - 0.6) + 0.55, 6, eave - 0.8, WHITE);
    b.roof({ u0: 69, u1: 77.8, w: P + 1.1, ridge: pt, eave: eave - 1, tile, trim, out: [0, 1] }); { const z0 = eave - 1, o = P - 1.1; for (const s of [1, -1]) b.panel(77.35, 1, s > 0 ? [[o, z0], [P + 0.6, z0], [0, pt - 0.5], [0, pt - 4.6]] : [[-o, z0], [0, pt - 4.6], [0, pt - 0.5], [-P - 0.6, z0]], WHITE); }
    b.panel(69.08, 1, arc(0, P - 1.6, 6.1, eave + 1.4), great ? "#5a2420" : RED); b.panel(69.16, 1, arc(0, 1.5, 6.1, eave - 1), great ? "#b8862c" : "#6b2420");
    // The stairs through the edge of the terrace.
    const wide = great ? 12 : 6, far = great ? 106 : 102, steps = 14; for (let k = 0; k < steps; k++) b.box(87, far - (k * (far - 88)) / steps, -wide, wide, -1, 5 - ((steps - 1 - k) * 5) / steps, k % 2 ? "#cfc8bc" : "#bdb6aa");
    for (const s of [1, -1]) { b.prism([[s * (wide + 0.6) - 0.6, -1], [s * (wide + 0.6) + 0.6, -1], [s * (wide + 0.6) + 0.6, 1.4], [s * (wide + 0.6) - 0.6, 1.4]], far - 3, far + 0.6, WHITE); for (let k = 0; k < 5; k++) { const u0 = 87 + (k * (far - 90)) / 5; b.box(u0, u0 + (far - 90) / 5, s * (wide + 0.6) - 0.5, s * (wide + 0.6) + 0.5, -1, 6 - k * 0.95, WHITE); } tower(m, spot2(b, far, s * (wide + 0.6)), 4, T, [[1.3, 0.9, WHITE], [2.6, 0.8, WHITE], [3, 0.4, WHITE], [4.6, 0.05, WHITE], [4.61, 0.05, WHITE]]); }
  }
  // The small belfries on the terrace.
  for (let i = 0; i < 24; i++) { const t = T + ((i + 0.5) * PI) / 12, p = [79 * cos(t), 79 * sin(t)]; tower(m, p, 4, t, [[5, sq(1.5), WHITE], [5.9, sq(1.5), SHADE], [5.91, sq(1.2), WHITE], [6, sq(1.2), WHITE]]); for (const q of sides(m, p, t)) q.box(0.75, 1.15, 0.75, 1.15, 5.9, 8.6, WHITE); tower(m, p, 4, t, [[8.5, sq(1.4), WHITE], [8.9, sq(1.4), WHITE], [8.91, sq(1.1), WHITE], [9.7, sq(0.75), WHITE], [9.71, sq(0.6), WHITE], [10.6, sq(0.3), WHITE], [12.6, 0.04, WHITE], [12.61, 0.04, WHITE]]); }
  m.save("w260617833", "Phra Pathom Chedi", "The spot, the round gallery's edge and the stairs are OpenStreetMap's. The height of 120.45 m and the 235.5 m around the foot are from Wikipedia. The heights of the parts, the terrace of about 5 m, the gallery, the four halls, the 24 belfries and the colors are estimated from open photos on Wikimedia Commons, among them Phra Pathom Chedi - Day.jpg, WatPhraprathomJedi2.jpg and Phra Pathom Chedi 01.jpg. The halls on the east, west and south sides are drawn alike, which is simpler than they are.", ["w1496598947"]);
}

// Chali Mongkhon Asana: the small castle of cream and red, and the covered bridge over the pond to the red Mari Ratcharat Ballang house.
{
  const m = model([13.818852, 100.045974]), T = rad(92.4), a = axis(m, [0, 0], T), CREAM = "#ecdcae", PALE = "#f4ead0", RED = "#a43d36", ROSE = "#b5564c", WOOD = "#5c2a24", GLASS = "#3a3230";
  const cone = (p, r, z0, z1, n = 12) => tower(m, p, n, 0, [[z0 - 0.35, r * 0.8, WOOD], [z0, r, RED], [z1, 0.08, RED], [z1 + 0.01, 0.08, RED]]);
  a.box(-5, 5.4, -10, 10, -1, 0.5, "#d9cdb0"); a.box(-4.2, 2.6, -9.2, 9.2, 0.4, 7.6, CREAM);
  { const e = [[-4.8, -9.8], [5, -9.8], [5, 9.8], [-4.8, 9.8]].map(([u, v]) => spot2(a, u, v)), r = [[-0.4, -6.2], [0.6, -6.2], [0.6, 6.2], [-0.4, 6.2]].map(([u, v]) => spot2(a, u, v)); m.solid(e, 7.5, r, 10.8, RED); }
  // The two floors of open walks, with their arches, railings and small gables.
  a.box(2.4, 4.7, -9.2, 9.2, 3.7, 4.1, PALE); a.box(2.4, 4.9, -9.5, 9.5, 7.2, 7.6, PALE);
  for (const s of [1, -1]) for (let i = 0; i < 4; i++) { const v = s * (3.4 + i * 1.75); a.box(4.2, 4.6, v - 0.17, v + 0.17, 0.4, 7.4, PALE); if (i < 3) { const c = v + s * 0.875; for (const z of [0.5, 4.1]) { a.box(4.35, 4.55, c - 0.7, c + 0.7, z + 0.75, z + 0.9, PALE); for (const k of [-0.5, -0.17, 0.17, 0.5]) a.box(4.38, 4.52, c + k - 0.08, c + k + 0.08, z, z + 0.8, PALE); a.box(4.3, 4.6, c - 0.7, c + 0.7, z + 2.75, z + 3.2, PALE); a.panel(2.66, 1, rect(c, 0.45, z + 0.1, z + 2.5), GLASS); } a.prism([[c - 0.75, 7.6], [c + 0.75, 7.6], [c + 0.5, 8.1], [c, 9], [c - 0.5, 8.1]], 4.5, 4.85, PALE); } a.box(4.3, 4.8, v - 0.12, v + 0.12, 7.6, 8.5, PALE); }
  for (const s of [1, -1]) { const b = axis(m, [0, 0], T + (s * PI) / 2); for (const u of [-2.4, 0, 2]) for (const z of [0.9, 4.5]) b.panel(9.28, 1, arc(s > 0 ? -u : u, 0.5, z, z + 2.3), GLASS); }
  for (const u of [-2.6]) for (const v of [-7, -4.5, 4.5, 7]) for (const z of [1, 4.6]) a.panel(-4.26, -1, rect(v, 0.5, z, z + 2), GLASS);
  // The turrets at the corners.
  for (const s of [1, -1]) { const p = spot2(a, 4, s * 9.3); tower(m, p, 12, 0, [[-1, 1.25, CREAM], [8.6, 1.25, CREAM], [8.61, 1.45, PALE], [9.7, 1.45, WOOD]]); cone(p, 1.95, 7.9, 8.5); cone(p, 1.9, 9.8, 11.3); }
  // The tower in the middle: a pointed turret on one side, a timbered one on the other, and the red-roofed bay between them.
  a.box(-1, 4.9, -2.9, 2.9, 0.4, 11, CREAM); a.box(-1.1, 5, -3, 3, 11, 11.2, PALE); for (let i = 0; i < 7; i++) a.box(4.7, 4.9, -1.8 + i * 0.6 - 0.1, -1.8 + i * 0.6 + 0.1, 11.2, 11.7, PALE); a.box(4.65, 4.95, -2.2, 2.2, 11.7, 11.85, PALE);
  { const p = spot2(a, 4.6, 2.9), q = spot2(a, 4.6, -2.9); tower(m, p, 14, 0, [[-1, 1.3, CREAM], [11.6, 1.3, CREAM], [11.61, 1.3, CREAM]]); cone(p, 2, 11.6, 12.4, 14); tower(m, p, 14, 0, [[12, 1.3, CREAM], [12.8, 1.3, CREAM]]); cone(p, 1.55, 12.8, 16); tower(m, p, 4, 0, [[15.8, 0.1, WOOD], [19.4, 0.04, WOOD], [19.41, 0.04, WOOD]]);
    tower(m, q, 14, 0, [[-1, 1.3, CREAM], [11.2, 1.3, CREAM], [11.21, 1.3, CREAM]]); const b = axis(m, q, T); b.box(-1.6, 1.7, -1.5, 1.5, 11.1, 12.8, PALE); for (const v of [-1.4, 0, 1.4]) b.box(1.7, 1.76, v - 0.1, v + 0.1, 11.1, 12.8, WOOD); b.prism([[-2, 12.6], [2, 12.6], [0, 15]], -2, 2.2, RED, WOOD); for (const x of [0, 1]) b.panel(1.78, 1, rect(-0.7 + x * 1.4, 0.35, 11.5, 12.5), GLASS); for (const z of [9.2]) for (const s of [p, q]) axis(m, s, T).panel(1.34, 1, rect(0, 0.25, z, z + 1), GLASS); }
  a.box(4.6, 6.6, -2, 2, 0.4, 7, PALE); for (const v of [-1.9, -0.9, 0.9, 1.9]) a.box(6.6, 6.68, v - 0.1, v + 0.1, 0.5, 7, WOOD); for (const z of [3.6, 4.3, 6.8]) a.box(6.6, 6.68, -2, 2, z, z + 0.18, WOOD); a.panel(6.66, 1, rect(0, 0.8, 4.5, 6.8), GLASS); a.panel(6.66, 1, arc(0, 0.85, 0.5, 3.3), GLASS); for (const s of [1, -1]) a.panel(6.66, 1, rect(s * 1.4, 0.35, 4.6, 6.7), GLASS);
  { const e = [[4.2, -2.8], [7.6, -2.8], [7.6, 2.8], [4.2, 2.8]].map(([u, v]) => spot2(a, u, v)), r = [[4.4, -1.4], [5.6, -1.4], [5.6, 1.4], [4.4, 1.4]].map(([u, v]) => spot2(a, u, v)); m.solid(e, 6.95, r, 8.4, RED); a.prism([[-1.5, 8.2], [1.5, 8.2], [0, 10]], 4.4, 6.4, RED, WOOD); }
  // The covered bridge on its posts, with the raised room in the middle.
  const p0 = spot2(a, -4, 0), p1 = m.spot([13.81831, 100.046025]), L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), b = axis(m, p0, Math.atan2(p1[1] - p0[1], p1[0] - p0[0])), F = 4.1;
  b.box(0, L, -1.5, 1.5, F - 0.35, F, WOOD); b.box(0, L, -1.4, 1.4, F, F + 1.2, PALE); b.box(0, L, -1.3, 1.3, F + 1.2, F + 2.6, "#8f9a94"); b.prism([[-2, F + 2.5], [2, F + 2.5], [0, F + 3.7]], 0, L, RED);
  for (const s of [1, -1]) { const c = axis(m, p0, Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) + (s * PI) / 2), n = Math.round(L / 2.4); for (let i = 0; i < n; i++) { const x = -s * ((i + 0.5) * L) / n, w = L / n / 2; for (const [k, o] of [[1, 0], [-1, 0.02]]) c.panel(1.42 + o, 1, [[x - k * w - 0.1, F + 0.05], [x - k * w + 0.1, F + 0.05], [x + k * w + 0.1, F + 1.15], [x + k * w - 0.1, F + 1.15]], WOOD); c.box(1.35, 1.48, x - w - 0.09, x - w + 0.09, F, F + 2.6, PALE); c.box(1.38, 1.5, x - w, x + w, F + 1.12, F + 1.28, WOOD); } for (let i = 0; i < 9; i++) { const u = 3 + (i * (L - 6)) / 8; b.box(u - 0.14, u + 0.14, s * 1.2 - 0.14, s * 1.2 + 0.14, -2.5, F, WHITE); limb(m, b, [u, s * 2.6, -2.4], [u, s * 1.2, F - 0.3], 0.14, 0.14, WOOD); } }
  { const u = L * 0.52; b.box(u - 3, u + 3, -2.2, 2.2, F - 0.2, F + 1.2, PALE); b.box(u - 2.9, u + 2.9, -2.1, 2.1, F + 1.2, F + 3, "#8f9a94"); for (const s of [1, -1]) for (const x of [-3, -1, 1, 3]) b.box(u + x - 0.1, u + x + 0.1, s * 2.15 - 0.1, s * 2.15 + 0.1, F - 0.2, F + 3, WOOD); const q = (x, y) => [[u - x, -y], [u + x, -y], [u + x, y], [u - x, y]].map(([e, n]) => spot2(b, e, n)); m.solid(q(3.7, 2.9), F + 2.9, q(1.7, 1.2), F + 4.1, RED); m.solid(q(1.5, 1), F + 4, q(1.5, 1), F + 4.8, PALE); m.solid(q(2.2, 1.6), F + 4.7, q(0.3, 0.2), F + 5.5, RED); }
  // The red house at the far end.
  const M = m.spot([13.818232, 100.046037]), h = axis(m, M, rad(-3)), K = "#9c3b33", KD = "#7c2d27", hip = (u0, u1, v0, v1, z0, z1) => { const e = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => spot2(h, u, v)), long = u1 - u0 > v1 - v0, d = Math.min(u1 - u0, v1 - v0) / 2 - 0.1, r = [[u0 + d, v0 + d], [u1 - d, v0 + d], [u1 - d, v1 - d], [u0 + d, v1 - d]].map(([u, v]) => spot2(h, u, v)); m.solid(e, z0, r, z1, long ? RED : ROSE); };
  h.box(-3.4, 4, -8, 7.6, -1, 6.6, K); h.box(-10.8, 11.6, -3.6, 2, -1, 6.4, K); hip(-4.1, 4.7, -8.7, 8.3, 6.5, 10.4); hip(-11.5, 12.3, -4.4, 2.8, 6.3, 9.6); h.box(-3.45, 4.05, -8.05, 7.65, 3.3, 3.55, PALE); h.box(-10.85, 11.65, -3.65, 2.05, 3.3, 3.55, PALE);
  for (const v of [-6.4, -4.9, 3.4, 5]) for (const [u, d] of [[4.1, 1], [-3.5, -1]]) for (const z of [1, 4.2]) { h.panel(u + d * 0.03, d, rect(v, 0.55, z - 0.1, z + 1.7), PALE); h.panel(u + d * 0.08, d, rect(v, 0.42, z, z + 1.6), GLASS); }
  for (const [u, d] of [[11.66, 1], [-10.86, -1]]) for (const v of [-2.4, 0.6]) for (const z of [1, 4.2]) { h.panel(u + d * 0.03, d, rect(v, 0.6, z - 0.1, z + 1.7), PALE); h.panel(u + d * 0.08, d, rect(v, 0.46, z, z + 1.6), GLASS); }
  for (const s of [1, -1]) { const c = axis(m, M, rad(-3) + (s * PI) / 2); for (const x of [-8.4, -5.6, 6.2, 9.2]) for (const z of [1, 4.2]) { const f = s > 0 ? 2.08 : 3.68; c.panel(f, 1, rect(-s * x, 0.6, z - 0.1, z + 1.7), PALE); c.panel(f + 0.05, 1, rect(-s * x, 0.46, z, z + 1.6), GLASS); } }
  m.save("w96940850", "Chali Mongkhon Asana Residence", "The outlines of the castle, the covered bridge and the Mari Ratcharat Ballang house are OpenStreetMap's. All heights, about 11 m to the tower's top and 19 m to the needle, the arches, the turrets, the timber and the colors are estimated from open photos of Sanam Chandra Palace on Wikimedia Commons. The red house is seen in few open photos, so its windows and roofs are simple. The dog's statue in front is left out.", ["w96940847", "w260617822"]);
}

// Samakkhi Mukhamat Hall, low and wide under orange roofs in steps, joined to the white Watchari Rommaya with its two floors.
{
  const m = model([13.820387, 100.044483]), T = rad(99), a = axis(m, [0, 0], T), TILE = "#cf6a35", GREEN = "#3f6b52", PANEL = "#35564b", TRIM = "#d9c38c", W = "#f0ede4";
  a.box(-0.6, 28.8, -9.4, 9.4, -1, 1, "#cfc9bb"); a.box(0, 28, -8.6, 8.6, 1, 5, PANEL); a.box(-0.5, 28.6, -9, 9, 4.9, 5.3, TRIM);
  for (const s of [1, -1]) { const b = axis(m, [0, 0], T + (s * PI) / 2); for (let i = 0; i < 8; i++) { const v = -s * (1.75 + i * 3.5); b.box(8.5, 8.85, v - 1.85, v - 1.6, 1, 5, GOLD); for (const k of [-0.8, 0.8]) { b.panel(8.66, 1, rect(v + k, 0.62, 1.3, 4.5), GREEN); b.panel(8.71, 1, [[v + k, 2.1], [v + k + 0.35, 2.9], [v + k, 3.7], [v + k - 0.35, 2.9]], "#cfd8cf"); } } }
  for (let i = 0; i < 3; i++) { const v = -5.7 + i * 5.7; a.box(27.9, 28.3, v - 2.95, v - 2.65, 1, 5, GOLD); for (const k of [-1.9, -0.65, 0.65, 1.9]) { a.panel(28.06, 1, rect(v + k, 0.52, 1.3, 4.5), GREEN); a.panel(28.11, 1, [[v + k, 2.1], [v + k + 0.3, 2.9], [v + k, 3.7], [v + k - 0.3, 2.9]], "#cfd8cf"); } } a.box(27.9, 28.3, 8.3, 8.6, 1, 5, GOLD); for (let i = 0; i < 4; i++) a.box(28, 30.4 - i * 0.4, -4, 4, -1, 0.25 + i * 0.25, i % 2 ? "#cfc9bb" : "#bdb7a9");
  { const q = (x, y, z) => [[-0.6 - x * 0, -y], [28 + x, -y], [28 + x, y], [-0.6, y]].map(([u, v]) => spot2(a, u, v)); for (const [x, y, z0, x1, y1, z1] of [[1.8, 10.6, 5.2, 0, 8, 6.5], [0.6, 8.4, 6.8, -1, 6.4, 7.8], [-0.6, 6.8, 8.1, -2, 5.2, 8.9]]) { m.solid(q(x, y), z0, q(x1, y1), z1, TILE); m.solid(q(x + 0.05, y + 0.05), z0 - 0.3, q(x + 0.05, y + 0.05), z0, GREEN); } }
  a.roof({ u0: 0, u1: 26.4, w: 5.6, ridge: 14.2, eave: 8.9, tile: TILE, trim: GOLD, out: [0, 1] }); a.gable(25.9, 1, 5.2, 14.2, 8.9, W); a.panel(25.98, 1, [[-3.4, 9.5], [3.4, 9.5], [0, 13]], GOLD); for (const v of [-1.6, 0, 1.6]) a.panel(26.05, 1, rect(v, 0.6, 9.6, 10.3), W); tower(m, spot2(a, 26.4, 0), 6, T, [[14.1, 0.3, GOLD], [15.4, 0.16, GOLD], [17.6, 0.03, GOLD], [17.61, 0.03, GOLD]]);
  // Watchari Rommaya, with its ridge across.
  const c = spot2(a, -7.2, -0.4), b = axis(m, c, T + PI / 2); a.box(-14.4, 0, -12.9, 12, -1, 0.8, "#cfc9bb"); b.box(-11.2, 11.2, -5.6, 5.6, 0.7, 9.2, W); b.box(-11.4, 11.4, -5.8, 5.8, 4.7, 5, SHADE); b.box(-11.4, 11.4, -5.8, 5.8, 8.8, 9.2, TRIM);
  b.roof({ u0: -12.2, u1: 12.2, w: 7, ridge: 15.6, eave: 9, tile: TILE, trim: GOLD }); b.roof({ u0: -8.6, u1: 8.6, w: 5.4, ridge: 17, eave: 11.4, tile: TILE, trim: GOLD }); for (const d of [1, -1]) { b.gable(d * 11.7, d, 6.6, 15.6, 9, W); b.panel(d * 11.78, d, [[-3.8, 9.8], [3.8, 9.8], [0, 14.2]], GOLD); b.gable(d * 8.1, d, 5, 17, 11.4, GOLD); }
  const window = (x, u, d, v, z) => { x.panel(u + d * 0.05, d, [[v - 0.7, z - 0.2], [v + 0.7, z - 0.2], [v + 0.7, z + 1.8], [v, z + 3], [v - 0.7, z + 1.8]], GOLD); x.panel(u + d * 0.11, d, rect(v, 0.45, z, z + 1.7), DARK); };
  for (const d of [1, -1]) for (const v of [-3.4, 0, 3.4]) for (const z of [1.5, 5.6]) window(b, d * 11.2, d, v, z);
  for (const s of [1, -1]) { const x = axis(m, c, T + PI / 2 + (s * PI) / 2); for (let i = 0; i < 7; i++) for (const z of s > 0 ? [1.5, 5.6] : [5.6]) window(x, 5.6, 1, -9 + i * 3, z); }
  { const p = axis(m, c, T + PI); p.box(5.5, 10, -2.4, 2.4, -1, 4.8, W); for (const v of [-2.1, 2.1]) p.box(9.4, 9.9, v - 0.25, v + 0.25, 4.8, 8.4, W); p.roof({ u0: 5, u1: 10.8, w: 3.4, ridge: 12.4, eave: 8.2, tile: TILE, trim: GOLD, out: [0, 1] }); p.gable(10.4, 1, 3.1, 12.4, 8.2, GOLD); p.panel(10.06, 1, arc(0, 1.1, -0.9, 3.4), DARK); }
  // The raised walk that leads south to the next residence.
  a.box(-37, -17, -0.7, 3.2, 4, 4.4, W); for (let i = 0; i < 6; i++) for (const v of [-0.4, 2.9]) a.box(-36.6 + i * 3.8, -36.2 + i * 3.8, v - 0.2, v + 0.2, -1, 4, W); for (const v of [-0.6, 3.1]) { a.box(-37, -17, v - 0.08, v + 0.08, 5.1, 5.3, GREEN); for (let i = 0; i < 20; i++) a.box(-36.9 + i, -36.8 + i, v - 0.05, v + 0.05, 4.4, 5.1, GREEN); }
  m.save("w96937112", "Samakkhi Mukhamat Hall", "The outline, which also holds the Watchari Rommaya residence, is OpenStreetMap's. All heights, about 14 m to the hall's ridge and 17 m to the residence's, the steps of the roofs, the green panels, the windows and the colors are estimated from open photos of Sanam Chandra Palace on Wikimedia Commons. How the residence's roof is turned is read from the photos. The carved gables are plain gold here.", ["w260617823"]);
}

// Phra Prathon Chedi: the mound of old brick in tiers, the white balustrade and the weathered prang on top.
{
  const m = model([13.81493, 100.0969]), T = rad(1), C = [0, 0], a = axis(m, C, T), B = "#94553f", B1 = "#a3634a", B2 = "#7d4635", TOP = "#8a5a45", W = "#d8d6d0", G = "#a5a39d";
  const tier = (h, z0, z1, k, color, top = TOP) => { const n = 5, d = (z1 - z0) / n; for (let i = 0; i < n; i++) { const r = h - (k * i) / (n - 1); a.box(-r, r, -r, r, z0 + i * d, z0 + (i + 1) * d, i % 2 ? color : B1, i % 2 ? B2 : top); } };
  a.box(-25.5, 25.5, -25.5, 25.5, -1, 0.7, B2, TOP); tier(23.6, 0.6, 3, 0.8, B); a.box(-22, 22, -22, 22, 3, 6.4, B, TOP); tier(22.4, 6.4, 8.6, 1.2, B); tier(15.8, 8.6, 13, 2.2, B); tier(13, 13, 16, 1.4, B2);
  for (const q of sides(m, C, T)) { for (let i = 0; i < 11; i++) { const v = -20 + i * 4; q.box(21.8, 22.5, v - 0.5, v + 0.5, 3, 6.4, i % 3 ? B1 : B2); } q.box(20, 26.5, -5, 5, -1, 2.6, B, TOP); q.box(20, 24.4, -3.4, 3.4, 2.6, 5, B1, TOP); for (let i = 0; i < 6; i++) { const v = -10 + i * 4; q.box(14, 14.6, v - 0.6, v + 0.6, 8.6, 12.4, i % 2 ? B2 : B1); }
    q.box(11.5, 11.8, -11.8, 11.8, 16, 16.25, WHITE); q.box(11.5, 11.8, -11.8, 11.8, 17, 17.2, WHITE); for (let i = 0; i < 9; i++) { const v = -11.6 + i * 2.9; q.box(11.4, 11.9, v - 0.2, v + 0.2, 16, 17.5, WHITE); if (i < 8) for (const k of [0.75, 1.45, 2.15]) q.box(11.55, 11.75, v + k - 0.12, v + k + 0.12, 16.2, 17, WHITE); } }
  a.box(-11.8, 11.8, -11.8, 11.8, 15.8, 16.05, "#b9aea2");
  { const l = []; let z = 16, r = 4.3; for (let i = 0; i < 8; i++) { l.push([z, r, i % 2 ? G : W], [z + 0.62, r - 0.12, i % 3 ? G : W]); z += 0.82; r -= 0.21; } tower(m, C, 8, T, [...l, [z, 2.75, "#d7ab35"], [z + 0.8, 2.7, W], [z + 0.81, 2.9, W], [z + 1.3, 2.9, G], [z + 1.31, 2.5, W], [z + 4, 2.4, G], [z + 4.1, 1.75, W], [z + 5.6, 1.7, G], [z + 7.2, 1.5, W], [z + 8.4, 0.9, G], [z + 8.6, 0.5, G]]); for (const q of sides(m, C, T)) { q.box(1.6, 2.6, -1, 1, z + 1.2, z + 4.6, W); q.panel(2.66, 1, [[-0.55, z + 1.5], [0.55, z + 1.5], [0.55, z + 3], [0, z + 3.9], [-0.55, z + 3]], "#6f6b66"); q.box(1.2, 1.9, -0.35, 0.35, z + 4.6, z + 6.6, G); } tower(m, C, 4, T, [[z + 8.4, 0.09, DARK], [z + 11, 0.04, DARK], [z + 11.01, 0.04, DARK]]); for (const [u, v] of [[0.7, 0], [0, 0.7], [-0.7, 0], [0, -0.7]]) limb(m, a, [0, 0, z + 9.2], [u, v, z + 10.3], 0.06, 0.03, DARK); }
  m.save("w1227287979", "Phra Prathon Chedi", "The spot and the edge of the brick mound are OpenStreetMap's. The height of about 34 m, the tiers, the balustrade, the prang and the colors are estimated from open photos of Wat Phra Prathon Chedi on Wikimedia Commons. The worn brick is drawn straighter than it is, and that all four sides have steps is a guess.", []);
}

// Thap Khwan: dark teak houses on posts around an open deck, under steep roofs of brown tiles.
{
  const m = model([13.818188, 100.045656]), T = rad(-11.3), a = axis(m, [0, 0], T), TEAK = "#54392c", TEAK2 = "#412c23", TILE = "#b06a42", RIM = "#6b4433";
  /** One house along the axis `b`, with its ridge along it. */
  const home = (b, u0, u1, w, k = 1) => { const f = 2.3, e = f + 2.7, r = e + 4.6 * k; for (let u = u0 + 0.3; u <= u1; u += (u1 - u0 - 0.6) / 3) for (const v of [-w + 0.3, w - 0.3]) b.box(u - 0.17, u + 0.17, v - 0.17, v + 0.17, -1, f, TEAK2); b.box(u0, u1, -w, w, f - 0.25, f, TEAK2); b.box(u0, u1, -w, w, f, e + 0.2, TEAK);
    for (const s of [1, -1]) { b.prism(s > 0 ? [[0, r], [0, r - 0.3], [w + 0.35, e + 0.35], [w + 0.45, e + 0.65]] : [[0, r], [-w - 0.45, e + 0.65], [-w - 0.35, e + 0.35], [0, r - 0.3]], u0 - 0.9, u1 + 0.9, TILE, RIM); b.prism(s > 0 ? [[w * 0.9, e + 0.5], [w * 0.9, e + 0.25], [w + 1.5, e - 0.45], [w + 1.5, e - 0.2]] : [[-w * 0.9, e + 0.5], [-w - 1.5, e - 0.2], [-w - 1.5, e - 0.45], [-w * 0.9, e + 0.25]], u0 - 0.9, u1 + 0.9, TILE, RIM); }
    for (const [u, d] of [[u0, -1], [u1, 1]]) { b.panel(u + d * 0.02, d, [[-w, e], [w, e], [0, r - 0.4]], TEAK2); for (const s of [1, -1]) { const q = [[0, r + 0.5], [0, r - 0.15], [s * (w + 0.5), e + 0.4], [s * (w + 0.6), e + 0.95]]; b.prism(s > 0 ? q : [...q].reverse(), u + d * 0.8 - 0.1, u + d * 0.8 + 0.1, RIM); } for (const v of [-w / 2, w / 2]) { b.panel(u + d * 0.05, d, rect(v, 0.5, f + 0.8, f + 2), "#8b7a66"); } }
    for (const s of [1, -1]) { const c = axis(m, spot2(b, 0, 0), Math.atan2(b.at(1, 0)[1] - b.at(0, 0)[1], b.at(1, 0)[0] - b.at(0, 0)[0]) + (s * PI) / 2); for (let i = 0; i < 4; i++) { const u = u0 + ((i + 0.5) * (u1 - u0)) / 4; c.panel(w + 0.04, 1, rect(-s * u, 0.45, f + 0.8, f + 2), "#8b7a66"); c.box(w, w + 0.06, -s * u + 0.9, -s * u + 1.05, f, e, TEAK2); } } };
  a.box(-9, 9, -6, 6, 1.9, 2.15, "#7a5b49"); for (const u of [-7, -2.4, 2.4, 7]) for (const v of [-4, 0, 4]) a.box(u - 0.15, u + 0.15, v - 0.15, v + 0.15, -1, 1.9, TEAK2);
  const at = (u, v, turn) => axis(m, spot2(a, u, v), T + turn); home(at(-11.4, 0, PI / 2), -5.6, 5.6, 2.7); home(at(11.4, 0, PI / 2), -5.6, 5.6, 2.7); home(at(0, 7.4, 0), -5, 5, 2.4); home(at(0, -7.4, 0), -5, 5, 2.4); for (const [u, v] of [[-11.2, 8.8], [11.2, 8.8], [-11.2, -8.8], [11.2, -8.8]]) home(at(u, v, 0), -2, 2, 1.4, 0.55);
  for (let i = 0; i < 5; i++) a.box(6.4, 8.2, -7 - i * 0.45 - 0.45, -7 - i * 0.45, 1.6 - i * 0.4, 1.75 - i * 0.4, "#7a5b49");
  m.save("w260617816", "Thap Khwan Thai House", "The outline is OpenStreetMap's, and it covers the whole group of houses. The number and places of the houses around the deck, the heights of about 10 m and the colors are estimated from two open photos of the house in Sanam Chandra Palace on Wikimedia Commons.");
}

// The map's own trees also stand on the models. Take those away.
if (existsSync(new URL("trees.bin", place))) {
  const { center } = JSON.parse(readFileSync(new URL("place.json", place))), file = new URL("trees.bin", place), raw = readFileSync(file), list = new Int16Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)), KX = KY * cos((center[0] * PI) / 180), kept = [];
  // Each: a spot, a turn in degrees, and how far to clear along and across.
  const CLEAR = [[[13.819677, 100.060104], 9, -106, 106, -108, 108], [[13.818852, 100.045974], 92.4, -12, 14, -14, 14], [[13.81858, 100.046], 0, -5, 5, -26, 26], [[13.818232, 100.046037], 0, -14, 15, -12, 11], [[13.820387, 100.044483], 99, -22, 36, -16, 15], [[13.81493, 100.0969], 0, -30, 30, -30, 30], [[13.818188, 100.045656], -11.3, -17, 17, -13, 13]];
  for (let i = 0; i < list.length; i += 3) {
    const x = list[i] / 2, y = list[i + 1] / 2;
    if (!CLEAR.some(([[la, lo], deg, u0, u1, v0, v1]) => { const p = x - (lo - center[1]) * KX, q = y - (la - center[0]) * KY, t = rad(deg), u = p * cos(t) + q * sin(t), v = q * cos(t) - p * sin(t); return u > u0 && u < u1 && v > v0 && v < v1; })) kept.push(list[i], list[i + 1], list[i + 2]);
  }
  writeFileSync(file, Buffer.from(Int16Array.from(kept).buffer)); console.log(`Trees: ${(list.length - kept.length) / 3} taken away, ${kept.length / 3} kept`);
}
