// Draws the landmarks of Phichit as light 3D models. Run: node site/scripts/art/phichit.mjs <github-username>
// Outlines and places are from OpenStreetMap and Overture. Shapes and colors are estimated from openly licensed photos on Wikimedia Commons, named in each model's notes.
// Modern landmarks, and those without a known date, are plain shapes in plain colors, and modern statues aren't drawn. Keep them so: LESSONS.md in the place's folder says why.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const by = process.argv[2], place = new URL("../../../places/th/phichit/", import.meta.url), out = new URL("buildings/", place);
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

// Wat Pho Prathap Chang: the roofless ordination hall of brick, with its pointed front toward the west, in a low walled yard.
{
  const m = model([16.302826, 100.31558]), a = axis(m, [19.2, 1], PI), r = chance(41);
  a.box(-15, 22, -19, 16, -2, 0.12, "#b47a5c"); for (const v of [-19, 16]) { a.box(-15, 22, v - 0.6, v + 0.6, -2, 1.5, WORN, BRICK); a.box(-15, 22, v - 0.8, v + 0.8, 1.5, 1.8, BRICK, OLD); } a.box(-15.6, -14.4, -19, 16, -2, 1.7, WORN, BRICK); for (const [v0, v1] of [[-19.6, -2], [2, 16.6]]) { a.box(21.4, 22.6, v0, v1, -2, 1.5, WORN, BRICK); a.box(21.2, 22.8, v0, v1, 1.5, 1.8, BRICK, OLD); }
  a.box(-11.2, 11.2, -7.2, 7.2, -2, 0.7, WORN, BRICK); a.box(-10.8, 10.8, -6.9, 6.9, 0.7, 1.3, BRICK, OLD);
  // Long walls, with pilasters, seven windows and the stumps of the pillars that held the roof.
  for (const s of [1, -1]) {
    a.box(-10.2, 10.2, s * 6 - 0.45, s * 6 + 0.45, 1.3, 7.9, BRICK, WORN);
    for (let i = 0; i < 7; i++) { const u = -8.1 + i * 2.7; a.box(u - 0.75, u + 0.75, s * 6.1 - 0.5, s * 6.1 + 0.5, 2.6, 5.5, OLD, WORN); a.window(u, s * 6.7, s, 0.45, 2.9, 5.1, DARK); a.box(u + 1.1, u + 1.6, s * 6.15 - 0.5, s * 6.15 + 0.5, 1.3, 7.7 - r() * 0.7, WORN); }
    for (let i = 0; i < 12; i++) { const u = -9.4 + i * 1.65; a.box(u - 0.5, u + 0.5, s * 6 - 0.4, s * 6 + 0.4, 7.8, 8 + r() * 0.7, i % 3 ? BRICK : WORN); } for (let i = 0; i < 6; i++) { const u = -7 + i * 2.9; a.box(u - 0.4, u + 0.4, s * 3.3 - 0.4, s * 3.3 + 0.4, 6, 9.6 + r() * 1.1, BRICK, WORN); }
  }
  // A modern metal roof stands inside the walls, over the Buddha.
  a.prism([[-5.5, 6.6], [5.5, 6.6], [0, 8.9]], -10, 10, "#77736d", WORN);
  /** An end wall with a broken, pointed top. */
  const end = (u, k) => a.prism([[-6.5, 1.3], [6.5, 1.3], [6.3, 8.4], [5.3, 9 * k], [4.3, 9.4 * k], [3.1, 10.6 * k], [2, 11.1 * k], [1.1, 12.8 * k], [0.3, 14.4 * k], [-0.4, 14 * k], [-1.3, 12.2 * k], [-2.4, 11 * k], [-3.4, 9.9 * k], [-4.6, 9.1 * k], [-5.6, 8.6], [-6.3, 7.8]], u - 0.55, u + 0.55, BRICK, OLD);
  end(10.1, 1); end(-10.1, 0.86);
  for (const [v, w, h] of [[0, 0.95, 5.6], [4.2, 0.8, 4.4], [-4.2, 0.8, 4.4]]) {
    for (const s of [1, -1]) a.box(10.5, 11.1, v + s * (w + 0.3) - 0.3, v + s * (w + 0.3) + 0.3, 1.3, h + 0.2, PLASTER); a.panel(10.72, 1, [[v - w, 1.3], [v + w, 1.3], [v + w, h], [v - w, h]], DARK); let z = h; for (const f of [1.75, 1.4, 1.05, 0.72, 0.42]) { a.box(10.5, 11.1, v - w * f, v + w * f, z, z + (v ? 0.32 : 0.5), PLASTER); z += v ? 0.32 : 0.5; } a.box(10.55, 10.95, v - 0.12, v + 0.12, z, z + (v ? 0.5 : 1), PLASTER);
    for (let i = 0; i < 3; i++) a.box(10.8 + i * 0.5, 11.3 + i * 0.5, v - w - 0.2, v + w + 0.2, -1, 1.15 - i * 0.35, WORN, OLD);
  }
  a.panel(10.68, 1, [[-3, 6.4], [-1.9, 5], [-1.8, 9.8], [-2.9, 9.2]], PLASTER); a.panel(10.68, 1, [[1.9, 5.4], [2.8, 6], [3.2, 8.8], [1.9, 9.6]], PLASTER);
  // The one pillar of the porch that still stands.
  a.box(12.6, 15.2, -5.9, -3.3, -1, 1.5, WORN, BRICK); tower(m, spot2(a, 13.9, -4.6), 4, 0, [[1.5, sq(0.72), WORN], [5.5, sq(0.66), BRICK], [9.2, sq(0.6), WORN], [10.9, sq(0.5), WORN], [10.91, sq(0.5), WORN]]);
  // A small chedi in the yard, and the stumps of boundary stones.
  { const p = spot2(a, 4, -14.4); a.box(1.6, 6.4, -16.8, -12, -1, 1, WORN, BRICK); tower(m, p, 8, 0, [[1, 1.9, BRICK], [2.2, 1.7, WORN], [2.21, 1.4, BRICK], [3.4, 1.25, WORN], [3.41, 1.05, BRICK], [4.6, 0.85, BRICK], [5, 0.4, WORN], [5.4, 0.5, WORN], [7.9, 0.05, WORN], [7.91, 0.05, WORN]]); }
  for (const [u, v] of [[14.6, 9.6], [14.6, -9.6], [0, 9.6], [-12.8, 9.6], [-12.8, -9.6]]) { const p = spot2(a, u, v); tower(m, p, 4, 0, [[0.1, 1.2, WORN], [0.6, 1, BRICK], [1.1, 0.7, BRICK], [1.11, 0.4, "#7c776f"], [2, 0.28, "#7c776f"], [2.01, 0.28, "#7c776f"]]); }
  m.save("n13703303308", "Wat Pho Prathap Chang", "The hall's outline is from Overture. The height of about 14 m, the walls, doors, the one standing pillar and the colors are estimated from the open photos Wat Pho Prathap Chang 01 to 08.jpg and DSC8536-Edit-2.jpg on Wikimedia Commons. The front faces west, because the evening sun lights it there. The size of the yard, the spot of the small chedi and the rear wall are guesses.", [], { from: [0, 0, -0.3] });
}

// Wat Mahathat in the old city: a brick chedi whose top is broken.
{
  const m = model([16.412316, 100.2949]), p = [0, 0], S = "#96604a", K = "#7d4f3e";
  for (const [h, z0, z1, c] of [[6.4, -2, 0.6, K], [6, 0.6, 1.5, S], [5.2, 1.5, 2.6, K], [4.6, 2.6, 3.4, S]]) tower(m, p, 4, 0, [[z0, sq(h), c], [z1, sq(h - 0.15), c], [z1 + 0.01, sq(h - 0.15), c]]);
  const rings = []; let z = 3.4, r = 4.1; for (let i = 0; i < 7; i++) { rings.push([z, r, S], [z + 0.34, r + 0.12, S], [z + 0.6, r - 0.12, K]); z += 0.72; r -= 0.32; } tower(m, p, 18, 0, [...rings, [z, r + 0.05, S], [z + 1.1, r - 0.05, S], [z + 2.1, r - 0.35, S], [z + 2.8, r - 0.85, K], [z + 3.1, 0.7, K], [z + 3.9, 0.55, K], [z + 3.91, 0.55, K]]);
  m.save("n13688336316", "Wat Mahathat, Old Phichit", "The spot is OpenStreetMap's. The rings, the bell with its broken top and the brick are estimated from the open photo Phichit Banner.jpg on Wikimedia Commons, which shows only the upper part. The height of about 12 m and the square steps below are guesses.");
}

// Phichit Railway Station: the yellow head house with two floors, the ticket hall beside it and the hall on the platform.
{
  const m = model([16.44775, 100.34648]), T = rad(-127.3), a = axis(m, m.spot([16.447755, 100.346425]), T), YELLOW = "#ecd77a", PALE = "#f3e6a4", RED = "#7a2f31", TILE = "#6f3034", WOOD = "#d9bf72", GLASS = "#5c5a4c";
  a.box(-5.2, 5.2, -6.4, 6.4, -1, 1.1, RED); a.box(-5.2, 5.2, -6.4, 6.4, 1.1, 9.6, YELLOW);
  a.prism([[-6.2, 9.4], [6.2, 9.4], [6.2, 9.6], [-6.2, 9.6]], -5.5, 5.5, PALE); { const b = axis(m, spot2(a, 0, 0), T + PI / 2); b.prism([[-5.6, 9.6], [5.6, 9.6], [0, 11.6]], -6.1, 6.1, TILE, YELLOW); for (const s of [1, -1]) { b.prism([[-5.6, 9.6], [5.6, 9.6], [5.6, 10.2], [0.6, 12.1], [-0.6, 12.1], [-5.6, 10.2]], s * 6.3 - 0.25, s * 6.3 + 0.25, YELLOW, YELLOW); for (const v of [-5.3, 5.3]) b.box(s * 6.3 - 0.4, s * 6.3 + 0.4, v - 0.35, v + 0.35, 9.6, 10.7, PALE); } }
  const arch = (v, w, z0, z1, k = 0.45) => [[v - w, z0], [v + w, z0], [v + w, z1], [v + w * 0.6, z1 + k * 0.75], [v, z1 + k], [v - w * 0.6, z1 + k * 0.75], [v - w, z1]];
  for (const d of [1, -1]) {
    a.box(d * 5.2 - 0.18, d * 5.2 + 0.18, -6.4, 6.4, 4.9, 5.25, PALE); for (const v of [-6.1, 0, 6.1]) a.box(d * 5.2 - 0.16, d * 5.2 + 0.16, v - 0.3, v + 0.3, 1.1, 9.4, PALE);
    for (const v of [-3.05, 3.05]) { a.panel(d * 5.26, d, arch(v, 2.55, 5.4, 8.3, 0.7), PALE); a.panel(d * 5.26, d, arch(v, 2.55, 1.1, 3.8, 0.7), PALE); }
    for (const [i, v] of [-4.4, -1.7, 1.7, 4.4].entries()) { a.panel(d * 5.34, d, arch(v, 0.95, 6.1, 7.7), WOOD); a.panel(d * 5.42, d, [[v - 0.8, 6.2], [v + 0.8, 6.2], [v + 0.8, 7.5], [v - 0.8, 7.5]], GLASS); a.panel(d * 5.5, d, [[v - 0.05, 6.2], [v + 0.05, 6.2], [v + 0.05, 7.5], [v - 0.05, 7.5]], PALE); a.panel(d * 5.34, d, [[v - 0.95, 5.45], [v + 0.95, 5.45], [v + 0.95, 5.95], [v - 0.95, 5.95]], "#5d4a37"); a.panel(d * 5.34, d, arch(v, 0.75, i === 2 ? 1.7 : 0.1, 3.4), i === 1 ? DARK : WOOD); }
  }
  a.box(5.3, 5.42, -2.4, -1, 4.2, 4.75, DARK);
  for (const s of [1, -1]) for (const u of [-2.6, 2.6]) { a.window(u, s * 6.44, s, 0.8, 6.1, 8, GLASS); a.window(u, s * 6.44, s, 0.75, 1.6, 3.6, WOOD); }
  // The ticket hall on the left, open toward the street.
  { const b = axis(m, spot2(a, -0.8, -15.4), T + PI / 2); b.box(-9, 9, -4, 4, -1, 0.35, SHADE); b.box(-9, 9, 2.2, 3.4, 0.35, 3.3, YELLOW); b.box(-9, -3.5, -3.4, 3.4, 0.35, 3.3, YELLOW); for (const u of [-9, -4.5, 0, 4.5, 8.8]) for (const v of [-3.6, 3.6]) b.box(u - 0.14, u + 0.14, v - 0.14, v + 0.14, 0.35, 3.4, PALE); b.prism([[-4.9, 3.2], [4.9, 3.2], [0, 5.7]], -9.2, 9, TILE, YELLOW); b.box(0.5, 7, -4, -3.85, 2.5, 3.3, "#d8b93c"); }
  // The hall on the platform, on its own outline.
  { const b = axis(m, m.spot([16.44775, 100.34655]), T + PI / 2); b.box(-6, 6, -4.6, 4.6, -1, 0.5, SHADE); for (const u of [-5.6, 0, 5.6]) for (const v of [-4.2, 4.2]) b.box(u - 0.15, u + 0.15, v - 0.15, v + 0.15, 0.5, 3.9, PALE); b.prism([[-5, 3.8], [5, 3.8], [0, 5.6]], -6.6, 6.6, TILE, WOOD); }
  for (const v of [-7.3, 7.6]) tower(m, spot2(a, 10, v), 8, 0, [[0, 0.4, WHITE], [3, 0.36, WHITE], [3.01, 0.6, WHITE], [3.5, 0.65, WHITE], [3.51, 0.3, WHITE], [4.1, 0.3, WHITE], [4.11, 0.3, WHITE]]);
  m.save("w886692073", "Phichit Railway Station", "The outlines are OpenStreetMap's. The height of about 12 m, the arches, roofs and colors are estimated from the open photos Pichit Station Building.jpg, Phichit Railway Station.jpg and Pichit Railway Station.jpg on Wikimedia Commons. Which of the mapped outlines is the head house is worked out from where the first photo was taken. The hall on the platform is a guess.", ["w819312613", "w819312614", "w819312615"]);
}

// The long pier that leads over the lake to the aquarium.
{
  const AT = [16.42328, 100.34141], m = model(AT), LINE = [[16.42287, 100.34251], AT, [16.4237, 100.34144], [16.42378, 100.34128]].map((p) => m.spot(p)), WOOD = "#b9b0a2", POST = "#8d867b", RAIL = "#f1efe9";
  for (let i = 0; i + 1 < LINE.length; i++) {
    const [p, q] = [LINE[i], LINE[i + 1]], l = Math.hypot(q[0] - p[0], q[1] - p[1]), a = axis(m, p, Math.atan2(q[1] - p[1], q[0] - p[0]));
    a.box(-1.2, l + 1.2, -1.3, 1.3, 1, 1.25, WOOD); for (const s of [1, -1]) { for (const z of [1.7, 2.15]) a.box(i ? 1.3 : 0, l - 1.3, s * 1.22 - 0.05, s * 1.22 + 0.05, z, z + 0.12, RAIL); for (let u = 2; u < l; u += 4) { a.box(u - 0.12, u + 0.12, s * 1.1 - 0.12, s * 1.1 + 0.12, -1.5, 1, POST); a.box(u - 0.07, u + 0.07, s * 1.22 - 0.07, s * 1.22 + 0.07, 1.25, 2.27, RAIL); } }
  }
  m.save("w236162755", "Pier to the aquarium", "The line is OpenStreetMap's. The width, the posts and the white railing are estimated from the walkway in the open photo Marsh of Phichit.JPG on Wikimedia Commons, which shows another part of the lake.");
}

// The map's own trees also stand on the models. Take those away.
if (existsSync(new URL("trees.bin", place))) {
  const { center } = JSON.parse(readFileSync(new URL("place.json", place))), file = new URL("trees.bin", place), raw = readFileSync(file), list = new Int16Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)), KX = KY * cos((center[0] * PI) / 180), kept = [];
  // Each: a spot, a turn in degrees, and how far to clear along and across.
  const CLEAR = [[[16.302826, 100.31576], 180, -17, 34, -21, 18], [[16.412316, 100.2949], 0, -9, 9, -9, 9], [[16.447755, 100.346425], -127.3, -20, 24, -28, 10]];
  for (let i = 0; i < list.length; i += 3) {
    const x = list[i] / 2, y = list[i + 1] / 2;
    if (!CLEAR.some(([[la, lo], deg, u0, u1, v0, v1]) => { const p = x - (lo - center[1]) * KX, q = y - (la - center[0]) * KY, t = rad(deg), u = p * cos(t) + q * sin(t), v = q * cos(t) - p * sin(t); return u > u0 && u < u1 && v > v0 && v < v1; })) kept.push(list[i], list[i + 1], list[i + 2]);
  }
  writeFileSync(file, Buffer.from(Int16Array.from(kept).buffer)); console.log(`Trees: ${(list.length - kept.length) / 3} taken away, ${kept.length / 3} kept`);
}
