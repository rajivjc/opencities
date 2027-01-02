// Temples of Mae Hong Son as light 3D models, detailed for the old ones and simple for the modern or undated ones: the two chedis of Wat Phra That Doi Kong Mu, the lakeside twins Wat Chong Klang and Wat Chong Kham, Wat Hua Wiang and Wat Kam Ko.
// Spots and outlines are from OpenStreetMap. Two heights are published, and the rest is estimated from openly licensed photos on Wikimedia Commons, named in each file.
// Run after "npm run new", then run "npm run new" again: node site/scripts/art/mae-hong-son.mjs GITHUB_USERNAME
import { mkdirSync, writeFileSync } from "node:fs";

const by = process.argv[2], models = new URL("../../../places/th/mae-hong-son/models/", import.meta.url);
if (!by) throw new Error("Give your GitHub username.");
mkdirSync(models, { recursive: true });
const { cos, sin, PI, SQRT2: Q } = Math, KY = 111320, deg = (d) => (d * PI) / 180;
const WHITE = "#eceae4", SHADE = "#d3d0c8", GOLD = "#cf9f2e", BRIGHT = "#e3ba48", DEEP = "#a97f22", TEAL = "#4f9a86", SEA = "#3f8272", SILVER = "#b9bdbd", WOOD = "#6e3329", DARK = "#4a2a24", RED = "#94402f", ORANGE = "#d98324";

/** A light model: corners in decimeters east, up and north of a spot, and faces by color. */
function model([lat, lon]) {
  const corners = [], faces = new Map(), of = (color) => faces.get(color) ?? faces.set(color, []).get(color), put = ([e, n], up) => corners.push([e, up, n].map((v) => Math.round(v * 10))) - 1;
  return {
    /** Corners as [east, north, up], counterclockwise as seen from outside. */
    face(points, color) { const p = points.map(([e, n, up]) => put([e, n], up)), f = of(color); for (let i = 1; i + 1 < p.length; i++) f.push(p[0], p[i], p[i + 1]); },
    /** A solid between two rings, counterclockwise from above, with a flat top. */
    solid(low, a, high, b, color, top = color) { const f = of(color), p = low.map((q) => put(q, a)), t = high.map((q) => put(q, b)), n = p.length; for (let i = 0; i < n; i++) { const j = (i + 1) % n; f.push(p[i], p[j], t[j], p[i], t[j], t[i]); } const g = of(top); for (let i = 1; i + 1 < n; i++) g.push(t[0], t[i], t[i + 1]); },
    save(id, name, notes, replaces = []) {
      writeFileSync(new URL(`${id}.json`, models), JSON.stringify({ id, name, building: id, by, at: [lat, lon], corners: corners.flatMap((c, i) => c.map((n, k) => n - (corners[i - 1]?.[k] ?? 0))), faces: [...faces].map(([color, list]) => [color, "plain", ...list]), source: "https://www.openstreetmap.org/copyright", license: "ODbL-1.0", near: false, replaces, notes: `Drawn in code by site/scripts/art/mae-hong-son.mjs. ${notes}` }) + "\n");
      console.log(name, corners.length, "corners", Math.max(...corners.map((c) => c[1])) / 10, "m");
    },
  };
}
const ringOf = ([x, y], r, n, turn) => Array.from({ length: n }, (_, i) => { const a = turn + ((i + 0.5) * 2 * PI) / n; return [x + r * cos(a), y + r * sin(a)]; });
/** A tower with equal sides, from [height, radius, color] rings. Each color runs up to the next ring. */
const tower = (m, c, n, turn, rings) => { for (let i = 0; i + 1 < rings.length; i++) if (rings[i + 1][0] > rings[i][0]) m.solid(ringOf(c, rings[i][1], n, turn), rings[i][0], ringOf(c, rings[i + 1][1], n, turn), rings[i + 1][0], rings[i][2]); };

/** Things drawn along an axis: `u` runs along it, `v` to its left. */
function axis(m, c, turn) {
  const x = cos(turn), y = sin(turn), at = (u, v, z) => [c[0] + x * u - y * v, c[1] + y * u + x * v, z], flat = (u, v) => at(u, v).slice(0, 2);
  const rect = (u0, u1, v0, v1) => [flat(u0, v0), flat(u1, v0), flat(u1, v1), flat(u0, v1)];
  const a = {
    at, flat, turn, m,
    box: (u0, u1, v0, v1, low, high, color, top = color) => m.solid(rect(u0, u1, v0, v1), low, rect(u0, u1, v0, v1), high, color, top),
    /** A sloped skirt of roof with four sides, and a trimmed edge. `s` is how far it draws in. */
    skirt(u0, u1, v0, v1, low, high, s, tile, trim) { a.box(u0 - 0.12, u1 + 0.12, v0 - 0.12, v1 + 0.12, low - 0.4, low, trim); m.solid(rect(u0, u1, v0, v1), low, rect(u0 + s, u1 - s, v0 + s, v1 - s), high, tile); },
    /** A plain sloped roof with four sides. `s` is how far it draws in. */
    roof: (u0, u1, v0, v1, low, high, s, color) => m.solid(rect(u0, u1, v0, v1), low, rect(u0 + s, u1 - s, v0 + s, v1 - s), high, color),
    /** A shape seen from the end, as [v, up] corners counterclockwise, pulled along the axis. */
    prism(shape, u0, u1, color, end = color) { const n = shape.length; for (let i = 0; i < n; i++) { const p = shape[i], q = shape[(i + 1) % n]; m.face([at(u1, ...p), at(u0, ...p), at(u0, ...q), at(u1, ...q)], color); } m.face(shape.map((p) => at(u1, ...p)), end); m.face(shape.map((p) => at(u0, ...p)).reverse(), end); },
    /** A gabled roof along the axis with bright boards and small spikes at both ends. */
    gable(u0, u1, v, w, eave, ridge, tile, trim, wall) {
      a.prism([[v - w, eave], [v + w, eave], [v, ridge]], u0, u1, tile, wall);
      for (const u of [u0, u1]) { const e = 0.16, t = 0.42; a.prism([[v - w - 0.2, eave - 0.1], [v - w + 0.35, eave - 0.1], [v, ridge - 0.2], [v, ridge + t]], u - e, u + e, trim); a.prism([[v + w + 0.2, eave - 0.1], [v, ridge + t], [v, ridge - 0.2], [v + w - 0.35, eave - 0.1]], u - e, u + e, trim); for (const [d, z] of [[0, ridge + 0.3], [w, eave], [-w, eave]]) spike(m, flat(u, v + d), z, 1.1, trim); }
    },
    /** A raised part of a roof: a short wall with a gable on top. `cross` turns the ridge. */
    block(u, v, du, dv, base, eave, ridge, tile, trim, wall, cross = false) {
      a.box(u - du * 0.82, u + du * 0.82, v - dv * 0.82, v + dv * 0.82, base, eave + 0.05, wall);
      if (cross) { const b = axis(m, flat(u, v), turn + PI / 2); b.gable(-dv, dv, 0, du, eave, ridge, tile, trim, wall); } else a.gable(u - du, u + du, v, dv, eave, ridge, tile, trim, wall);
    },
  };
  return a;
}
const spike = (m, c, z, h, color) => tower(m, c, 4, 0, [[z - 0.2, 0.14, color], [z + h, 0.02, color]]);
/** A metal umbrella on top of a chedi, with its mast. */
const umbrella = (m, c, z, r, h, color = GOLD) => { for (let i = 0; i < 4; i++) tower(m, c, 10, 0, [[z + (i * h) / 6, r * (1 - i * 0.22), i % 2 ? DEEP : color], [z + ((i + 1) * h) / 6, r * (0.78 - i * 0.2), color]]); tower(m, c, 6, 0, [[z + h * 0.62, r * 0.16, color], [z + h * 0.92, 0.05, color]]); tower(m, c, 6, 0, [[z + h * 0.9, 0.12, BRIGHT], [z + h, 0.02, BRIGHT]]); };
/** A bell with rings, a lotus and a shaft on it, from its foot up to its umbrella. */
function bell(m, c, z, r, h, { body = WHITE, rings = body, band, trim = SHADE }) {
  const p = (t) => z + h * t;
  tower(m, c, 24, 0, [[z, r * 1.2, trim], [p(0.04), r * 1.2, body], [p(0.05), r * 1.06, body], [p(0.1), r, body], [p(0.17), r * 0.95, body], [p(0.18), r * 0.98, band ?? trim], [p(0.23), r * 0.92, body], [p(0.32), r * 0.76, body], [p(0.38), r * 0.6, body]]);
  for (let i = 0; i < 8; i++) { const k = 0.6 - i * 0.045, t = 0.38 + i * 0.033; tower(m, c, 20, 0, [[p(t), r * k, i % 2 && rings === body ? trim : rings], [p(t + 0.028), r * (k - 0.02), rings], [p(t + 0.033), r * (k - 0.05), rings]]); }
  tower(m, c, 16, 0, [[p(0.64), r * 0.24, trim === SHADE ? SHADE : DEEP], [p(0.67), r * 0.31, rings], [p(0.69), r * 0.22, rings], [p(0.72), r * 0.29, rings], [p(0.75), r * 0.2, rings], [p(0.84), r * 0.23, rings], [p(0.93), r * 0.13, rings], [p(1), r * 0.1, rings]]);
}
/** A niche with a pointed front, facing `turn`. */
function niche(m, c, turn, z, w, h, { wall = WHITE, trim = SHADE, spire = 0 } = {}) {
  const a = axis(m, c, turn), e = h * 0.66; a.box(-w * 0.9, w * 0.5, -w / 2, w / 2, z, z + e, wall); a.prism([[-w * 0.6, z + e], [w * 0.6, z + e], [0, z + h]], -w * 0.9, w * 0.56, trim);
  const u = w * 0.52, d = w * 0.3; m.face([a.at(u, -d, z + 0.1), a.at(u, d, z + 0.1), a.at(u, d, z + e * 0.7), a.at(u, 0, z + e * 0.96), a.at(u, -d, z + e * 0.7)], "#5a3b32");
  if (spire) { const s = a.flat(-w * 0.25, 0); tower(m, s, 8, turn, [[z + h * 0.8, w * 0.42, wall], [z + h, w * 0.34, trim], [z + h * 1.15, w * 0.26, wall], [z + h * 1.35, w * 0.16, GOLD], [z + h + spire * 0.7, 0.07, GOLD], [z + h + spire, 0.02, GOLD]]); }
}
/** Roofs stacked like a crown, each smaller than the one below, with a needle on top. */
function crown(m, c, turn, z, half, tiers, step, top, tile, trim, wall, needle = GOLD) {
  const a = axis(m, c, turn); let h = half;
  for (let i = 0; i < tiers; i++) {
    const y = z + i * step, n = h * 0.78; a.box(-n * 0.8, n * 0.8, -n * 0.8, n * 0.8, y - 0.1, y + step * 0.55, wall); a.skirt(-h, h, -h, h, y + step * 0.5, y + step, h * 0.3, tile, trim);
    for (let k = 0; k < 4; k++) { const b = axis(m, c, turn + (k * PI) / 2); b.prism([[-h * 0.5, y + step * 0.5], [h * 0.5, y + step * 0.5], [0, y + step * 1.12]], h * 0.6, h + 0.12, tile, trim); } for (const s of [1, -1]) for (const t of [1, -1]) spike(m, a.flat(s * h, t * h), y + step * 0.5, step * 0.6, trim);
    h = n;
  }
  const y = z + tiers * step; tower(m, c, 8, turn, [[y - 0.1, h * 0.7, trim], [y + (top - y) * 0.2, h * 0.5, needle], [y + (top - y) * 0.45, h * 0.3, needle], [y + (top - y) * 0.5, h * 0.42, needle], [y + (top - y) * 0.7, 0.08, needle], [top, 0.02, needle]]);
}
const lion = (m, c, turn, k, body = WHITE, mane = GOLD) => { const a = axis(m, c, turn); a.box(-0.9 * k, 0.7 * k, -0.55 * k, 0.55 * k, -0.6, 0.35 * k, SHADE); m.solid(ringOf(a.flat(-0.35 * k, 0), 0.6 * k, 8, turn), 0.3 * k, ringOf(a.flat(0.05 * k, 0), 0.42 * k, 8, turn), 1.7 * k, body); a.box(0.2 * k, 0.55 * k, -0.4 * k, 0.4 * k, 0.3 * k, 1.5 * k, body); tower(m, a.flat(0.2 * k, 0), 8, turn, [[1.6 * k, 0.35 * k, mane], [2 * k, 0.5 * k, body], [2.4 * k, 0.4 * k, mane], [2.7 * k, 0.1 * k, mane]]); };

// Wat Phra That Doi Kong Mu, the larger chedi: eight sides stepping up to a white bell, with a niche on each side.
{
  const m = model([19.299948, 97.960376]), T = deg(4), rings = [[-4, 11.2, SHADE], [1.6, 11.2, WHITE], [1.61, 10.2, WHITE]];
  for (let i = 0; i < 8; i++) { const z = 1.6 + i * 1.32, r = 10.1 - i * 0.62; rings.push([z + 0.02, r, WHITE], [z + 0.62, r - 0.15, SHADE], [z + 0.8, r - 0.05, WHITE], [z + 1.3, r - 0.5, WHITE]); }
  tower(m, [0, 0], 8, T, rings); tower(m, [0, 0], 24, 0, [[12, 5.5, SHADE], [12.5, 5.6, WHITE], [13, 5.1, SHADE], [13.4, 5.2, WHITE], [13.9, 4.7, WHITE]]);
  bell(m, [0, 0], 13.8, 4.1, 16, { band: ORANGE }); umbrella(m, [0, 0], 28.2, 1.15, 4.8);
  for (let k = 0; k < 8; k++) { const t = T + (k * PI) / 4 + PI / 8 + PI / 8; niche(m, [8.9 * cos(t), 8.9 * sin(t)], t, 1.6, 2.5, 4.8); }
  m.save("w487576485", "Wat Phra That Doi Kong Mu", `The outline is from OpenStreetMap. The Fine Arts Department's Chiang Mai National Museum gives 20 m for the base and 33 m for the height: http://www.finearts.go.th/chiangmaimuseum/view/48958 . It fell and was rebuilt with an eight-sided base later, so today's height may differ a little. The steps, niches and colors are estimated from "วัดพระธาตุดอยกองมู.jpg" and "Wat Phrathat Doi Kong Mu 1.jpg" on Wikimedia Commons.`);
}
// The smaller chedi beside it, on a square base with small spires at the corners.
{
  const m = model([19.300095, 97.960554]), T = deg(4);
  tower(m, [0, 0], 4, T, [[-4, 6.9 * Q, SHADE], [2.8, 6.9 * Q, WHITE], [2.81, 6 * Q, WHITE], [4, 5.7 * Q, SHADE], [4.3, 5.2 * Q, WHITE], [5.4, 4.8 * Q, SHADE], [5.7, 4.3 * Q, WHITE], [6.8, 3.9 * Q, WHITE]]);
  tower(m, [0, 0], 16, 0, [[6.7, 4.3, SHADE], [7.2, 4.3, WHITE], [7.8, 3.7, WHITE]]); bell(m, [0, 0], 7.7, 3.1, 9.6, { band: ORANGE }); umbrella(m, [0, 0], 16.4, 0.85, 3.6);
  for (let k = 0; k < 4; k++) { const t = T + (k * PI) / 2, d = t + PI / 4; niche(m, [6 * cos(t), 6 * sin(t)], t, 0, 2.4, 4.4); tower(m, [6.1 * Q * cos(d), 6.1 * Q * sin(d)], 8, T, [[2.8, 1, WHITE], [4.2, 0.8, SHADE], [5, 0.6, WHITE], [6.4, 0.3, WHITE], [6.6, 0.42, GOLD], [8.4, 0.03, GOLD]]); lion(m, [8.6 * Q * cos(d), 8.6 * Q * sin(d)], d, 1.1, WHITE, WHITE); }
  m.save("w547006021", "Phra That Doi Kong Mu, smaller chedi", `The outline is from OpenStreetMap. The height of 20 m, the base and the colors are estimated from "วัดพระธาตุดอยกองมู.jpg" and "Wat Phrathat Doi Kong Mu 1.jpg" on Wikimedia Commons.`);
}

/** A Shan temple hall: a wide low roof with many small gables on it. */
const NAMES = `"Wat Chong Klang and Wat Chong Kham.jpg"`;
// Wat Chong Klang: the hall under green roofs with golden edges.
{
  const m = model([19.298063, 97.967371]), a = axis(m, [1.8, -1], deg(-4.5));
  a.box(-14, 14, -14, 14, -2, 0.9, SHADE); a.box(-12.6, 12.6, -12.6, 12.6, 0.8, 4.2, WOOD); a.skirt(-15.3, 15.3, -15.3, 15.3, 4.2, 6.1, 4.6, TEAL, GOLD); a.box(-9.6, 9.6, -9.6, 9.6, 5.8, 6.9, WOOD); a.skirt(-11.2, 11.2, -10.4, 10.4, 6.8, 8, 3.6, TEAL, GOLD);
  for (let i = -12; i <= 12; i += 3) for (const s of [1, -1]) { a.box(i - 0.18, i + 0.18, s * 14 - 0.18, s * 14 + 0.18, 0.8, 4.2, RED); a.box(s * 14 - 0.18, s * 14 + 0.18, i - 0.18, i + 0.18, 0.8, 4.2, RED); }
  a.block(0, 0, 4.4, 7, 7.6, 9.6, 12, TEAL, GOLD, WOOD, true); a.block(0, 0, 3.4, 8.4, 7.2, 8.4, 10.6, SEA, GOLD, WOOD, true); a.block(-8.4, 0, 3, 5.4, 6.4, 8.2, 10.4, TEAL, GOLD, WOOD, true); a.block(8.4, 0, 3, 5.4, 6.4, 8.2, 10.4, TEAL, GOLD, WOOD, true);
  for (const [u, v] of [[-9.5, 9.5], [0, 11], [9.5, 9.5], [-9.5, -9.5], [9.5, -9.5]]) a.block(u, v, 2, 2.6, 5, 6.7, 8.4, TEAL, GOLD, WOOD, true); a.block(0, 16, 2.6, 2.4, 0.5, 4.2, 6.4, TEAL, GOLD, WOOD, true);
  m.save("w761317483", "Wat Chong Klang", `The outline is from OpenStreetMap. The roofs, the heights (12 m to the highest ridge) and the colors are estimated from ${NAMES} and "Wat Chong Klang 5.jpg" on Wikimedia Commons.`);
}
// The golden chedi of Wat Chong Klang on its white terrace, and the pavilion with a stacked roof beside it.
{
  const m = model([19.298357, 97.967399]), a = axis(m, [0, 0], deg(-1)), C = [-0.6, 0];
  a.box(-12.4, 9.2, -10.3, 10.3, -2, 0.9, WHITE); for (const [u0, u1, v0, v1] of [[-12.4, 9.2, 10, 10.3], [-12.4, 9.2, -10.3, -10], [-12.4, -12.1, -10, 10]]) a.box(u0, u1, v0, v1, 0.9, 1.5, WHITE, GOLD);
  tower(m, C, 4, 0, [[0.8, 5.4 * Q, WHITE], [2.4, 5.3 * Q, GOLD], [2.7, 5.4 * Q, WHITE], [2.71, 4.6 * Q, WHITE], [3.6, 4.4 * Q, GOLD], [3.9, 4.5 * Q, WHITE], [3.91, 3.8 * Q, WHITE], [4.7, 3.5 * Q, GOLD], [4.95, 3.6 * Q, WHITE], [5, 3.1 * Q, WHITE]]);
  tower(m, C, 20, 0, [[4.9, 3.6, WHITE], [5.4, 3.5, GOLD], [5.7, 3.6, WHITE], [6.1, 3.1, WHITE]]); bell(m, C, 6, 2.6, 8.2, { rings: GOLD, band: GOLD, trim: GOLD }); umbrella(m, C, 13.1, 0.75, 2.9, BRIGHT);
  for (let k = 0; k < 4; k++) { const t = (k * PI) / 2, d = t + PI / 4; niche(m, [C[0] + 5.7 * cos(t), 5.7 * sin(t)], t, 0.9, 2.6, 4, { trim: GOLD, spire: 3.6 }); lion(m, [C[0] + 8.7 * cos(d), 8.7 * sin(d)], d, 0.8); tower(m, [C[0] + 5 * Q * cos(d), 5 * Q * sin(d)], 8, 0, [[2.6, 0.7, WHITE], [3.4, 0.55, GOLD], [3.8, 0.4, WHITE], [4.4, 0.25, GOLD], [6.4, 0.03, GOLD]]); }
  const b = axis(m, a.flat(14.5, -0.6), deg(-1)); b.box(-5.2, 5.2, -3.8, 3.8, -2, 0.7, SHADE); b.box(-4.4, 4.4, -3, 3, 0.6, 3.4, WHITE); b.skirt(-5.4, 5.4, -4, 4, 3.4, 5, 2.2, "#8d9092", SILVER); crown(m, b.flat(0, 0), deg(-1), 4.8, 1.9, 4, 1.15, 12, "#8d9092", SILVER, WOOD);
  m.save("w761317486", "Chedi of Wat Chong Klang", `The outlines are from OpenStreetMap. The Fine Arts Department's Chiang Mai archives say the chedi is 32 sok high, a Thai length of 0.5 m, so 16 m: https://finearts.go.th/chiangmaiarchives/view/43541 . The same height comes out of ${NAMES}, measured against the hall's outline. The pavilion (12 m) and the colors are estimated from "Chedi of Wat Chong Klang.jpg" and "Chong Klang and Chong Kham Temple.jpg" on Wikimedia Commons.`, ["w761317487"]);
}
// The white hall of the large Buddha, Luang Pho To, between the two temples.
{
  const m = model([19.298125, 97.96765]), a = axis(m, [0, 0], deg(75.3));
  a.box(-10.6, 10.6, -6.4, 6.4, -2, 0.7, SHADE); a.box(-9.75, 9.75, -5.7, 5.7, 0.6, 8, WHITE); a.box(-9.95, 9.95, -5.9, 5.9, 8, 9.1, GOLD, SHADE); a.box(-10.1, 10.1, -6.05, 6.05, 9.1, 9.3, RED);
  for (const u of [-9.75, 9.75]) for (const v of [-5.7, 5.7]) a.box(u - 0.25, u + 0.25, v - 0.25, v + 0.25, 0.6, 8, BRIGHT);
  niche(m, a.flat(9.2, 0), a.turn, 0.7, 3.4, 5.6, { trim: GOLD });
  for (const [u, v, k] of [[8, -2.9, 1], [8, 2.9, 1], [-8, -2.9, 1], [-8, 2.9, 1], [0, 0, 1.4]]) { const c = a.flat(u, v); tower(m, c, 4, a.turn, [[9.2, 1.1 * k, GOLD], [9.5, 0.95 * k, RED], [10.5, 0.95 * k, GOLD], [10.8, 1.1 * k, GOLD], [11.3, 0.5 * k, BRIGHT], [12, 0.25, GOLD], [12.6 + k, 0.02, GOLD]]); } for (const v of [-4.6, 4.6]) lion(m, a.flat(12, v), a.turn, 1.15);
  m.save("w546978955", "Viharn Luang Pho To", `The outline is from OpenStreetMap. The heights (9 m to the roof, about 14 m to the middle spire) and the colors are estimated from "Wat Chong Kham 3.jpg" on Wikimedia Commons, with the outline as the scale. Where the spires at the back stand is from ${NAMES}.`);
}
// The ones below are new or have no known date, so they are simple shapes: the main parts as plain forms at the right height, in plain colors, without ornaments.
/** Plain roofs stacked on each other, each smaller than the one below, with a plain point on top. */
const stack = (m, c, turn, z, half, tiers, step, top, tile) => { let h = half; for (let i = 0; i < tiers; i++) { tower(m, c, 4, turn, [[z + i * step, h * Q, tile], [z + (i + 1) * step, h * 0.62 * Q, tile]]); h *= 0.78; } tower(m, c, 4, turn, [[z + tiers * step - 0.1, h * 0.6 * Q, tile], [top, 0.05, tile]]); };
/** A plain round chedi: a base in steps, a bell and a point. */
const chedi = (m, sides, turn, rings, bellAt, r, tip, top) => { tower(m, [0, 0], sides, turn, rings); tower(m, [0, 0], 16, 0, [[bellAt, r, WHITE], [bellAt + (tip - bellAt) * 0.55, r * 0.75, WHITE], [tip, r * 0.3, WHITE]]); tower(m, [0, 0], 12, 0, [[tip - 0.05, r * 0.3, GOLD], [top, 0.03, GOLD]]); };
const SIMPLE = "It is a simple shape on purpose, with only the main parts and plain colors";

// The small well pavilion by the road, under three round roofs.
{
  const m = model([19.298401, 97.967173]); tower(m, [0, 0], 12, 0, [[-1.5, 4.1, SEA], [0.5, 4.1, SEA]]); tower(m, [0, 0], 8, 0, [[0.4, 1.8, TEAL], [3.2, 1.8, TEAL]]);
  for (const [z, r, top] of [[3.1, 2.8, 4.6], [4.5, 2, 5.9], [5.8, 1.4, 7.2]]) tower(m, [0, 0], 8, 0, [[z, r, TEAL], [top, r * 0.45, TEAL]]); tower(m, [0, 0], 8, 0, [[7.1, 0.6, TEAL], [10, 0.03, TEAL]]);
  m.save("w546978956", "Well pavilion of Wat Chong Klang", `${SIMPLE}, because no date was found for it. The outline is from OpenStreetMap. The height of about 10 m is estimated from "Wat Chong Klang 1.jpg" on Wikimedia Commons.`);
}

// Wat Chong Kham: a wide hall under two green roofs, with a tall and a low stack of roofs on it.
{
  const m = model([19.297978, 97.967983]), a = axis(m, [-2, -4], deg(-12.4));
  a.box(-13.2, 13.2, -13.8, 13.8, -2, 1.9, SHADE); a.box(-11.6, 11.6, -12.2, 12.2, 1.8, 5.4, WOOD); a.roof(-14.4, 14.4, -15, 15, 5.4, 7.6, 4.4, TEAL); a.roof(-10.4, 10.4, -11, 11, 7.2, 9.2, 4.6, TEAL);
  for (const s of [1, -1]) { const b = axis(m, a.flat(0, 0), a.turn + (s * PI) / 2); b.box(12, 18.4, -3.8, 3.8, -2, 5.4, WOOD); b.prism([[-4.6, 5.4], [4.6, 5.4], [0, 8]], 11, 19, TEAL); }
  stack(m, a.flat(0, 2), a.turn, 8.6, 4, 6, 1.5, 21.5, TEAL); stack(m, a.flat(0, -7.4), a.turn, 8.2, 2.7, 3, 1.35, 14, TEAL);
  m.save("w761317482", "Wat Chong Kham", `${SIMPLE}, because no date was found for today's hall. The outline is from OpenStreetMap. The height of about 21.5 m is estimated from ${NAMES} and "Wat Chong Kham 1.jpg" on Wikimedia Commons, with the outline as the scale.`);
}

// Wat Hua Wiang: a white chedi on round steps.
{
  const m = model([19.302573, 97.966355]);
  chedi(m, 16, 0, [[-1.5, 6.6, WHITE], [0.7, 6.6, WHITE], [0.71, 5.4, WHITE], [2.3, 5.4, WHITE], [2.31, 4.6, WHITE], [4.2, 4.6, WHITE], [4.21, 3.7, WHITE], [6.2, 3.7, WHITE]], 6.1, 2.8, 12.5, 17);
  m.save("w1104620404", "Wat Hua Wiang", `${SIMPLE}, because no date was found for it. The outline is from OpenStreetMap. The height of about 17 m is estimated from "วัดหัวเวียง - panoramio.jpg" and "วัดหัวเวียง - panoramio - ----=UT=----.jpg" on Wikimedia Commons, with the outline as the scale.`);
}
// Its hall beside the chedi, under two red roofs.
{
  const m = model([19.302772, 97.966406]), a = axis(m, [0, 0], deg(254.9)), TILE = "#8c4634";
  a.box(-13.2, 13.2, -7.5, 7.5, -2, 0.7, SHADE); a.box(-11.6, 11.6, -6, 6, 0.6, 4.8, WHITE); a.roof(-13.6, 13.6, -8, 8, 4.7, 7.4, 3.4, TILE); a.box(-8.6, 8.6, -3.8, 3.8, 7.2, 9, WHITE); a.prism([[-4.8, 9], [4.8, 9], [0, 13]], -9.6, 9.6, TILE, WHITE); stack(m, a.flat(9.6, 0), a.turn, 6.4, 2.2, 4, 1.25, 15.5, TILE);
  m.save("w1104620408", "Viharn of Wat Hua Wiang", `${SIMPLE}, because the maintainers' list dates today's hall to 1974. The outline is from OpenStreetMap. The heights (about 13 m to the ridge, 15.5 m to the point) are estimated from the same two photos as the chedi beside it.`);
}

// Wat Kam Ko: a square hall with roofs stacked on it, and the chedi behind it.
{
  const m = model([19.297826, 97.963786]), a = axis(m, [0, 0], 0), TILE = "#7d3a2c";
  a.box(-7, 7, -6.7, 6.7, -2, 0.6, SHADE); a.box(-6, 6, -5.8, 5.8, 0.5, 4, RED); a.roof(-7.4, 7.4, -7.1, 7.1, 4, 6, 3, TILE); stack(m, [0, 0], 0, 5.6, 3.6, 5, 1.35, 15.5, TILE);
  m.save("w490728520", "Wat Kam Ko", `${SIMPLE}, because no date was found for it. The outline is from OpenStreetMap. The height of about 15.5 m is estimated from "Wat Kum Ko.jpg" on Wikimedia Commons, which shows the temple's entrance from the front only. That the mapped square is this building is our best reading of the photo.`);
}
{
  const m = model([19.298007, 97.963763]); chedi(m, 4, 0, [[-1.5, 4.2 * Q, WHITE], [0.9, 4.2 * Q, WHITE], [0.91, 3.2 * Q, WHITE], [3, 3.2 * Q, WHITE]], 2.9, 2.2, 8, 11);
  m.save("w1104620420", "Chedi of Wat Kam Ko", `${SIMPLE}, because no date was found for it. The outline is from OpenStreetMap. The height of about 11 m is estimated, because only its tip shows in "Wat Kum Ko.jpg" on Wikimedia Commons.`);
}
