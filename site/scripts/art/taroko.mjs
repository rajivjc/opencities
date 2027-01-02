// Landmarks of Taroko Gorge: Eternal Spring Shrine with its waterfall, as it stood before the earthquake of April 2024, the arch gate at the gorge's mouth, the suspension bridge at Buluowan, and Tianfeng Pagoda with the two bridges at Tianxiang. Photos are listed in places/tw/taroko-gorge/SOURCES.md. Sizes are estimates from those photos.
// Run it again after the place is built again, because everything stands on the map's ground: node --experimental-strip-types site/scripts/art/taroko.mjs
// Meters: east, up, south. Fronts face south until they are turned.
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { LEDGE, out, ROAD, SHRINE, TRAIL } from "../../../packages/opencities/src/builder/taroko.mjs";
import { addLandmark } from "../../../packages/opencities/src/builder/landmark.mjs";
import { groundOf } from "../../../packages/opencities/src/engine/hills.ts";
import { DARK, detail, GOLD, GRAY, PAVING, railing, RED, roof, shape, slab, steps, turned, WHITE } from "./sun-moon-lake-temples.mjs";
import { glb, mix, round } from "./tools.mjs";

const folder = "places/tw/taroko-gorge", KY = 111320, { PI, cos, sin, hypot, max, min, round: near } = Math;
const read = (f) => JSON.parse(readFileSync(join(folder, f), "utf8")), { center } = read("place.json"), { hills } = read("scene.json"), KX = KY * cos((center[0] * PI) / 180), drawn = groundOf(hills);
const onMap = ([lat, lon]) => [(lon - center[1]) * KX, (lat - center[0]) * KY], heightAt = (q) => { const [x, y] = onMap(q); return near(10 * drawn(x, -y)) / 10 + (hills.low ?? 0); };
const TILE = "slate #d08a35", TILE_DEEP = "slate #b06f28", BLUE = "slate #41599f", BLUE_DEEP = "slate #30457f", BRICK = "brick #9c4a38", CREAM = "paint #ddd6ba", PAINTED = "paint #5f8f97", WATER = "plain #e4edef", FLOOR = PAVING;

/** Everything drawn so far, `up` meters higher. */
const lift = (s, up) => { for (const p of s.sets.values()) for (let i = 1; i < p.length; i += 3) p[i] += up; return s; };
/** A roof or a wall with `n` sides around a point: rings of [radius, height]. */
const sided = (s, m, x, z, n, rings, o) => s.skin(m, rings.map(([r, y]) => round(r, y, n, x, z)), o);
/** An upright round or eight-sided opening on a wall that faces south. */
const disc = (s, m, x, y, z, r, n = 16, foot = -Infinity) => { const p = Array.from({ length: n }, (_, i) => { const a = ((i + 0.5) / n) * 2 * PI; return [x + r * cos(a), max(foot, y + r * sin(a)), z]; }); p.forEach((q, i) => s.tri(m, [x, max(foot, y), z], q, p[(i + 1) % n])); };

/* ------------------------------------------------ Eternal Spring Shrine, with 0 at the terrace's paving */
function shrine() {
  const s = shape(), L = LEDGE - SHRINE.up, near1 = detail.on, FRONT = 2.6;
  // The terrace, its wall, and the ledge below it, which leaves the stream open.
  s.box(FLOOR, 0.75, -2.45, 34.5, 10.1, -1.4, 0); s.box(GRAY, 0.75, FRONT - 0.25, 34.5, 0.5, L - 1.5, -0.02);
  s.box(FLOOR, -9.9, 5, 12.8, 4.8, L - 5, L); s.box(FLOOR, 7.2, 5, 5.6, 4.8, L - 5, L); s.box("stone #6d7068", 0.45, 4.6, 8, 4, L - 5, L - 0.45);
  // The rock behind it, with moss and ferns, leans back to the map's own slope.
  const bank = detail.on ? 24 : 9, rows = [[-7.3, -0.6], [-7.7, 1.6], [-8.2, 3.4], [-9.3, 5], [-11.2, 6.4]], rough = (i, j) => 0.55 * sin(i * 2.7 + j * 1.9) + 0.35 * sin(i * 5.1 - j * 3.3), rock = (i, j) => [mix(-17.6, 18.6, i / bank), rows[j][1] + (j ? rough(i * 24 / bank, j) * 0.8 : 0), rows[j][0] - (j ? 0.5 * rough(i * 24 / bank + 7, j) : 0)];
  for (let i = 0; i < bank; i++) for (let j = 0; j + 1 < rows.length; j++) s.quad(["stone #99907c", "stone #918874", "stone #8a826e"][(i * 7 + j * 5) % 3], rock(i, j), rock(i + 1, j), rock(i + 1, j + 1), rock(i, j + 1));
  // The stream comes out of the rock, goes under the pavilion and leaves by an arch of brick.
  s.box(WATER, -1, -5, 2.6, 5, -0.5, 0.06); s.box(BRICK, -1, FRONT + 0.1, 6, 0.5, L - 1, 0.7);
  for (const [r, m, d] of [[1.55, WHITE, 0.37], [1.25, DARK, 0.4]]) disc(s, m, -1, L + 1.45, FRONT + d, r, near1 ? 20 : 10, L);
  const fall = [[FRONT + 0.3, L + 0.75], [FRONT + 1.4, L + 0.2], [FRONT + 4, L - 0.3], [FRONT + 5.2, L - 2.5], [FRONT + 6.5, L - 5.5]];
  for (let i = 0; i + 1 < fall.length; i++) { const [[a, b], [c, d]] = [fall[i], fall[i + 1]], w = 1 + i * 0.35, v = w + 0.35; s.quad(WATER, [-0.9 - v, d, c], [-0.9 + v, d, c], [-0.9 + w, b, a], [-0.9 - w, b, a]); }
  // The little white bridge over it.
  const n = near1 ? 10 : 4, B0 = -3.5, B1 = 4.4, arch = (t) => L + 0.75 * sin(PI * t), under = (t) => L - 1.1 + 1.25 * sin(PI * t);
  for (let i = 0; i < n; i++) {
    const [t, u] = [i / n, (i + 1) / n], [x, w] = [mix(B0, B1, t), mix(B0, B1, u)], [z, y] = [5, 7.2];
    s.quad(WHITE, [x, arch(t), y], [w, arch(u), y], [w, arch(u), z], [x, arch(t), z]); s.quad(WHITE, [x, under(t), z], [w, under(u), z], [w, under(u), y], [x, under(t), y]);
    s.quad(WHITE, [x, under(t), y], [w, under(u), y], [w, arch(u), y], [x, arch(t), y]); s.quad(WHITE, [w, under(u), z], [x, under(t), z], [x, arch(t), z], [w, arch(u), z]);
    for (const k of [z + 0.1, y - 0.1]) slab(s, WHITE, [x, arch(t), k], [w, arch(u), k], 0.16, 0.75);
  }
  // Stairs: along the wall on the left, and straight up on the right.
  const climb = (x0, x1, z0, z1, y0, y1) => { const k = near1 ? 18 : 1; if (k === 1) { s.quad(FLOOR, [x0, y0, z1], [x1, y1, z1], [x1, y1, z0], [x0, y0, z0]); s.quad(GRAY, [x0, y0 - 1.5, z1], [x1, y0 - 1.5, z1], [x1, y1, z1], [x0, y0, z1]); return; } for (let i = 0; i < k; i++) s.box(FLOOR, mix(x0, x1, (i + 0.5) / k), (z0 + z1) / 2, (x1 - x0) / k, z1 - z0, y0 - 1.5, mix(y0, y1, (i + 1) / k)); };
  climb(-15.4, -9.6, FRONT, 4.3, L, 0); s.box(FLOOR, -8.7, 3.45, 1.8, 1.7, L - 1, 0);
  railing(s, [[-15.4, L, 4.2], [-9.6, 0, 4.2], [-7.9, 0, 4.2], [-7.9, 0, FRONT - 0.2]], { m: "metal #5b5f5e", apart: 2, tall: 0.9, post: 0.08 });
  steps(s, FLOOR, 8.9, 7.2, FRONT - 0.1, 2.2, L, 0, L - 1.5); for (const x of [7.7, 10.1]) railing(s, [[x, L, 7.2], [x, 0, FRONT - 0.1]], { apart: 1.6 });
  for (const line of [[[-16.2, 0, FRONT - 0.2], [-9.7, 0, FRONT - 0.2]], [[-7.9, 0, FRONT - 0.2], [-4, 0, FRONT - 0.2]], [[2, 0, FRONT - 0.2], [7.7, 0, FRONT - 0.2]], [[10.1, 0, FRONT - 0.2], [17.7, 0, FRONT - 0.2], [17.7, 0, -6]]]) railing(s, line);
  railing(s, [[-16.2, L, 7.3], [-3.5, L, 7.3]]); railing(s, [[4.4, L, 7.3], [7.6, L, 7.3]]);

  // The hall: white walls with a round-headed door and two eight-sided windows.
  const X = -11.6, Z = -3.5, W = 7.6, D = 5.6, F = Z + D / 2;
  s.box(FLOOR, X, Z, W + 1, D + 1, -0.5, 0.18); s.box(WHITE, X, Z, W, D, 0, 3.5); s.box(RED, X, Z, W + 0.3, D + 0.3, 3.5, 3.72); s.box(PAINTED, X, Z, W + 0.16, D + 0.16, 3.72, 4.25); s.box(RED, X, Z, W + 0.5, D + 0.5, 4.25, 4.45);
  disc(s, GRAY, X, 1.75, F + 0.03, 1.12, 18); s.box(GRAY, X, F + 0.01, 2.24, 0.06, 0.1, 1.75); disc(s, DARK, X, 1.75, F + 0.07, 0.92, 18); s.box(DARK, X, F + 0.03, 1.84, 0.1, 0.1, 1.75);
  for (const k of [-1, 1]) { disc(s, GRAY, X + k * 2.6, 1.8, F + 0.03, 0.82, 8); disc(s, WHITE, X + k * 2.6, 1.8, F + 0.06, 0.62, 8); disc(s, DARK, X + k * 2.6, 1.8, F + 0.09, 0.3, 8); s.box(DARK, X + k * 1.45, F + 0.03, 0.26, 0.08, 0.8, 2.6); }
  s.box(DARK, X, F + 0.16, 2.3, 0.14, 3.0, 3.7);
  roof(s, X, Z, W + 2.9, D + 2.9, 4.45, 7, { lift: 0.55, long: W * 0.72, tile: TILE, deep: TILE_DEEP });

  // The pavilion with the blue roof stands over the stream.
  const P = -1, Q = -0.15, UP = 0.75; s.box(BRICK, P, Q, 6, 5, -0.6, UP - 0.1); s.box(WHITE, P, Q, 6.3, 5.3, UP - 0.14, UP);
  for (const x of [-2.55, 2.55]) for (const z of [-1.95, 1.95]) { turned(s, DARK, P + x, Q + z, [[0.3, UP], [0.3, UP + 0.16]]); turned(s, RED, P + x, Q + z, [[0.21, UP + 0.16], [0.2, 3.7]]); }
  for (const z of [-2.35, 2.35]) railing(s, [[P - 2.9, UP, Q + z], [P + 2.9, UP, Q + z]]);
  s.box(PAINTED, P, Q, 5.6, 4.4, 3.1, 3.65); s.box(RED, P, Q, 5.9, 4.7, 3.65, 3.85);
  for (const k of [-1, 1]) { const t = [[P + k * 4.6, 0], [P + k * 3.1, UP]], m = near1 ? 4 : 1; for (let i = 0; i < m; i++) s.box(FLOOR, P + k * mix(4.5, 3.3, (i + 0.5) / m), Q + 0.2, 1.3 / m, 2, -0.5, mix(t[0][1], UP, (i + 1) / m) - 0.02); }
  roof(s, P, Q, 7.6, 6.4, 3.85, 5.5, { lift: 0.5, long: 4.3, tile: BLUE, deep: BLUE_DEEP, edge: "slate #e2dcc4", gable: RED });

  // The six-sided pavilion at the end.
  const H = 11.4, V = -2.7; sided(s, WHITE, H, V, 6, [[3.1, -0.4], [3.1, 0.3]]);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * 2 * PI, b = ((i + 1) / 6) * 2 * PI, on = (r, t, y) => [H + r * cos(t), y, V - r * sin(t)]; turned(s, RED, H + 2.45 * cos(a), V - 2.45 * sin(a), [[0.2, 0.3], [0.19, 3.3]]); slab(s, PAINTED, on(2.45, a, 2.75), on(2.45, b, 2.75), 0.14, 0.45); slab(s, RED, on(2.45, a, 3.2), on(2.45, b, 3.2), 0.3, 0.2); if (near1) for (let j = 0; j < 4; j++) s.bar(TILE_DEEP, on(mix(3.75, 0.3, j / 4), a, 3.62 + [0.45, 0.28, 0.75, 1.5][j]), on(mix(3.75, 0.3, (j + 1) / 4), a, 3.62 + [0.28, 0.75, 1.5, 2.6][j]), 0.24, 0.26); if (i !== 4) slab(s, WHITE, on(2.2, a, 0.75), on(2.2, b, 0.75), 0.35, 0.12); }
  sided(s, RED, H, V, 6, [[2.6, 3.3], [3.7, 3.6]], { cap: false, base: true });
  // Its corners turn up, so the ring of the eaves has points between them.
  const ring = (r, y, k) => Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * 2 * PI, mid = i % 2; return [H + r * (mid ? 0.866 : 1) * cos(a), y + (mid ? 0 : k), V - r * (mid ? 0.866 : 1) * sin(a)]; });
  s.skin(TILE, [ring(3.7, 3.55, 0.4), ring(3.8, 3.75, 0.45), ring(2.8, 4.1, 0.12), ring(1.7, 4.9, 0), ring(0.3, 6.2, 0)]); turned(s, TILE, H, V, [[0.34, 6.1], [0.4, 6.4], [0.16, 6.6], [0.24, 6.8], [0.04, 7.2]], 8);
  return s;
}

/* ------------------------------------------------ the arch gate over Highway 8 */
function gate() {
  const s = shape();
  for (const k of [-1, 1]) {
    for (const x of [3.4, 4.95]) { s.skin(WHITE, [[1.5, 1.7, -0.8], [1.45, 1.6, 0.25], [1.02, 1.1, 1], [0.95, 1, 1.75]].map(([w, d, y]) => [[k * x - w / 2, y, d / 2], [k * x + w / 2, y, d / 2], [k * x + w / 2, y, -d / 2], [k * x - w / 2, y, -d / 2]])); s.box(RED, k * x, 0, 0.66, 0.66, 1.7, x < 4 ? 7.2 : 5.2); s.box(PAINTED, k * x, 0, 0.7, 0.7, 3.75, 4.25); }
    s.box(PAINTED, k * 4.17, 0, 1, 0.3, 4.1, 4.5); s.box(DARK, k * 4.17, 0, 0.55, 0.34, 4.18, 4.42); s.box(RED, k * 4.2, 0, 2.5, 0.8, 4.95, 5.25);
    for (const x of [3.4, 4.95]) for (const z of [-0.6, 0.6]) s.box(PAINTED, k * x, z, 0.34, 0.5, 4.45, 5);
    roof(s, k * 4.5, 0, 3.3, 3, 5.25, 6.35, { lift: 0.3, long: 1.9, tile: TILE, deep: TILE_DEEP, edge: GOLD, beasts: false });
    for (const z of [-0.6, 0.6]) s.box(PAINTED, k * 3.4, z, 0.36, 0.55, 6.4, 7.1);
  }
  s.box("paint #b8573a", 0, 0, 6.2, 0.42, 5.55, 5.95); s.box("paint #5d86a3", 0, 0, 1.3, 0.46, 5.58, 5.92); s.box(DARK, 0, 0, 6.2, 0.3, 5.95, 6.6); s.box("paint #a9b6b0", 0, 0, 6.2, 0.4, 6.6, 7); s.box(RED, 0, 0, 8.2, 0.9, 7, 7.3);
  roof(s, 0, 0, 10.5, 3.5, 7.3, 8.6, { lift: 0.35, long: 7.4, tile: TILE, deep: TILE_DEEP, edge: GOLD, beasts: false });
  return s;
}

/** The short tunnel behind the gate, where the road goes through a spur of rock. Along z it runs from its east end to its west end. */
function spur() {
  const s = shape(), n = detail.on ? 9 : 4, m = detail.on ? 14 : 8, LONG = 21, rough = (i, j) => 0.6 * sin(i * 2.3 + j * 1.7) + 0.45 * sin(i * 4.9 - j * 2.9 + 1);
  const inner = (i, j) => { const t = (j / m) * PI, k = 1 + 0.05 * rough(i * 9 / n, j * 14 / m); return [5 * cos(t) * k, 5.6 * sin(t) ** 0.7 * k - (j % m ? 0 : 1.5), mix(0, -LONG, i / n)]; };
  const outer = (i, j) => { const t = (j / m) * PI, c = cos(t), bulge = 0.75 + 0.5 * sin(PI * (i + 0.6) / (n + 1.2)), r = rough(i * 9 / n, j * 14 / m); return [(c > 0 ? 8.5 : 14) * c * (0.85 + 0.2 * bulge) + r * 0.6, (c > 0 ? 8.5 : 8.5 + 7 * -c) * sin(t) ** 0.8 * bulge + r * 0.7 - (j % m ? 0 : 4), mix(0.3, -LONG - 0.3, i / n) + 0.5 * r * (i % n ? 0 : 1)]; };
  const MIX = ["stone #7f7e74", "stone #76756b", "stone #84827a"], tone = (i, j) => MIX[(i * 5 + j * 3) % 3], green = (i, j) => (j > m * 0.28 && j < m * 0.78 && (i * 3 + j) % 4 ? ((i + j) % 2 ? "stone #687056" : "stone #6f755f") : tone(i, j));
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { s.quad("stone #66645d", inner(i, j + 1), inner(i + 1, j + 1), inner(i + 1, j), inner(i, j)); s.quad(green(i, j), outer(i, j), outer(i + 1, j), outer(i + 1, j + 1), outer(i, j + 1)); }
  for (let j = 0; j < m; j++) { s.quad(tone(1, j), inner(0, j), outer(0, j), outer(0, j + 1), inner(0, j + 1)); s.quad(tone(2, j), inner(n, j + 1), outer(n, j + 1), outer(n, j), inner(n, j)); }
  return s;
}

/* ------------------------------------------------ Tianfeng Pagoda */
function pagoda() {
  const s = shape(), N = 8, PITCH = 3.7, at = (r, a, y) => [r * cos(a), y, -r * sin(a)], side = (i) => ((i + 0.5) / N) * 2 * PI;
  const ring = (r, y) => Array.from({ length: N }, (_, i) => at(r, side(i), y)); let y = 0.9;
  s.skin("stone #a9a698", [ring(5.6, -4), ring(5.6, 0.5)]); s.skin("stone #b9b6a8", [ring(5, 0.5), ring(5, 0.9)]);
  for (let f = 0; f < 7; f++) {
    const r = 3.95 - f * 0.2, top = y + PITCH, eave = r + 1.45, k = cos(PI / N);
    s.skin("concrete #dcd8ca", [ring(r, y), ring(r, top)]);
    for (let i = 0; i < N; i++) {
      // A door in each side, and a railing in front of it on every floor but the lowest.
      const a = (i / N) * 2 * PI, d = r * k, turn = (u, out1, h) => [cos(a) * (d + out1) - sin(a) * u, h, -sin(a) * (d + out1) - cos(a) * u], face = (m, w, o, lo, hi) => s.quad(m, turn(-w, o, lo), turn(w, o, lo), turn(w, o, hi), turn(-w, o, hi));
      face(RED, 0.48, 0.04, y + 0.12, y + 1.95); if (detail.on) { const c = turn(0, 0.04, y + 1.95); for (let j = 0; j < 6; j++) { const [p, q] = [j, j + 1].map((v) => { const t = (v / 6) * PI; return turn(0.48 * cos(t), 0.04, y + 1.95 + 0.48 * sin(t)); }); s.tri(RED, c, p, q); } face(DARK, 0.03, 0.06, y + 0.12, y + 2.2); }
      if (f) { const [p, q] = [side(i - 1), side(i)], R = r + 0.95; if (detail.on) { for (const h of [0.45, 0.95]) s.bar(RED, at(R, p, y + h), at(R, q, y + h), 0.06); for (let j = 0; j < 5; j++) { const [u, v] = [at(R, p, 0), at(R, q, 0)], t = j / 5; s.box(RED, mix(u[0], v[0], t), mix(u[2], v[2], t), 0.06, 0.06, y, y + 0.95); } } else slab(s, "paint #c9a79c", at(R, p, y), at(R, q, y), 0.1, 0.9); }
      if (detail.on) for (const u of [-0.9, 0, 0.9]) s.bar("concrete #b9b5a6", turn(u * (r / 4), -0.05, top - 0.75), turn(u * (r / 4), 1.1, top - 0.35), 0.2, 0.3);
    }
    const last = f === 6;
    s.skin(RED, [ring(r, top - 0.45), ring(eave - 0.1, top - 0.3)], { cap: false }); s.skin(GOLD, [ring(eave - 0.1, top - 0.3), ring(eave, top - 0.1)], { cap: false });
    if (last) s.skin(TILE, [ring(eave, top - 0.1), ring(eave * 0.66, top + 0.75), ring(eave * 0.3, top + 2), ring(0.35, top + 3.3)]); else { s.skin(TILE, [ring(eave, top - 0.1), ring(r + 0.9, top + 0.02)], { cap: false }); s.skin("concrete #c9c5b6", [ring(r + 1, top - 0.2), ring(r + 1, top + 0.02)]); }
    if (detail.on) for (let i = 0; i < N; i++) { const a = side(i); if (last) { s.bar(TILE_DEEP, at(eave, a, top), at(eave * 0.66, a, top + 0.85), 0.24); s.bar(TILE_DEEP, at(eave * 0.66, a, top + 0.85), at(0.3, a, top + 3.35), 0.24); } else s.bar(TILE_DEEP, at(eave + 0.05, a, top + 0.02), at(r + 0.9, a, top + 0.12), 0.26); }
    y = top;
  }
  turned(s, DARK, 0, 0, [[0.5, y + 3.1], [0.55, y + 3.5], [0.25, y + 3.8], [0.4, y + 4.3], [0.18, y + 4.7], [0.3, y + 5], [0.05, y + 5.8]]); s.box(DARK, 0, 0, 0.07, 0.07, y + 5.7, y + 7.2);
  return s;
}

/* ------------------------------------------------ bridges: their lines as [latitude, longitude, meters above the sea] */
const LINES = {
  buluowan: [[24.17261, 121.57024, 345.8], [24.17316, 121.5699, 348.6], [24.17393, 121.56956, 351], [24.1747, 121.56923, 349]],
  pudu: [[24.18198, 121.4959, 438.8], [24.18127, 121.49631, 433.4]],
};
/** Meters east, up and south from a spot `at` whose ground is `low`, along a line, and the way across it. */
function along(line, at, low) {
  const o = onMap(at), p = line.map(([lat, lon, up]) => { const [x, y] = onMap([lat, lon]); return [x - o[0], up - low, o[1] - y]; }), run = [0]; p.slice(1).forEach((q, i) => run.push(run[i] + hypot(q[0] - p[i][0], q[2] - p[i][2])));
  const spot = (d, m = 0, up = 0) => { let i = 1; while (i < p.length - 1 && run[i] < d) i++; const [a, b] = [p[i - 1], p[i]], l = run[i] - run[i - 1], t = (d - run[i - 1]) / l, side = [-(b[2] - a[2]) / l, (b[0] - a[0]) / l]; return [mix(a[0], b[0], t) + side[0] * m, mix(a[1], b[1], t) + up, mix(a[2], b[2], t) + side[1] * m]; };
  return { spot, long: run.at(-1) };
}
/** A narrow suspension bridge. Its walkway belongs to the map, so this is what stands beside, under and above it. */
function hung(line, at, { towers, tall, wide, foot, head, legs, deep, steel, rail, tower, ropes, foundation = 14 }) {
  const low = heightAt(at), s = shape(), { spot, long } = along(line, at, low), half = wide / 2, [A, B] = towers, n = near((B - A) / ropes), step = detail.on ? 1 : 2;
  const sag = (d) => { const t = (d - A) / (B - A); return mix(mix(tall, tall, t), 2.2, 4 * t * (1 - t)); };
  for (const d of towers) {
    for (const k of [-1, 1]) s.bar(tower, spot(d, k * foot, -foundation), spot(d, k * head, tall), legs * 2);
    for (const h of [0.35, 0.68, 0.97]) { const w = mix(foot, head, (h * tall + foundation) / (tall + foundation)); s.bar(tower, spot(d, -w, tall * h), spot(d, w, tall * h), legs); }
    s.bar(tower, spot(d, -foot, -1.6), spot(d, foot, -1.6), legs * 1.6);
  }
  for (const k of [-1, 1]) {
    const top = (d) => spot(d, k * mix(head, half + 0.1, min(1, 6 * min(d - A, B - d) / (B - A))), sag(d));
    for (let i = 0; i < n; i += step) { const [d, e] = [A + ((B - A) * i) / n, A + ((B - A) * min(n, i + step)) / n]; s.bar("metal #c9ccca", top(d), top(e), 0.16); if (i) s.bar("metal #aeb3b2", spot(d, k * half, 0), top(d), detail.on ? 0.05 : 0.09); }
    for (const [d, e] of [[A, 0], [B, long]]) s.bar("metal #c9ccca", spot(d, k * head, tall), spot(e, k * (half + 0.8), 0), 0.16);
    const m = near(long / (detail.on ? 2.5 : 10));
    for (let i = 0; i < m; i++) { const [d, e] = [(long * i) / m, (long * (i + 1)) / m]; for (const h of detail.on ? [0.3, 0.6, 0.9, 1.2] : []) s.bar(rail, spot(d, k * half, h), spot(e, k * half, h), h > 1 ? 0.09 : 0.04); if (detail.on) s.bar(rail, spot(d, k * half, 0), spot(d, k * half, 1.2), 0.08); else slab(s, rail, spot(d, k * half, 0), spot(e, k * half, 0), 0.1, 1.1); s.bar(steel, spot(d, k * half, -0.3), spot(e, k * half, -0.3), 0.22, 0.4); }
  }
  // The girder under the walkway: one chord in the middle, with slanted bars up to both edges.
  const g = near((B - A) / (detail.on ? 4 : 12));
  for (let i = 0; i < g; i++) { const [d, e] = [A + ((B - A) * i) / g, A + ((B - A) * (i + 1)) / g], mid = (d + e) / 2; s.bar(steel, spot(d, 0, -deep), spot(e, 0, -deep), 0.26); for (const k of [-1, 1]) { s.bar(steel, spot(d, k * half, -0.35), spot(mid, 0, -deep), 0.13); s.bar(steel, spot(mid, 0, -deep), spot(e, k * half, -0.35), 0.13); } }
  return s;
}
/** Zhihui Bridge's two arches over Highway 8, with their hangers and the bars across. The road is the map's own. */
const ZHIHUI = { from: [24.1819, 121.49486], to: [24.18187, 121.49553], rise: 9.5, half: 5.6 };
function arches(at) {
  const low = heightAt(at), ends = [ZHIHUI.from, ZHIHUI.to].map((q) => [...q, ZHIHUI.up]), s = shape(), { spot, long } = along(ends, at, low), n = detail.on ? 20 : 10, up = (t) => ZHIHUI.rise * 4 * t * (1 - t);
  for (const k of [-1, 1]) for (let i = 0; i < n; i++) { const [t, u] = [i / n, (i + 1) / n], x = k * ZHIHUI.half; s.bar(CREAM, spot(long * t, x, up(t)), spot(long * u, x, up(u)), 0.9, 0.8); s.bar(CREAM, spot(long * t, x, -0.3), spot(long * u, x, -0.3), 0.5, 0.9); if (i && i % 2 === 0) s.bar(CREAM, spot(long * t, x, 0), spot(long * t, x, up(t)), 0.26); }
  for (const t of [0.3, 0.4, 0.5, 0.6, 0.7]) s.bar(CREAM, spot(long * t, -ZHIHUI.half, up(t)), spot(long * t, ZHIHUI.half, up(t)), 0.45);
  return s;
}

/* ------------------------------------------------ where everything stands */
const ALONG = { buluowan: along(LINES.buluowan, LINES.buluowan[0], 0).long, pudu: along(LINES.pudu, LINES.pudu[0], 0).long };
// The road's height at Zhihui Bridge, from the map's own deck.
{ const [x, y] = onMap(ZHIHUI.from).map((v) => v * 2), d = read("scene.json").decks.flatMap((e) => Array.from({ length: (e.length - 1) / 3 }, (_, i) => e.slice(1 + i * 3, 4 + i * 3))).sort((a, b) => hypot(a[0] - x, a[1] - y) - hypot(b[0] - x, b[1] - y))[0]; ZHIHUI.up = (hypot(d[0] - x, d[1] - y) < 40 ? d[2] / 2 : heightAt(ZHIHUI.from)) + (hills.low ?? 0); }
const turnTo = (facing) => 180 - facing, shift = ([lat, lon], e, n) => [lat + n / KY, lon + e / KX], ROADSIDE = [24.1555, 121.62163], ARCH = [ROADSIDE[0] - 1.6 / KY, ROADSIDE[1] - 1.9 / KX], MOUTH = [24.155637, 121.621544];
const gateAt = (facing, w, h, x, d) => { const a = (facing * PI) / 180, f = [sin(a), cos(a)], r = [f[1], -f[0]], p = (k) => shift(ARCH, r[0] * x + f[0] * k, r[1] * x + f[1] * k).map((v) => near(v * 1e6) / 1e6); return { width: w, height: h, ends: [p(d), p(-d)] }; };
const MADE = [
  { id: "eternal-spring-shrine", building: "w676607467", name: "Eternal Spring Shrine", at: SHRINE.at, draw: () => lift(shrine(), SHRINE.up - heightAt(SHRINE.at)).turn(turnTo(SHRINE.facing)), terrainFit: true, open: true, notes: "The shrine as it stood before the earthquake of April 2024. It has been closed since then. It stands where OpenStreetMap has the pavilion beside the stream and the trail, about 120 m northwest of the outline that OpenStreetMap calls the shrine. Sizes, heights and colors are estimated from openly licensed photos. The writing over the door isn't drawn." },
  { id: "taroko-arch-gate", building: "n2288158544", name: "Taroko Arch Gate", at: ARCH, draw: () => gate().turn(turnTo(140)), gates: [gateAt(140, 5.6, 5.3, 0, 3)], notes: "Sizes and colors are estimated from openly licensed photos, about 10 m to the top of the roof. The writing on the board and the stone lion beside the gate aren't drawn." },
  { id: "gorge-mouth-tunnel", building: "w219675560", name: "Tunnel at the Taroko Arch Gate", at: MOUTH, partly: true, land: true, draw: () => spur().turn(turnTo(104)), gates: [{ width: 8.6, height: 5, ends: [shift(MOUTH, 2, -0.5), shift(MOUTH, -22.5, 5.6)].map((q) => q.map((v) => near(v * 1e6) / 1e6)) }], notes: "The short tunnel through a spur of rock behind the arch gate. Its line is OpenStreetMap's. The shape of the rock is estimated from openly licensed photos." },
  { id: "buluowan-suspension-bridge", building: "w871528637", name: "Buluowan Suspension Bridge", at: [24.17316, 121.5699], open: true, draw: () => hung(LINES.buluowan, [24.17316, 121.5699], { towers: [ALONG.buluowan * 0.275, ALONG.buluowan * 0.955], tall: 24, wide: 3.2, foot: 2.9, head: 0.9, legs: 0.5, deep: 2.4, steel: "metal #8d9490", rail: "metal #c6cac8", tower: "paint #c9c3a4", ropes: 6, foundation: 26 }), notes: "A recent bridge, drawn as a simple shape. Its line is OpenStreetMap's and its ends lie on the ground there. The height of the towers, about 24 m above the walkway, and all other sizes are estimated from openly licensed photos." },
  { id: "tianfeng-pagoda", building: "w371902909", name: "Tianfeng Pagoda", at: shift([24.1803, 121.4975], -167.4, 10.2), draw: pagoda, notes: "Eight sides and seven floors, as in openly licensed photos. We found no source for the height, so about 34 m to the tip is an estimate from the photos and the width on OpenStreetMap." },
  { id: "pudu-bridge", building: "w238956216", name: "Pudu Bridge", at: LINES.pudu[0].slice(0, 2), open: true, draw: () => hung(LINES.pudu, LINES.pudu[0].slice(0, 2), { towers: [3, ALONG.pudu - 3], tall: 10, wide: 2.8, foot: 1.7, head: 1.5, legs: 0.3, deep: 1.3, steel: "paint #c99f45", rail: "paint #d2a94c", tower: CREAM, ropes: 4, foundation: 8 }), notes: "A simple shape. Its line is OpenStreetMap's. Sizes and colors are estimated from openly licensed photos." },
  { id: "zhihui-bridge", building: "w219675603", name: "Zhihui Bridge", at: ZHIHUI.from, open: true, partly: true, draw: () => arches(ZHIHUI.from), notes: "Only the arches beside the map's own road. Sizes and colors are estimated from openly licensed photos." },
];

const asked = process.argv.slice(2), drafts = mkdtempSync(join(tmpdir(), "taroko-")), size = (s) => [...s.sets.values()].reduce((n, p) => n + p.length / 9, 0);
for (const { draw, ...o } of MADE) {
  if (asked.length && !asked.includes(o.id)) continue;
  const [full, plain] = [true, false].map((on) => { detail.on = on; const s = draw(); detail.on = true; return s; }), files = [full, plain].map((s, i) => { const f = join(drafts, `${o.id}${i}.glb`); writeFileSync(f, glb(s)); return f; });
  console.log(o.id, size(full), size(plain), "triangles");
  await addLandmark(folder, files[0], { ...o, plain: files[1], by: "rajivjc", source: "https://github.com/william-wei-zhu/opencities/blob/main/site/scripts/art/taroko.mjs", license: "MIT" }, console.log);
}
// The waterfall hangs on the map's own ground, from the little bridge down to the river, and people walk on the paving, not on the ground 0.3 m under it.
const scene = read("scene.json"), half = (q) => onMap(q).map((v) => near(v * 2)), up = (h) => near((h - (scene.hills.low ?? 0)) * 20) / 10;
scene.falls = [...(scene.falls ?? []).filter(([n]) => n !== "Changchun Waterfall"), ["Changchun Waterfall", 25, 2, ...[[-0.5, 6.5], [0.2, 12], [0.8, 17], [1.4, 25]].flatMap((q) => half(out(q)))]];
const T = SHRINE.up, strip = (w, ...p) => [w, ...p.flatMap(([x, z, h]) => [...half(out([x, z])), up(h)])];
scene.floors = [strip(4, [-14.5, -5.5, T], [16, -5.5, T]), strip(4, [-14.5, -2, T], [16, -2, T]), strip(3, [-14.5, 1, T], [16, 1, T]), strip(2, [-15.6, 3.6, LEDGE], [-9.6, 3.4, T], [-8.6, 3.4, T]), strip(2.8, [-8.7, 3.6, T], [-8.7, 1, T]), strip(2.4, [-24, 5.6, LEDGE + 0.05], [-9, 6, LEDGE], [-3.5, 6.1, LEDGE], [0.4, 6.1, LEDGE + 0.75], [4.4, 6.1, LEDGE], [8.9, 6.1, LEDGE]), strip(2.9, [8.9, 7, LEDGE], [8.9, 2.5, T], [8.9, 1, T])];
writeFileSync(join(folder, "scene.json"), JSON.stringify(scene));
// No tree grows on the terrace, the trail, the road at the gate or a bridge, before the waterfall, or at the edge of a cliff, where its shadow would hang in the air when the sun is low.
const file = join(folder, "trees.bin"), b = readFileSync(file), trees = new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), ground = groundOf(scene.hills), edge = scene.hills.half - 20, kept = [], low = scene.hills.low ?? 0;
const LANES = [[[out([-20, 0]), out([20, 0])], 13], [[out([0, 0]), out([2, 45])], 24], [TRAIL.map(([x, z]) => out([x, z])), 5], [ROAD.map(([lat, lon]) => [lat, lon]), 8], [LINES.buluowan, 7, 346], [LINES.pudu, 6, 433]].map(([line, wide, under]) => [line.map(onMap), wide, under]);
const distanceTo = (e, n, line) => min(...line.slice(1).map(([x, y], i) => { const [u, v] = line[i], dx = x - u, dy = y - v, t = max(0, min(1, ((e - u) * dx + (n - v) * dy) / (dx * dx + dy * dy))); return hypot(u + dx * t - e, v + dy * t - n); }));
const hangs = (x, z, tall) => {
  if (max(Math.abs(x), Math.abs(z)) > edge) return false;
  const gx = (ground(x + 8, z) - ground(x - 8, z)) / 16, gz = (ground(x, z + 8) - ground(x, z - 8)) / 16, base = ground(x, z);
  return [[-1.03, 0.83], [1.03, 0.83], [-0.13, 0.46]].some(([rx, rz]) => { const k = (tall * 0.65) / max(0.3, 1 - gx * rx - gz * rz), [ox, oz] = [-rx * k, -rz * k]; return base + gx * ox + gz * oz + 0.5 - ground(x + ox, z + oz) > 4; });
};
let lanes = 0, cliffs = 0;
for (let i = 0; i < trees.length; i += 3) {
  const [e, n] = [trees[i] / 2, trees[i + 1] / 2], tall = (trees[i + 2] % 1000) / 10;
  if (LANES.some(([line, wide, under]) => distanceTo(e, n, line) < wide && !(ground(e, -n) + low + tall < under - 3))) lanes++; else if (hangs(e, -n, tall)) cliffs++; else kept.push(trees[i], trees[i + 1], trees[i + 2]);
}
// Small trees and bushes on the slopes beside the shrine, as in the photos. Which ones and where is typical, not surveyed.
const roll = (i, k) => { const v = sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
for (let i = 0; i < 260; i++) {
  const x = -62 + 124 * roll(i, 1), z = -52 + 70 * roll(i, 2); if ((x > -19 && x < 20 && z > -12) || (z > 2 && x < 24 && x > -66)) continue;
  const q = out([x, z]), [e, n] = onMap(q); if (distanceTo(e, n, TRAIL.map(([a, c]) => onMap(out([a, c])))) < 4) continue;
  if (hypot(ground(e + 6, -n) - ground(e - 6, -n), ground(e, 6 - n) - ground(e, -6 - n)) > 12) continue; // On the sheer wall its shadow would be a long streak.
  kept.push(near(e * 2), near(n * 2), 1000 + near(22 + 30 * roll(i, 3)));
}
writeFileSync(file, Buffer.from(new Int16Array(kept).buffer)); const place = read("place.json"); place.counts.trees = kept.length / 3; writeFileSync(join(folder, "place.json"), `${JSON.stringify(place, null, 2)}\n`);
console.log(`${lanes} trees on paths and bridges and ${cliffs} at cliffs taken out, ${kept.length / 3} left`);
