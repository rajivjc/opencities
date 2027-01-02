// Draws the landmarks of Uttaradit as light 3D models. Run: node site/scripts/art/uttaradit.mjs <github-username>
// Outlines and places are from OpenStreetMap and Overture. Shapes and colors are estimated from openly licensed photos on Wikimedia Commons, named in each model's notes.
// Modern landmarks, and those without a known date, are plain shapes in plain colors, and modern statues aren't drawn. Keep them so: LESSONS.md in the place's folder says why.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const by = process.argv[2], place = new URL("../../../places/th/uttaradit/", import.meta.url), out = new URL("buildings/", place);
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

const WHITE = "#efede6", SHADE = "#d9d5ca", OLD = "#c9c4b8", DARK = "#33291f";
/** A small bell-shaped chedi on a square foot, from `z` up, `k` high. */
const chedi = (m, p, T, z, k, r, foot, bell) => tower(m, p, 8, T, [[z, r, foot], [z + k * 0.14, r * 0.9, foot], [z + k * 0.28, r * 0.72, foot], [z + k * 0.3, r * 0.66, bell], [z + k * 0.46, r * 0.52, bell], [z + k * 0.52, r * 0.24, bell], [z + k * 0.56, r * 0.32, bell], [z + k * 0.62, r * 0.22, bell], [z + k, 0.03, bell], [z + k + 0.01, 0.03, bell]]);
/** A limb between two spots, thicker at one end. */
const limb = (m, a, [u0, v0, z0], [u1, v1, z1], r0, r1, color) => { const ring = (u, v, r) => Array.from({ length: 6 }, (_, i) => a.at(u + r * cos((i * PI) / 3), v + r * sin((i * PI) / 3)).slice(0, 2)); m.solid(ring(u0, v0, r0), z0, ring(u1, v1, r1), z1, color); };

// The monument of Phraya Phichai Dap Hak: only its paved square and plain steps. The statue is from 1969, so it isn't drawn.
{
  const m = model([17.629656, 100.097419]), T = rad(-3), a = axis(m, [0, 0], T), STONE = "#77797b";
  a.box(-70, 19, -16.5, 16.5, -2, 0.14, "#d8d2c5"); for (const s of [1, -1]) a.box(-66, -12, s * 13.4 - 1.2, s * 13.4 + 1.2, 0.1, 0.8, "#6f9a4a", "#7aa553");
  tower(m, [0, 0], 8, T, [[0.14, 5.5, STONE], [0.5, 5.5, STONE], [0.501, 3.8, STONE], [1.15, 3.8, STONE], [1.151, 2.7, STONE], [1.6, 2.7, STONE]]);
  m.save("n8500444881", "Phraya Phichai Dap Hak Monument", "The spot is OpenStreetMap's. The steps, about 1.6 m high, the paved square, the hedges and the colors are estimated from the open photos PHRAYA PICHAI DAP HAK MONUMENT - panoramio.jpg, (1), (2) and FRONT VIEW on Wikimedia Commons. The statue on the steps is a modern work, so it is left out.", [], { from: [0, 0, -0.5] });
}

// The long white hall behind the monument, as plain wings with red roofs.
{
  const m = model([17.629695, 100.09627]), T = rad(-3), a = axis(m, [0, 0], T), TILE = "#a35a48";
  /** A wing from `u0` to `u1` along its own axis, two floors high. */
  const wing = (b, u0, u1, w, eave, ridge) => { b.box(u0, u1, -w, w, -2, eave + 0.4, WHITE); b.prism([[-w - 1.6, eave], [w + 1.6, eave], [0, ridge]], u0 - 0.8, u1 + 0.8, TILE, WHITE); };
  wing(axis(m, spot2(a, 36, 0), T + PI / 2), -37.5, 37.5, 8.5, 7.8, 13.4); for (const s of [1, -1]) wing(axis(m, spot2(a, 0, s * 29.5), T), -46, 35, 7, 7.8, 12.4); wing(axis(m, spot2(a, -39, 0), T + PI / 2), -29, 29, 7, 7.8, 12.4);
  a.box(44, 52, -5.4, 5.4, -2, 7.4, WHITE); a.prism([[-6.6, 7.4], [6.6, 7.4], [0, 13.3]], 36, 52.4, TILE, WHITE);
  m.save("w1254653557", "Hall behind the monument", "The outline is OpenStreetMap's. The long front with its red roof, the height of about 14 m and the colors are estimated from the open photos PHRAYA PICHAI DAP HAK MONUMENT - panoramio.jpg and FRONT VIEW on Wikimedia Commons. The wings and the yard behind the front are a guess. No page was found that says how old it is, so it counts as modern and is only a plain shape.");
}

// Wat Phra Borommathat Thung Yang: the old chedi with its golden bell on three square terraces, the great hall, the ordination hall and the bell tower.
{
  const AT = [17.60004, 100.05532], m = model(AT), T = rad(11.8), S = sides(m, [0, 0], T), a = S[0], STONE = "#cfc9bd", WORN = "#a9a398", BRICK = "#b4674c";
  a.box(-17, 17, -17, 17, -2, 0.12, BRICK);
  const step = (h, z0, z1, color, top) => a.box(-h, h, -h, h, z0, z1, color, top ?? color);
  step(11, -2, 0.5, WORN); step(10.7, 0.5, 0.8, STONE); step(10.4, 0.8, 2.8, WORN); step(10.6, 2.8, 3.05, STONE, WORN);
  step(8, 3.05, 3.5, WORN); step(7.7, 3.5, 3.9, STONE); step(7.4, 3.9, 4.8, WORN); step(7.7, 4.8, 5.3, STONE, WORN);
  step(5.5, 5.3, 5.9, WORN); step(5.2, 5.9, 6.5, STONE); step(4.9, 6.5, 8.2, WORN); step(5.2, 8.2, 8.6, STONE); step(5, 8.6, 9, WORN);
  for (const [i, f] of S.entries()) {
    f.box(4.9, 5.7, -1, 1, 5.9, 8.4, STONE); f.prism([[-1.2, 8.4], [1.2, 8.4], [0, 9.7]], 4.7, 5.75, STONE); f.panel(5.73, 1, [[-0.6, 6.2], [0.6, 6.2], [0.6, 7.7], [0, 8.4], [-0.6, 7.7]], BRIGHT);
    const c = axis(m, [0, 0], T + PI / 4 + (i * PI) / 2), p = spot2(c, 9.1 * Math.SQRT2, 0); tower(m, p, 4, T, [[3.05, 1.9, WORN], [3.6, 1.9, STONE], [3.61, 1.6, WORN], [4.3, 1.5, STONE], [4.31, 1.5, STONE]]); chedi(m, p, T, 4.3, 3.9, 1.05, BRIGHT, GOLD); chedi(m, spot2(c, 4.4 * Math.SQRT2, 0), T, 9, 1.9, 0.5, BRIGHT, GOLD);
  }
  tower(m, [0, 0], 20, T, [[9, 3.1, WORN], [9.4, 3.1, STONE], [9.41, 2.9, DEEP], [9.8, 3, BRIGHT], [10.3, 2.75, DEEP], [10.4, 2.75, BRIGHT], [11.4, 2.6, BRIGHT], [12.6, 2.3, BRIGHT], [13.5, 1.8, BRIGHT], [13.8, 1.3, BRIGHT], [13.81, 1.3, BRIGHT]]);
  tower(m, [0, 0], 4, T, [[13.8, sq(1.35), DEEP], [14.2, sq(1.35), GOLD], [14.6, sq(1.6), GOLD], [14.8, sq(1.6), GOLD], [14.81, sq(0.9), GOLD]]);
  { const rings = []; for (let i = 0; i < 9; i++) { const z = 14.8 + i * 0.42, r = 1.15 * (1 - i / 9.6); rings.push([z, r, BRIGHT], [z + 0.26, r * 0.98, DEEP]); } tower(m, [0, 0], 14, 0, [...rings, [18.6, 0.1, GOLD], [19.1, 0.03, GOLD], [19.11, 0.03, GOLD]]); }
  // The great hall, whose old roofs come down low on both sides.
  {
    const b = axis(m, m.spot([17.600135, 100.05568]), T + rad(4)), TILE = "#94483a", BLUE = "#3a5fb5";
    b.box(-16, 16, -8, 8, -2, 0.7, OLD); b.box(-15, 12.6, -6.6, 6.6, 0.7, 3.9, WHITE); b.box(-15, 12.6, -4, 4, 3.9, 6.2, WHITE);
    b.roof({ u0: -15.8, u1: 15.8, w: 8.3, ridge: 11.6, eave: 3, tile: TILE, trim: BLUE, horn: GOLD }); b.roof({ u0: -11, u1: 11, w: 7.2, ridge: 12.8, eave: 4.6, tile: TILE, trim: "#7d3b2f", horn: GOLD });
    for (const [u, d] of [[12.7, 1], [-15.1, -1]]) b.gable(u, d, 8, 11.6, 3, "#3b3a4c"); b.panel(12.76, 1, [[-1.3, 0.8], [1.3, 0.8], [1.3, 4.3], [-1.3, 4.3]], "#5a2f26"); b.panel(12.8, 1, [[-0.7, 0.8], [0.7, 0.8], [0.7, 3.8], [-0.7, 3.8]], DARK);
    for (const z of [5.6, 7, 8.3]) for (const v of z > 8 ? [0] : z > 6 ? [-1.1, 1.1] : [-2.2, 0, 2.2]) b.panel(12.78, 1, [[v - 0.75, z], [v + 0.75, z], [v + 0.75, z + 0.9], [v - 0.75, z + 0.9]], DEEP); for (const s of [1, -1]) { b.box(14.6, 15.4, s * 2.9 - 0.4, s * 2.9 + 0.4, 0.7, 5.8, WHITE); b.panel(12.78, 1, [[s * 4.9 - 1.3, 1], [s * 4.9 + 1.3, 1], [s * 4.9 + 1.3, 3.4], [s * 4.9 - 1.3, 3.4]], DEEP); for (let u = -12; u < 11; u += 4.4) b.window(u, s * 6.64, s, 0.5, 1.6, 3.2, "#4a3a30"); }
    for (let i = 0; i < 3; i++) b.box(16 + i * 0.5, 16.5 + i * 0.5, -1.8, 1.8, -2, 0.55 - i * 0.2, BRICK); b.box(17.5, 30, -1.6, 1.6, -2, 0.12, BRICK);
  }
  // The ordination hall.
  {
    const b = axis(m, m.spot([17.6003, 100.05555]), rad(19)), TILE = "#a04a33", GREEN = "#5f7a56";
    b.box(-7.4, 8.2, -4.2, 4.2, -2, 0.8, OLD); b.box(-6.6, 3.4, -3, 3, 0.8, 5.4, WHITE);
    b.roof({ u0: -7.2, u1: 4, w: 4.3, ridge: 10.4, eave: 4.6, tile: TILE, trim: GREEN, horn: GOLD }); b.roof({ u0: 1.5, u1: 7.6, w: 4, ridge: 8.6, eave: 3.6, tile: TILE, trim: GREEN, horn: GOLD, out: [0, 1] });
    b.gable(3.5, 1, 4.2, 10.4, 4.6, DEEP); b.gable(-6.7, -1, 4.2, 10.4, 4.6, DEEP); b.gable(7, 1, 3.9, 8.6, 3.6, DEEP); b.panel(3.46, 1, [[-0.7, 0.8], [0.7, 0.8], [0.7, 3.4], [-0.7, 3.4]], "#6a3a28");
    for (const s of [1, -1]) { for (const u of [5, 7]) tower(m, spot2(b, u, s * 2.5), 6, 0, [[0.8, 0.28, WHITE], [3.7, 0.28, GOLD], [4.1, 0.34, GOLD], [4.11, 0.34, GOLD]]); for (const u of [-4.8, -1.8, 1.2]) b.window(u, s * 3.04, s, 0.4, 1.9, 3.7, "#4a3a30"); }
  }
  // The meeting hall, on its outline from OpenStreetMap, with a wide red roof.
  {
    const b = axis(m, m.spot([17.59983, 100.05634]), rad(-75.5)), TILE = "#a8433f";
    b.box(-12.8, 12.8, -10.8, 10.8, -2, 0.7, SHADE); b.box(-12, 12, -9.6, 9.6, 0.7, 5.4, WHITE); b.prism([[-11.6, 4.9], [11.6, 4.9], [6.4, 7.6], [-6.4, 7.6]], -13.2, 13.2, TILE, WHITE); b.prism([[-7.2, 7.5], [7.2, 7.5], [0, 12]], -13, 13, TILE, "#e7d9b8");
    for (const s of [1, -1]) { b.box(-13.3, 13.3, s * 11.6 - 0.2, s * 11.6 + 0.2, 4.7, 5.1, WHITE); for (let u = -10; u < 11; u += 4) b.window(u, s * 9.64, s, 1.1, 1.8, 3.9, "#5f6b72"); for (const v of [-6, 0, 6]) b.panel(s * 12.04, s, [[v - 1.2, 0.8], [v + 1.2, 0.8], [v + 1.2, 3.8], [v - 1.2, 3.8]], "#5a4336"); }
  }
  // The bell tower.
  {
    const b = axis(m, m.spot([17.600302, 100.055958]), rad(12)), p = spot2(b, 0, 0);
    b.box(-2.3, 2.3, -2.3, 2.3, -2, 0.5, WORN); b.box(-2, 2, -2, 2, 0.5, 3, STONE); b.box(-2.3, 2.3, -2.3, 2.3, 3, 3.3, WHITE); for (const s of [1, -1]) { for (const t of [1, -1]) b.box(s * 1.75 - 0.22, s * 1.75 + 0.22, t * 1.75 - 0.22, t * 1.75 + 0.22, 3.3, 6.2, WHITE); b.box(s * 1.8 - 0.08, s * 1.8 + 0.08, -1.7, 1.7, 3.3, 4.1, WHITE); b.box(-1.7, 1.7, s * 1.8 - 0.08, s * 1.8 + 0.08, 3.3, 4.1, WHITE); }
    tower(m, p, 4, rad(12), [[6.1, sq(2.9), "#7d6a5c"], [6.9, sq(1.9), "#7d6a5c"], [6.91, sq(1.7), WHITE], [7.3, sq(1.7), WHITE], [7.31, sq(2.3), "#7c8a62"], [8.1, sq(1.5), "#7c8a62"], [8.7, sq(1.1), "#7c8a62"], [9.2, sq(0.4), OLD], [9.5, sq(0.3), OLD], [11.6, 0.03, OLD], [11.61, 0.03, OLD]]);
    for (let i = 0; i < 8; i++) b.box(-2.3 - (i + 1) * 0.45, -2.3 - i * 0.45, -0.8, 0.8, -2, 3 - i * 0.36, OLD);
  }
  m.save("w1521912982", "Wat Phra Borommathat Thung Yang", "The spots and sizes are OpenStreetMap's. The heights, about 19 m for the chedi and 13 m for the great hall, the terraces, roofs and colors are estimated from the open photos Laplae - Wat Phra Borommathat Thung Yang (2026), numbers 03, 08, 13, 44, 47 and 49, on Wikimedia Commons. That the ordination hall faces east is a guess.", ["w1259607113", "w780537364", "w1521912981", "w1259607112"], { from: [0, 0, -0.5] });
}

// Wat Phra Thaen Sila At: the hall over the stone seat, behind three white doorways with stepped spires.
{
  const m = model([17.598205, 100.043448]), T = rad(-1), a = axis(m, [0, 0], T), TILE = "#8f3a30", GREY = "#8b8d8c";
  a.box(-16, 20.5, -8.4, 8.4, -2, 1.2, WHITE, SHADE); a.box(-15, 14.5, -6.6, 6.6, 1.2, 6, WHITE);
  a.roof({ u0: -15.8, u1: 15.2, w: 8.4, ridge: 13.4, eave: 5, tile: TILE, trim: GOLD }); a.roof({ u0: -11, u1: 11, w: 7, ridge: 14.8, eave: 7.6, tile: TILE, trim: GOLD }); a.gable(14.6, 1, 8, 13.4, 5, DEEP); a.gable(-15.1, -1, 8, 13.4, 5, DEEP);
  for (const s of [1, -1]) for (let u = -12; u < 13; u += 4.8) { a.box(u - 0.8, u + 0.8, s * 6.6 - 0.08, s * 6.6 + 0.08, 2.1, 5, GOLD); a.window(u, s * 6.7, s, 0.55, 2.4, 4.6, "#5a2f26"); }
  a.box(17.6, 18.2, -9.8, 9.8, -1, 3.4, WHITE, OLD);
  /** A doorway with a round golden field and a spire of white steps: `w` its half width, `k` how high it all is. */
  const door = (v, w, k) => {
    const c = spot2(a, 18.2, v), z = 1.2 + k * 0.4; for (const s of [1, -1]) a.box(16.6, 19.6, Math.min(v + s * w, v + s * (w - 0.6)), Math.max(v + s * w, v + s * (w - 0.6)), 1.2, z, WHITE); a.box(16.6, 19.4, v - w, v + w, z - 0.9, z, WHITE); a.panel(17.3, 1, [[v - w + 0.6, 1.2], [v + w - 0.6, 1.2], [v + w - 0.6, z - 0.9], [v - w + 0.6, z - 0.9]], DARK);
    const arc = Array.from({ length: 9 }, (_, i) => [v + (w + 0.1) * cos((i * PI) / 8), z - 0.1 + w * 0.8 * sin((i * PI) / 8)]); a.prism(arc, 19.2, 19.8, WHITE, DEEP); a.prism(arc.map(([p, q]) => [v + (p - v) * 0.72, z - 0.1 + (q - z + 0.1) * 0.74]), 19.8, 19.86, BRIGHT);
    let q = z; for (const [f, h] of [[1, 0.085], [0.82, 0.075], [0.64, 0.07], [0.46, 0.06]]) { tower(m, c, 4, T, [[q, sq(w * f + 0.2), WHITE], [q + 0.18, sq(w * f + 0.2), SHADE], [q + 0.181, sq(w * f - 0.05), WHITE], [q + k * h, sq(w * f - 0.18), WHITE], [q + k * h + 0.001, sq(w * f - 0.18), WHITE]]); q += k * h; }
    tower(m, c, 8, 0, [[q, w * 0.42, WHITE], [q + k * 0.05, w * 0.34, WHITE], [q + k * 0.08, w * 0.15, WHITE], [1.2 + k, 0.03, GOLD], [1.21 + k, 0.03, GOLD]]);
  };
  door(0, 2, 8.9); door(4.3, 1.55, 7.7); door(-4.3, 1.55, 7.7);
  for (let i = 0; i < 4; i++) a.box(20.5 + i * 0.45, 20.95 + i * 0.45, -7, 7, -2, 0.95 - i * 0.24, "#4f5254", GREY); a.box(20.4, 22.5, -1.1, 1.1, -2, 1.05, "#5f8a4a"); a.box(22.3, 33, -11, 11, -2, 0.16, "#b9b5ad");
  for (const s of [1, -1]) {
    const p = spot2(a, 28.5, s * 9); a.box(26.3, 30.7, s * 9 - 2.2, s * 9 + 2.2, -2, 1.3, WHITE); tower(m, p, 8, T, [[1.3, 1.9, WHITE], [1.7, 1.75, SHADE], [1.71, 1.45, WHITE], [2.6, 1.35, SHADE], [2.8, 1.65, WHITE], [3, 1.3, WHITE], [3.4, 1.1, WHITE], [4.2, 0.85, WHITE], [4.6, 0.4, WHITE], [4.8, 0.45, WHITE], [5.2, 0.22, WHITE], [7, 0.03, WHITE], [7.01, 0.03, WHITE]]);
    for (const [u, v] of [[20.1, s * 2.1]]) { const g = spot2(a, u, v); tower(m, g, 6, 0, [[1.2, 0.3, BRIGHT], [1.9, 0.3, s > 0 ? "#3d5f8f" : "#a33b32"], [2.6, 0.24, BRIGHT], [3.1, 0.3, BRIGHT], [3.3, 0.15, BRIGHT], [3.7, 0.03, GOLD], [3.71, 0.03, GOLD]]); }
  }
  // The tall shrine with a golden spire, in front of the hall. Its spot is a guess, on an outline from Overture.
  {
    const c = m.spot([17.598258, 100.043861]), b = axis(m, c, rad(-3)), p = spot2(b, -1.6, 0), CREAM = "#e8d8a8";
    b.box(-5.2, 5.6, -3.6, 3.6, -2, 0.5, "#a5543f"); b.box(-4.6, 1.4, -3, 3, 0.5, 2.6, WHITE, SHADE); for (let i = 0; i < 6; i++) b.box(1.4 + i * 0.55, 1.95 + i * 0.55, -1.3, 1.3, 0, 2.4 - i * 0.36, SHADE); b.box(-4, -3.6, -1.9, 1.9, 2.6, 9.2, CREAM);
    for (const s of [1, -1]) for (const t of [1, -1]) { b.box(-1.6 + s * 2 - 0.42, -1.6 + s * 2 + 0.42, t * 2 - 0.42, t * 2 + 0.42, 2.6, 9.2, CREAM, GOLD); b.box(-1.6 + s * 2 - 0.55, -1.6 + s * 2 + 0.55, t * 2 - 0.55, t * 2 + 0.55, 8.2, 9.2, GOLD); }
    round(m, axis(m, p, 0), [[2.6, 0, 0, 1.1, 1.1], [3.4, 0, 0, 0.95, 0.95], [3.41, 0, 0, 1, 1.1], [3.9, 0, 0, 0.6, 0.7], [5, 0, 0, 0.5, 0.65], [5.2, 0, 0, 0.28, 0.28], [5.8, 0, 0, 0.3, 0.3], [6.2, 0, 0, 0.05, 0.05]], BRIGHT, 10);
    tower(m, p, 4, rad(-3), [[9.2, sq(3), GOLD], [9.7, sq(3.2), DEEP], [10.6, sq(2.5), DEEP], [10.61, sq(2.6), GOLD], [11.5, sq(2), DEEP], [11.51, sq(2.1), GOLD], [12.4, sq(1.5), DEEP], [12.41, sq(1.6), GOLD], [13.3, sq(1.05), DEEP], [13.31, sq(1.1), GOLD], [14.6, sq(0.6), GOLD], [15.2, sq(0.4), BRIGHT], [16.6, sq(0.2), GOLD], [20.5, 0.03, GOLD], [20.51, 0.03, GOLD]]);
  }
  m.save("w1521913010", "Wat Phra Thaen Sila At", "The hall's outline is OpenStreetMap's. The height of about 15 m, the roofs, the three doorways, the two chedis, the shrine and the colors are estimated from the open photos Laplae - Wat Phra Thaen Si La At (2026), numbers 01, 02, 04 and 34, and วัดพระแท่น 01.jpg on Wikimedia Commons. In 2026 the roof was under repair, so its tiles follow the older photo. The shrine's spot is a guess.", ["w1539035934"], { from: [0, 0, -0.5] });
}

// Wat Tha Thanon: the plain shape of the tall white ordination hall, and the hall of the Buddha Luang Pho Phet with its round pink roof.
{
  const m = model([17.61948, 100.09862]), T = rad(-11.4), a = axis(m, [0, 0], T), TILE = "#8d4a35", CREAM = "#efe6cf", PINK = "#c4596a";
  a.box(-19, 26, -11.5, 11.5, -2, 0.12, "#b9836b"); a.box(-15, 15, -7.4, 7.4, -2, 1.6, WHITE, SHADE); a.box(-12.6, 12.6, -4.9, 4.9, 1.6, 9.6, WHITE); a.prism([[-6.9, 7.3], [6.9, 7.3], [0, 16.5]], -14, 14, TILE, WHITE);
  // The hall of Luang Pho Phet looks toward the square on its south side.
  {
    const c = m.spot([17.619792, 100.098813]), b = axis(m, c, rad(-5.8)), f = axis(m, c, rad(-95.8));
    b.box(-8.2, 8.2, -6.4, 6.4, -2, 0.5, "#6d3f34", SHADE); b.box(-7.6, 7.6, -5.6, 5.6, 0.5, 5.2, CREAM);
    const arc = Array.from({ length: 11 }, (_, i) => [6.9 * cos((i * PI) / 10), 5.1 + 3.1 * sin((i * PI) / 10) ** 0.8]); b.prism(arc, -8.2, 8.2, PINK, CREAM); for (let u = -7.8; u <= 7.9; u += 0.78) tower(m, spot2(b, u, 0), 4, 0, [[8.1, 0.34, BRIGHT], [8.5, 0.34, GOLD], [8.95, 0.04, GOLD], [8.96, 0.04, GOLD]]); for (const s of [1, -1]) b.box(-8.3, 8.3, s * 6.9 - 0.2, s * 6.9 + 0.2, 4.9, 5.25, BRIGHT);
    for (const v of [-5, 0, 5]) { const half = Array.from({ length: 9 }, (_, i) => [v + 1.55 * cos((i * PI) / 8), 3.4 + 1.2 * sin((i * PI) / 8)]); f.box(5.6, 5.75, v - 1.7, v + 1.7, 0.9, 3.4, BRIGHT); f.prism(half, 5.6, 5.8, BRIGHT, "#b8472f"); f.panel(5.8, 1, [[v - 1.35, v ? 1.3 : 0.5], [v + 1.35, v ? 1.3 : 0.5], [v + 1.35, 3.3], [v - 1.35, 3.3]], v ? "#8fa39c" : DARK); }
  }
  m.save("w532181974", "Wat Tha Thanon", "The ordination hall's outline is OpenStreetMap's, and the hall of Luang Pho Phet has one from Overture. The heights, about 16 m and 9 m, the roofs and the colors are estimated from the open photos Temple Wat Tha Thanon.jpg, Wat Tha Thanon.jpg and THA THANON TEMPLE - UTTARADIT - panoramio, numbers 7, 9 and 11, on Wikimedia Commons. Which way the halls face comes from those photos. They show that the square in front, a building on OpenStreetMap, is open. The hall of Luang Pho Phet is from 1930. No page found says how old the ordination hall is, so it counts as modern and is a plain shape.", ["w1022766903"], { from: [0, 0, -0.5] });
}

// The city gate of Laplae, as a plain shape: a beam over the road, with a round crest and two small towers.
{
  const m = model([17.651415, 100.04443]), T = rad(-15), a = axis(m, [0, 0], T), SAND = "#d3b874";
  a.box(-1.4, 1.4, -8, 8, 5.7, 7.7, SAND); a.box(-0.9, 0.9, -4.6, 4.6, 7.7, 10.4, SAND); a.prism([[-2.5, 10.4], [2.5, 10.4], [2.4, 11.9], [1.1, 13.5], [0, 14], [-1.1, 13.5], [-2.4, 11.9]], -0.6, 0.6, SAND);
  for (const s of [1, -1]) { a.box(-2, 2, Math.min(s * 7.75, s * 12.05), Math.max(s * 7.75, s * 12.05), -2, 7.7, SAND); tower(m, spot2(a, 0, s * 9.9), 4, T, [[7.7, sq(1.4), SAND], [11, sq(1.4), SAND], [11.01, sq(1.6), "#a34a3c"], [14, 0.03, "#a34a3c"], [14.01, 0.03, "#a34a3c"]]); }
  m.save("n9450495778", "Laplae City Gate", "The spot is OpenStreetMap's, moved a few meters onto the middle of the road. The width of about 24 m, the height of about 14 m and the colors are estimated from the open photos Laplae city gate another side.jpg, เมืองลับแล.JPG, ประตูเมืองลับแล.jpg and Laplae 01.JPG on Wikimedia Commons. No page was found that says how old it is, so it counts as modern and is only a plain shape.");
}

// The map's own trees also stand on the paved squares and in the temple yards. Take those away.
if (existsSync(new URL("trees.bin", place))) {
  const { center } = JSON.parse(readFileSync(new URL("place.json", place))), file = new URL("trees.bin", place), raw = readFileSync(file), list = new Int16Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)), KX = KY * cos((center[0] * PI) / 180), kept = [];
  // Each: a spot, a turn in degrees, and how far to clear along and across.
  const CLEAR = [[[17.629656, 100.097419], -3, -72, 26, -18, 18], [[17.60004, 100.05532], 11.8, -19, 72, -19, 24], [[17.598205, 100.043448], -1, -18, 45, -14, 14], [[17.61948, 100.09862], -11.4, -21, 40, -16, 40], [[17.651415, 100.04443], -15, -20, 45, -15, 15]];
  for (let i = 0; i < list.length; i += 3) {
    const x = list[i] / 2, y = list[i + 1] / 2;
    if (!CLEAR.some(([[la, lo], deg, u0, u1, v0, v1]) => { const p = x - (lo - center[1]) * KX, q = y - (la - center[0]) * KY, t = rad(deg), u = p * cos(t) + q * sin(t), v = q * cos(t) - p * sin(t); return u > u0 && u < u1 && v > v0 && v < v1; })) kept.push(list[i], list[i + 1], list[i + 2]);
  }
  writeFileSync(file, Buffer.from(Int16Array.from(kept).buffer)); console.log(`Trees: ${(list.length - kept.length) / 3} taken away, ${kept.length / 3} kept`);
}
