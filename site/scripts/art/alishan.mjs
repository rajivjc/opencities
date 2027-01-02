// The sights of Alishan: Shouzhen Temple, Alishan Station, the Xianglin Sacred Tree and the pavilion in Sister Pond. Photos are listed in places/tw/alishan/SOURCES.md.
// Plans follow OpenStreetMap. Heights come from photos and the ground's own heights, and are estimates unless SOURCES.md says otherwise. No sign, carving, painting or statue is copied.
// Run it again after the place is built again, because everything rests on the map's ground, and then alishan-rails.mjs: node --experimental-strip-types site/scripts/art/alishan.mjs [temple ...]
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { addLandmark } from "../../../packages/opencities/src/builder/landmark.mjs";
import { finerGround } from "../../../packages/opencities/src/builder/finer.mjs";
import { groundOf } from "../../../packages/opencities/src/engine/hills.ts";
import { brackets, detail, front, pointed, railing, roof, shape, slab, steps, turned, DARK, GOLD, RED } from "./sun-moon-lake-temples.mjs";
import { glb, rect } from "./tools.mjs";

const { PI, sin, cos, abs, max, min, hypot, round: near } = Math, folder = "places/tw/alishan", KY = 111320, draft = process.env.DRAFT;
const read = (f) => JSON.parse(readFileSync(join(folder, f), "utf8")), { center } = read("place.json"), kx = KY * cos((center[0] * PI) / 180), onMap = ([lat, lon]) => [(lon - center[1]) * kx, (lat - center[0]) * KY];
const SOURCE = "https://github.com/william-wei-zhu/opencities/blob/main/site/scripts/art/alishan.mjs";
/** Adds one drawing to another, moved by [east, up, south]. */
function join2(s, part, [x, y, z]) { for (const [m, p] of part.sets) for (let i = 0; i < p.length; i += 9) s.tri(m, ...[0, 3, 6].map((j) => [p[i + j] + x, p[i + j + 1] + y, p[i + j + 2] + z])); return s; }
/** A parapet for the simple shape, which people walk on: high and thick enough that nobody walks over it and falls. */
const parapet = (s, m, a, b, tall = 2.2, thick = 0.8) => slab(s, m, a, b, thick, tall);

// ---- Shouzhen Temple ----

const TILE = "slate #c27a45", DEEP = "slate #a8632f", EDGE = "paint #a83a2c", PILLAR = "stone #6f7671", PINK = "brick #b98477", GRANITE = "stone #8d8f8b";
/** Ridges that curve up into two points, as on temples in the south of Taiwan, without the dragons and figures that stand on the real ones. */
function swallowtail(s, x, z, long, y, high = 1.6) {
  const n = detail.on ? 12 : 4, at = (t) => [x + (long / 2) * t, y + high * abs(t) ** 2.6, z];
  for (let i = 0; i < n; i++) { const a = at(-1 + (2 * i) / n), b = at(-1 + (2 * (i + 1)) / n); s.bar("paint #4f7d76", a, b, 0.34, 0.75); if (detail.on) s.bar(EDGE, [a[0], a[1] + 0.42, a[2]], [b[0], b[1] + 0.42, b[2]], 0.42, 0.14); }
}
const south = { tile: TILE, deep: DEEP, edge: EDGE, under: RED, gable: EDGE, beasts: false };
function temple() {
  const s = shape(), W = detail.on ? 26 : 24, Z = 13.2, STONE2 = "paint #9c5a4c";
  // The ground floor: an open porch behind six stone pillars.
  s.box(GRANITE, 0, 0.4, W + 0.6, 24.6, -3, 0); steps(s, STONE2, 0, 15.4, 12.7, 23, -0.85, 0, -2, 0.17);
  s.box(PINK, 0, -2.2, W - 1.4, 18.6, 0, 9.8); front(s, 0, -2.2, 23.6, 9.3, 0, 4.6, 5, { porch: detail.on ? 4.7 : 3.6, column: PILLAR, r: 0.42, panel: "paint #5b4634" });
  for (const k of [-1, 1]) { s.box(GRANITE, k * (W / 2 - 0.7), detail.on ? 9.6 : 8.9, 0.7, detail.on ? 5 : 3.6, 0, 5); for (let i = 0; i < 4 && detail.on; i++) for (const y of [1.8, 6.4]) s.box(DARK, k * 12.33, -9 + i * 4.2, 0.14, 1.5, y, y + 1.6); }
  if (detail.on) { s.box(GOLD, 0, 11.7, 24.2, 0.4, 4.35, 5.1); brackets(s, 0, 2.4, 24.2, 19, 4.9, 0.8, GOLD, 1.3); }
  // Three roofs in steps over the porch: the widest one in front, and two shorter ones above it.
  const porch = (w, y, h, d, z) => roof(s, 0, z, w, d, y, y + h, { ...south, long: w - 2.4, lift: 1 });
  // In the simple shape, which people walk on, a roof is a wall down to the ground. So there every roof ends at the front wall, and the porch stays open.
  const q = detail.on ? 0 : -4.7; porch(detail.on ? 29 : 24, 5.7, 2.5, detail.on ? 9 : 8.4, 9.6 + q - (q && 2)); s.box(GOLD, 0, 9.4 + q, 15.4, 2.6, 7.2, 8.4); porch(17, 8.2, 1.3, 4.6, 9.4 + q); s.box(GOLD, 0, 9.4 + q, 7.4, 1.6, 9, 9.8); porch(9, 9.7, 1, 3.4, 9.4 + q); swallowtail(s, 0, 9.4 + q, 9, 11.1, 1.2); if (detail.on) for (const k of [-1, 1]) swallowtail(s, k * 10.6, 9.5, 6, 8.9, 1);
  // The upper floor stands back behind a balcony, with a tower at each front corner.
  const Y = 10.1, ahead = detail.on ? 8.5 : 7.1; s.box(GRANITE, 0, (ahead - 11.1) / 2, W, ahead + 11.1, Y - 0.5, Y); railing(s, [[0.2 - W / 2, Y, -10.8], [0.2 - W / 2, Y, ahead - 0.2], [W / 2 - 0.2, Y, ahead - 0.2], [W / 2 - 0.2, Y, -10.8]], { m: "stone #7b827e", apart: 2 });
  s.box(PINK, 0, -4, 19, 13, Y, Y + 5.8); front(s, 0, -4, 14, 6.5, Y, Y + 4.4, 3, { porch: 3, column: PILLAR, r: 0.36, panel: "paint #5b4634" }); s.box(GOLD, 0, 5.4, 14.6, 0.5, Y + 4.2, Y + 5.9); brackets(s, 0, -2, 14.6, 14, Y + 5.7, 1, GOLD, 1.2);
  for (const k of [-1, 1]) { const x = k * 9.9, z = detail.on ? 5 : 3.6; s.box("paint #7a3a30", x, z, 3.8, 3.8, Y, Y + 3.2); for (const turn of [0, 1, 2, 3]) front(s, x, z, 3.8, 1.9, Y, Y + 2.7, 2, { turn, porch: 0.35, r: 0.14, column: RED, panel: PILLAR }); brackets(s, x, z, 4.1, 4.1, Y + 2.8, 0.6, GOLD, 1);
    roof(s, x, z, 6.4, 6.4, Y + 3.4, Y + 4.4, { ...south, skirt: [3.6, 3.6], lift: 0.8 }); s.box(GOLD, x, z, 3.5, 3.5, Y + 3.4, Y + 5.6); pointed(s, x, z, 5.8, Y + 5.6, Y + 7.8, { tile: TILE, deep: DEEP, edge: EDGE, lift: 0.9, finial: 1.1 }); }
  // The main roof, and a shorter one on top of it with the highest ridge.
  roof(s, 0, -2.4, 18.4, 15, Y + 6.7, Y + 10.2, { ...south, long: 11, lift: 1.2 }); s.box(GOLD, 0, -2.4, 8, 3.4, Y + 8.6, Y + 11); roof(s, 0, -2.4, 10.4, 6.2, Y + 11, Y + 12.9, { ...south, long: 6.6, lift: 1 }); swallowtail(s, 0, -2.4, 7.4, Y + 14, 1.5);
  // A bronze burner in front of the steps.
  const B = "metal #57524a", b = 18; for (let k = 0; k < 3; k++) { const a = (k / 3) * 2 * PI; s.box(B, 0.6 * cos(a), b + 0.6 * sin(a), 0.22, 0.22, -0.9, -0.2); } turned(s, B, 0, b, [[0.55, -0.3], [1.05, 0], [1.15, 0.5], [0.95, 0.8], [1.05, 0.95]], 14); for (let k = 0; k < 4; k++) { const a = ((k + 0.5) / 4) * 2 * PI; s.box(B, 0.65 * cos(a), b + 0.65 * sin(a), 0.12, 0.12, 0.9, 1.9); } pointed(s, 0, b, 2.4, 1.9, 2.5, { lift: 0.25, tile: B, deep: B, under: DARK, edge: B, finial: 0.7 });
  return s;
}

// ---- Alishan Station ----

const TIMBER = "paint #7d4632", LIGHTER = "paint #96583c", PLANK = "paint #6a4031", METAL = "metal #5c6064", DECK = "paint #8a6a50", WINDOW = "glass #39444a";
/** A railing of timber with crosses between its posts, as on the station's terrace and the bridge to the pavilion. */
function crossed(s, a, b, { m = LIGHTER, tall = 1.15, apart = 2.1 } = {}) {
  if (!detail.on) return parapet(s, m, a, b);
  const long = hypot(b[0] - a[0], b[2] - a[2]), n = max(1, near(long / apart)), at = (t, y) => a.map((v, i) => v + (b[i] - v) * t + (i === 1 ? y : 0));
  for (let k = 0; k <= n; k++) { const p = at(k / n, 0); s.box(m, p[0], p[2], 0.17, 0.17, p[1], p[1] + tall + 0.12); }
  for (const y of [0.16, tall - 0.16]) s.bar(m, at(0, y), at(1, y), 0.1, 0.12); s.bar(m, at(0, tall), at(1, tall), 0.2, 0.1);
  for (let k = 0; k < n; k++) { s.bar(m, at(k / n, 0.2), at((k + 1) / n, tall - 0.2), 0.07); s.bar(m, at(k / n, tall - 0.2), at((k + 1) / n, 0.2), 0.07); }
}
/** A flat sheet-metal slope between two eaves heights, 0.25 m thick. x runs along it, z0 is its front. */
function slope(s, x0, x1, z0, z1, y0, y1, m = METAL) {
  const t = 0.25, q = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z1], [x0, y1, z1]], up = q.map(([x, y, z]) => [x, y + t, z]); s.quad(m, ...up); s.quad(PLANK, ...[...q].reverse());
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; s.quad(m, q[i], q[j], up[j], up[i]); }
}
/** Two floors of dark red timber. In the simple shape, which people walk on, the terrace is a wall down to the ground, so there it ends before the top of the steps. It has the hall at the street, and above it an open terrace level with the platform behind. Two gables stand at the north end. x grows to the southwest and z toward the street. */
function station() {
  const s = shape(), F = 4.6, back = -4.3, face = 2.6, edge = detail.on ? 10.6 : 9.2, E = 37.6, G0 = -7.6, G1 = -28.4;
  s.box("stone #84817a", 0, 3, 2 * E, 15.4, -3, 0); steps(s, GRANITE, 9, 13.2, 10.7, 46, -0.9, 0, -3, 0.18);
  // The hall, its glass front behind the porch, and the closed rooms under the gables.
  s.box(PLANK, 0, -0.9, 2 * E, 2 * (face + 0.9), 0, F - 0.4); for (let i = 0; i < 7; i++) { const x = E - 4 - i * 5.9; s.box(WINDOW, x, face + 0.02, 4.4, 0.16, 0.3, 3.1); if (detail.on) for (const u of [-1.1, 0, 1.1]) s.box(LIGHTER, x + u, face + 0.08, 0.1, 0.16, 0.3, 3.1); }
  s.box("paint #cfc6b6", (G0 + G1) / 2, 7, G0 - G1, 9, 0, 2.6); s.box(PLANK, (G0 + G1) / 2, 7, G0 - G1, 9, 2.6, F - 0.4); for (let i = 0; i < 4; i++) s.box(WINDOW, G1 + 2.9 + i * 5, 11.5, 2.6, 0.14, 0.9, 2.3); s.box(PLANK, -33, 3.6, 9, 3, 0, F - 0.4);
  // The terrace, held by heavy posts with struts.
  s.box(DECK, (E + G0) / 2, (edge + back) / 2, E - G0, edge - back, F - 0.35, F); s.box(DECK, (G0 + G1) / 2, (11.6 + back) / 2, G0 - G1, 11.6 - back, F - 0.35, F); s.box(DECK, (G1 - E) / 2, (5.2 + back) / 2, E + G1, 5.2 - back, F - 0.35, F); s.box(TIMBER, (E + G0) / 2, edge - 0.1, E - G0, 0.3, F - 0.75, F + 0.05);
  for (let i = 0; i < 6; i++) { const x = E - 1.2 - i * 8.5; s.box(TIMBER, x, 8.9, 0.75, 0.75, 0, F - 0.7); if (detail.on) for (const k of [-1, 1]) s.bar(TIMBER, [x, 2.6, 8.9], [x + k * 1.7, F - 0.5, 8.9], 0.26); s.bar(TIMBER, [x, F - 0.6, face], [x, F - 0.6, edge], 0.3, 0.42); }
  crossed(s, [G0 - 0.1, F, edge - 0.2], [E - 0.2, F, edge - 0.2]); crossed(s, [E - 0.2, F, edge - 0.2], [E - 0.2, F, back]); crossed(s, [G1, F, 11.4], [G0, F, 11.4]); crossed(s, [G0, F, 11.4], [G0, F, edge - 0.2]); crossed(s, [G1, F, 5], [G1, F, 11.4]); crossed(s, [-E + 0.2, F, back], [-E + 0.2, F, 5]); crossed(s, [-E + 0.2, F, 5], [G1, F, 5]);
  // The long roof over the back of the terrace and the platform's edge, on a row of timber posts.
  const H = F + 3.3; for (let i = 0; i <= 12; i++) { const x = -E + 1 + (i * (2 * E - 2)) / 12; for (const z of [3.2, -3.6]) s.box(TIMBER, x, z, 0.34, 0.34, F, z > 0 ? H + 0.1 : H + 1); if (detail.on) { for (const k of [-1, 1]) s.bar(TIMBER, [x, F + 2.2, 3.2], [x + k * 1.3, H + 0.1, 3.2], 0.18); s.bar(TIMBER, [x, H, 4.3], [x, H + 1.15, -4.6], 0.2, 0.3); } }
  slope(s, -E - 0.5, E + 0.5, 4.8, -5.2, H + 0.05, H + 1.35);
  // The two gables, open timber frames under steep roofs.
  const g = (G0 - G1) / 2; for (let k = 0; k < 2; k++) {
    const x = G1 + g * (k + 0.5), w = g / 2, y = F + 2.9, top = y + 2.7, z0 = 12.4, z1 = 2.5;
    for (const u of [-w + 0.3, 0, w - 0.3]) for (const z of [11.2, 4]) s.box(TIMBER, x + u, z, 0.36, 0.36, F, u ? y + 0.15 : top - 0.25);
    for (const z of [11.2, 7.6, 4]) { s.bar(TIMBER, [x - w + 0.2, y, z], [x + w - 0.2, y, z], 0.24, 0.32); for (const c of [-1, 1]) { s.bar(TIMBER, [x + c * (w - 0.1), y, z], [x, top - 0.15, z], 0.24, 0.32); if (detail.on) s.bar(TIMBER, [x, y, z], [x + c * w * 0.5, (y + top) / 2, z], 0.18); } }
    for (const c of [-1, 1]) { const a = x + c * (w + (k === (c > 0 ? 1 : 0) ? 0.5 : 0)), ya = y - (abs(a - x) - w) * (2.7 / w), q = [[a, ya, z0], [x, top, z0], [x, top, z1], [a, ya, z1]], up = q.map(([p, h, r]) => [p, h + 0.22, r]), f = c < 0; s.quad(METAL, ...(f ? up : [...up].reverse())); s.quad(PLANK, ...(f ? [...q].reverse() : q)); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, e = [q[i], q[j], up[j], up[i]]; s.quad(METAL, ...(f ? e : e.reverse())); } }
  }
  return s;
}

// ---- The Sacred Tree ----

const BARK = "stone #5e5140", BARK2 = "stone #66584a", FURROWS = [BARK, BARK2, "stone #554a3b", "stone #5c5a43"], LEAF = ["planting #3a5730", "planting #456538", "planting #324c2b"];
/** A red cypress 45 m tall: a fluted trunk that parts into six stems about 18 m up, with open tufts of green around them. */
function sacredTree() {
  const s = shape(), n = detail.on ? 22 : 9, TALL = 45, wave = (a, y) => 1 + 0.13 * sin(a * 5 + 0.6) * max(0.25, 1 - y / 14) + 0.07 * sin(a * 9 + y * 0.05);
  const ring = (x, z, r, y, m = n, flute = 1) => Array.from({ length: m }, (_, i) => { const a = (i / m) * 2 * PI, q = r * (flute ? wave(a, y) : 1); return [x + q * cos(a), y, z - q * sin(a)]; });
  // Deep furrows run up the trunk, brown, gray and green with moss.
  const m = detail.on ? 66 : n, trunk = [[3.4, -2.5], [3.05, 0], [2.45, 1.6], [2.12, 4], [1.95, 8], [1.9, 13], [2.05, 17], [2.1, 18.5]].map(([r, y], j) => ring(0, 0, r, y, m).map(([x, h, z], i) => { const k = detail.on ? [1.03, 0.97, 0.9][(i + (j >> 1)) % 3] + 0.03 * sin(i * 7.1 + j * 2.3) : 1; return [x * k, h, z * k]; }));
  for (let j = 0; j + 1 < trunk.length; j++) for (let i = 0; i < m; i++) { const a = trunk[j], b = trunk[j + 1], o = (i + 1) % m; s.quad(FURROWS[detail.on ? abs(near(3 * sin(i * 2.7 + (j >> 1) * 1.3) + i)) % 4 : 0], a[i], a[o], b[o], b[i]); } s.skin(BARK, [trunk.at(-1), trunk.at(-1).map(([x, y, z]) => [x * 0.9, y + 0.05, z * 0.9])]);
  if (detail.on) for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.2, p = (r, y) => [r * cos(a), y, -r * sin(a)]; s.bar(BARK2, p(2.9, 0.2), p(2.08, 4.2), 0.28, 0.2); s.bar(BARK2, p(2.08, 4.2), p(1.96, 15), 0.24, 0.16); }
  const blob = (x, y, z, r, h, k) => { const q = detail.on ? 7 : 5; s.skin(LEAF[k % 3], [[0.3, -0.5], [0.95, -0.15], [0.85, 0.2], [0.3, 0.5]].map(([a, b], j) => Array.from({ length: q }, (_, i) => { const t = (i / q) * 2 * PI, w = r * a * (1 + 0.28 * sin(i * 2.7 + j * 1.9 + x + k)); return [x + w * cos(t), y + h * (b + 0.1 * sin(i * 3.1 + k)), z - w * sin(t)]; })), { base: true }); };
  const STEMS = [[0.3, 0.5, 45, 0.85], [1.4, 2.9, 41, 0.7], [2.6, 3.3, 37.5, 0.62], [3.7, 2.6, 42.5, 0.72], [4.7, 3.6, 36, 0.58], [5.6, 3.2, 39.5, 0.64]];
  STEMS.forEach(([a, out, tall, r], k) => {
    const spot = (t) => { const o = 1 + (out - 1) * min(1, t * 1.7) + sin(t * 5 + k) * 0.35 * t; return [o * cos(a), 17.2 + (tall - 1.2 - 17.2) * t, -o * sin(a)]; }, T = detail.on ? [0, 0.15, 0.32, 0.5, 0.7, 0.88, 1] : [0, 0.4, 1];
    s.skin(BARK, T.map((t) => { const [x, y, z] = spot(t); return ring(x, z, r * (1 - 0.86 * t), y, detail.on ? 9 : 5, 0); }));
    const m = detail.on ? 9 : 4; for (let i = 0; i < m; i++) { const t = 0.3 + (0.68 * i) / (m - 1), [x, y, z] = spot(t), b = a + sin(i * 2.4 + k) * 1.5, far = (i === m - 1 ? 0.2 : 3 - t * 1.5), p = [x + far * cos(b), y + 0.7, z - far * sin(b)]; if (detail.on && i < m - 1) s.bar(BARK, [x, y, z], p, 0.16); const size = (2.6 - t * 1) * (1 + 0.2 * sin(i * 1.9 + k * 2)); blob(p[0], min(p[1], TALL - size * 0.66), p[2], size, size * 1.25, i + k); }
  });
  // The low fence around its roots. In the simple shape it is a wall that nobody walks through.
  if (!detail.on) for (let i = 0; i < 10; i++) { const p = (k) => { const a = (k / 10) * 2 * PI; return [6 * cos(a), -2.4, -6 * sin(a)]; }; parapet(s, "paint #6b4b38", p(i), p(i + 1), 4.4, 0.7); }
  for (let i = 0; i < 10 && detail.on; i++) { const p = (k) => { const a = (k / 10) * 2 * PI; return [6 * cos(a), 0, -6 * sin(a)]; }, a = p(i), b = p(i + 1); s.box("paint #6b4b38", a[0], a[2], 0.14, 0.14, -2.4, 1.1); for (const y of [0.45, 0.95]) s.bar("paint #6b4b38", [a[0], y, a[2]], [b[0], y, b[2]], 0.08, 0.1); }
  return s;
}

// ---- The pavilion in Sister Pond ----

/** Two small thatched roofs over one floor that stands on great old stumps in the water, and a timber bridge from the west. Height 0 is the water. */
function pavilion() {
  const s = shape(), Y = 1.25, WOOD = "paint #6d4a36", THATCH = "paint #a39578", THATCH2 = "paint #8b7d63", n = detail.on ? 20 : 8;
  const P = [[-2.2, -0.6, 2.9], [2.4, 0.9, 2.6]];
  P.forEach(([x, z, r], k) => {
    s.skin("paint #77695a", [[1.12, -2], [1.06, 0.1], [0.97, Y - 0.12]].map(([q, y]) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * PI, w = r * q * (1 + (detail.on ? 0.075 * (i % 2 ? 1 : -1) : 0) * (1.3 - y * 0.5)); return [x + w * cos(a), y, z - w * sin(a)]; })));
    turned(s, WOOD, x, z, [[r, Y - 0.14], [r, Y]], 20);
    for (let i = 0; i < 6 && detail.on; i++) { const a = ((i + 0.5) / 6) * 2 * PI; turned(s, "paint #4c372b", x + (r - 0.35) * cos(a), z - (r - 0.35) * sin(a), [[0.15, Y], [0.14, Y + 2.5]], 7); }
    // People walk on the simple shape, where a roof is a wall down to the floor. So there the pavilion has none, and nobody can tell from 600 m.
    if (!detail.on) return;
    const R = r + 1.35, ring = (q, y, w = 0) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * PI, v = q * (1 + w * sin(i * 2.3 + k)); return [x + v * cos(a), y + (w ? 0.05 * sin(i * 3.7) : 0), z - v * sin(a)]; });
    s.skin(THATCH2, [ring(R * 0.55, Y + 2.9), ring(R, Y + 2.1, 0.02)], { cap: false, base: true }); s.skin(THATCH, [ring(R, Y + 2.1, 0.02), ring(R * 1.01, Y + 2.35, 0.02), ring(R * 0.72, Y + 3.15), ring(R * 0.4, Y + 3.75), ring(0.35, Y + 4.25)]);
    if (detail.on) for (let i = 0; i < 44; i++) { const a = (i / 44) * 2 * PI, p = (q, y) => [x + q * cos(a), y, z - q * sin(a)]; s.bar(i % 3 ? THATCH : THATCH2, p(R * 1.03, Y + 2.2 - (i % 4) * 0.04), p(R * 0.5, Y + 3.64), 0.16, 0.08); }
    turned(s, "paint #94714f", x, z, [[0.34, Y + 4.1], [0.3, Y + 4.95]], 10);
  });
  // A low railing around both floors, open toward the bridge.
  P.forEach(([x, z, r], k) => { const m = 10; for (let i = 0; i < m; i++) { const A = [i, i + 1].map((j) => { const a = (j / m) * 2 * PI; return [x + (r - 0.15) * cos(a), Y, z - (r - 0.15) * sin(a)]; }), c = [(A[0][0] + A[1][0]) / 2, (A[0][2] + A[1][2]) / 2], o = P[1 - k]; if (hypot(c[0] - o[0], c[1] - o[1]) < o[2] || (!k && c[0] < -4.2 && abs(c[1] + 0.6) < 1.5)) continue; if (detail.on) { s.bar(WOOD, [A[0][0], Y + 0.85, A[0][2]], [A[1][0], Y + 0.85, A[1][2]], 0.14, 0.1); for (const t of [0.2, 0.5, 0.8]) { const q = A[0].map((v, j) => v + (A[1][j] - v) * t); s.box(WOOD, q[0], q[2], 0.07, 0.07, Y, Y + 0.85); } s.bar(WOOD, [A[0][0], Y + 0.42, A[0][2]], [A[1][0], Y + 0.42, A[1][2]], 0.34, 0.07); } else parapet(s, WOOD, A[0], A[1], 1.9); } });
  // The bridge.
  const x0 = -25.5, x1 = -4.6, z = -0.6, w = 2.3; const x2 = x0 + 7, Y0 = 0.3; slab(s, WOOD, [x0, Y0 - 0.3, z], [x2, Y - 0.3, z], w, 0.3); s.box(WOOD, (x2 + x1) / 2, z, x1 - x2, w, Y - 0.3, Y); for (const k of [-1, 1]) { crossed(s, [x0 + 0.6, Y0 + 0.08, z + k * (w / 2 - 0.1)], [x2, Y, z + k * (w / 2 - 0.1)], { m: "paint #855d45", apart: 1.7 }); crossed(s, [x2, Y, z + k * (w / 2 - 0.1)], [x1 + 0.1, Y, z + k * (w / 2 - 0.1)], { m: "paint #855d45", apart: 1.7 }); for (let i = 0; i < 6; i++) turned(s, "paint #5b4031", x0 + 2.4 + i * 3.6, z + k * 0.8, [[0.24, -2.5], [0.24, (i ? Y : 0.65) - (i === 1 ? 0.45 : 0.3)]], 8); }
  return s;
}

// ---- Where everything stands ----

/** The ground under the temple and the station, as builders shaped it: rectangles as [west, east, back, front, height above the sea], from a spot and its turn in degrees. `floors` cut the slope down, and `fills` raise it. */
const COURTS = {
  temple: { at: [center[0] + 294 / KY, center[1] + 268.5 / kx], turn: 99, floors: [[-15, 15, -13, 13, 2186.6], [-15, 15, 13, 24, 2186.1]], fills: [[-13, 13, -11, 12, 2186.5], [-13, 13, 13, 22, 2186.1]] },
  station: { at: [center[0] - 547.7 / KY, center[1] - 375.8 / kx], turn: 135, floors: [[-38, 38, -4, 10, 2210.25], [-38, 38, 10, 22, 2209.45]], fills: [[-7, 37, 3, 9.6, 2210.25], [-15, 33, 11, 15, 2209.45]] },
};
const turnedBy = (deg) => { const a = (deg * PI) / 180, c = cos(a), d = sin(a); return { out: (x, z) => [x * c - z * d, -x * d - z * c], into: (e, n) => [e * c - n * d, -e * d - n * c] }; };
const spotOf = ({ at, turn }, x, z) => { const [e, n] = turnedBy(turn).out(x, z); return [at[0] + n / KY, at[1] + e / kx].map((v) => near(v * 1e6) / 1e6); };
const MADE = {
  temple: { building: "w686462889", name: "Shouzhen Temple", level: 2187, draw: temple, notes: "Its plan follows OpenStreetMap, and its front faces west. Floors, roofs and the two corner towers are drawn after photos, with heights to about 1 m. The dragons and figures on the roofs, the carved pillars and the signs are left out." },
  station: { building: "w344586161", name: "Alishan Station", level: 2210.4, draw: station, gates: [[8.6, [-7, 7.1], [39.2, 7.1]], [6, [-4.6, 2.6], [-4.6, 13]]], notes: "A simple version in plain colors. Its plan follows OpenStreetMap, with the terrace level with the platform. Heights are estimates from photos, to about 1 m. Signs are left out." },
  tree: { building: "n4414801217", at: [23.5173166, 120.8080461], name: "Xianglin Sacred Tree", land: true, draw: sacredTree, notes: "A red cypress. OpenStreetMap gives its height as 45 m. Its trunk, stems and crown are drawn after photos, to about 1 m." },
  pavilion: { building: "w1275994139", replaces: ["w1275994138"], at: [23.5191095, 120.8141885], name: "Sisters Ponds", up: 2247.45, draw: pavilion, notes: "The pavilion in Sister Pond, the larger of the two ponds, with its bridge. Its place and plan follow OpenStreetMap. Heights are estimates from photos, to about half a meter." },
};
/** Takes out the trees inside courts, under the sacred tree and at the pavilion. */
function clearTrees() {
  const file = join(folder, "trees.bin"), b = readFileSync(file), T = new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), kept = [], spots = [[...onMap(MADE.tree.at), 8], [...onMap(MADE.pavilion.at), 9]];
  const on = Object.values(COURTS).map((c) => { const [x0, y0] = onMap(c.at), t = turnedBy(c.turn); return (e, n) => { const [x, z] = t.into(e - x0, n - y0); return c.floors.some(([a, q, p, f]) => x > a - 3 && x < q + 3 && z > p - 3 && z < f + 3); }; });
  for (let i = 0; i < T.length; i += 3) { const [e, n] = [T[i] / 2, T[i + 1] / 2]; if (!on.some((f) => f(e, n)) && !spots.some(([x, y, r]) => hypot(x - e, y - n) < r)) kept.push(T[i], T[i + 1], T[i + 2]); }
  writeFileSync(file, Buffer.from(new Int16Array(kept).buffer)); const place = read("place.json"); place.counts.trees = kept.length / 3; writeFileSync(join(folder, "place.json"), `${JSON.stringify(place, null, 2)}\n`); console.log(`${(T.length - kept.length) / 3} trees taken out`);
}

const asked = process.argv.slice(2), size = (s) => [...s.sets.values()].reduce((n, p) => n + p.length / 9, 0), both = (draw) => [true, false].map((on) => { detail.on = on; const s = draw(); detail.on = true; return s; });
if (draft) { mkdirSync(draft, { recursive: true }); for (const k of asked) { const [s, plain] = both(MADE[k].draw); writeFileSync(join(draft, `${k}.glb`), glb(s)); writeFileSync(join(draft, `${k}-plain.glb`), glb(plain)); console.log(k, size(s), size(plain), "triangles"); } }
else {
  const scene = read("scene.json");
  if (!scene.hills.fine) {
    const drawn = groundOf(scene.hills), low = scene.hills.low, sites = Object.values(COURTS);
    const raw = (e, n) => { let v = drawn(e, -n) + low; for (const c of sites) { const [x0, y0] = onMap(c.at), [x, z] = turnedBy(c.turn).into(e - x0, n - y0); for (const [a, b, p, q, up] of c.floors) if (x > a - 1.5 && x < b + 1.5 && z > p - 1.5 && z < q + 1.5) v = min(v, up); for (const [a, b, p, q, up] of c.fills) if (x > a && x < b && z > p && z < q) v = max(v, up); } return v; };
    scene.hills = await finerGround(scene.hills, center, sites.map((c) => [...spotOf(c, 0, 4), 58]), async (at) => { const [x, y] = onMap(at); return (dx, dy) => raw(x + dx, y + dy); }, { rough: 0.1 }); console.log(`${scene.hills.fine.squares.length} squares of finer ground`); writeFileSync(join(folder, "scene.json"), JSON.stringify(scene)); clearTrees();
  }
  // Paths that the map draws where a model has its own: the bridge to the pavilion, which lay on the water, and two stubs in the temple's court.
  const stray = ["1215,915,1254,915", "475,580,485,568", "475,580,466,591"], left = scene.roads.filter((r) => !stray.includes(r.slice(1).join())); if (left.length < scene.roads.length) { console.log(`${scene.roads.length - left.length} stray paths taken out`); scene.roads = left; writeFileSync(join(folder, "scene.json"), JSON.stringify(scene)); }
  const ground = groundOf(scene.hills), heightAt = (at) => { const [x, y] = onMap(at); return near(10 * ground(x, -y)) / 10 + scene.hills.low; }, drafts = mkdtempSync(join(tmpdir(), "alishan-"));
  for (const k of asked.length ? asked : Object.keys(MADE)) {
    const { draw, level, up: wanted, notes, building, name, replaces, land, gates } = MADE[k], at = MADE[k].at ?? COURTS[k].at, up = heightAt(at), [s, plain] = both(() => { const s = draw(), by = (level ?? wanted ?? up) - up; for (const p of s.sets.values()) for (let i = 1; i < p.length; i += 3) p[i] += by; return COURTS[k] ? s.turn(-COURTS[k].turn) : s; });
    writeFileSync(join(drafts, "near.glb"), glb(s)); writeFileSync(join(drafts, "plain.glb"), glb(plain)); console.log(k, size(s), size(plain), "triangles, ground", up.toFixed(1));
    await addLandmark(folder, join(drafts, "near.glb"), { building, name, replaces, notes, by: "rajivjc", at, plain: join(drafts, "plain.glb"), terrainFit: true, source: SOURCE, license: "MIT", ...(land && { land: true }), ...(gates && { gates: gates.map(([width, ...ends]) => ({ width, height: near((level - up + 3.4) * 10) / 10, ends: ends.map(([x, z]) => spotOf(COURTS[k], x, z)) })) }) }, console.log);
  }
}
