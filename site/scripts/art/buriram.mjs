// Landmarks of Buriram as light 3D models: Chang Arena, the main grandstand of Chang International Circuit, the base of the Buddha on Khao Kradong, the city pillar shrine, Buriram Castle and Wat Klang.
// They are simple shapes, because all are recent. Outlines are from OpenStreetMap and Overture. Heights are estimated from openly licensed photos on Wikimedia Commons, named in each file, unless a source is given.
// Run after "npm run new", then run "npm run new" again: node site/scripts/art/buriram.mjs GITHUB_USERNAME
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { groundFrom } from "../../../packages/opencities/src/builder/bridges.mjs";

const by = process.argv[2], models = new URL("../../../places/th/buriram/models/", import.meta.url);
if (!by) throw new Error("Give your GitHub username.");
mkdirSync(models, { recursive: true });
const { cos, sin, PI, SQRT2: Q } = Math, KY = 111320, deg = (d) => (d * PI) / 180;
const NAVY = "#26324a", STEEL = "#8d949c", SEAT = "#2f4f8f", PALE = "#c9ccce", GREY = "#5a5f66", GOLD = "#cf9f2e", WHITE = "#eceae4", CREAM = "#ece3cb", SHADE = "#d3cdbf", ROSE = "#c2a088", STONE = "#a5806a", RUST = "#a4553c", RED = "#8e2f2a", DARK = "#2c2424";

/** A light model: corners in decimeters east, up and north of a spot, and faces by color. `zero` is the height that its own zero stands for. */
function model([lat, lon], zero = 0) {
  const corners = [], faces = new Map(), of = (color) => faces.get(color) ?? faces.set(color, []).get(color), put = ([e, n], up) => corners.push([e, up - zero, n].map((v) => Math.round(v * 10))) - 1;
  return {
    /** Corners as [east, north, up], counterclockwise as seen from outside. */
    face(points, color) { const p = points.map(([e, n, up]) => put([e, n], up)), f = of(color); for (let i = 1; i + 1 < p.length; i++) f.push(p[0], p[i], p[i + 1]); },
    /** A solid between two rings, counterclockwise from above, with a flat top. */
    solid(low, a, high, b, color, top = color) { const f = of(color), p = low.map((q) => put(q, a)), t = high.map((q) => put(q, b)), n = p.length; for (let i = 0; i < n; i++) { const j = (i + 1) % n; f.push(p[i], p[j], t[j], p[i], t[j], t[i]); } const g = of(top); for (let i = 1; i + 1 < n; i++) g.push(t[0], t[i], t[i + 1]); },
    save(id, name, notes, more = {}) {
      writeFileSync(new URL(`${id}.json`, models), JSON.stringify({ id, name, building: more.building ?? id, by, at: [lat, lon], corners: corners.flatMap((c, i) => c.map((n, k) => n - (corners[i - 1]?.[k] ?? 0))), faces: [...faces].map(([color, list]) => [color, "plain", ...list]), source: "https://www.openstreetmap.org/copyright", license: "ODbL-1.0", near: false, replaces: [], ...more, notes: `Drawn in code by site/scripts/art/buriram.mjs. ${notes}` }) + "\n");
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
/** Broad steps going down from `u0` outward to `u1`, between the heights `low` and `high`. */
const steps = (a, u0, u1, w, low, high, color, n = 6) => { for (let i = 0; i < n; i++) { const u = u0 + ((u1 - u0) * (i + 1)) / n; a.box(Math.min(u0, u), Math.max(u0, u), -w, w, low - 1, high - ((high - low) * (i + 0.5)) / n, color); } };
/** A door or window in a wall, as a dark panel in a pointed golden frame. `side` is the wall's place across the axis. */
const windowIn = (a, u, side, z, w, h, frame) => { const s = Math.sign(side), y = (d) => side + s * d, put = (q, r, d, color) => { const p = [a.at(u - q, y(d), z), a.at(u + q, y(d), z), a.at(u + q, y(d), z + r * 0.72), a.at(u, y(d), z + r), a.at(u - q, y(d), z + r * 0.72)]; a.m.face(s > 0 ? p.reverse() : p, color); }; put(w * 0.8, h * 1.25, 0.06, frame); put(w * 0.5, h * 0.85, 0.12, DARK); };
const doorIn = (a, end, v, z, w, h, frame) => { const s = Math.sign(end), put = (q, r, d, color) => { const x = end + s * d, p = [a.at(x, v - q, z), a.at(x, v + q, z), a.at(x, v + q, z + r * 0.72), a.at(x, v, z + r), a.at(x, v - q, z + r * 0.72)]; a.m.face(s > 0 ? p : p.reverse(), color); }; put(w * 0.85, h * 1.35, 0.06, frame); put(w * 0.5, h * 0.85, 0.12, DARK); };

/** A thin beam between two spots, each [east, north, up]. */
const beam = (m, p, q, w, color) => { const x = q[0] - p[0], y = q[1] - p[1], l = Math.hypot(x, y) || 1, s = [(-y / l) * w, (x / l) * w], at = (r, k, up) => [r[0] + s[0] * k, r[1] + s[1] * k, r[2] + up]; for (const [a, b, c, d] of [[[p, -1, -w], [q, -1, -w], [q, -1, w], [p, -1, w]], [[q, 1, -w], [p, 1, -w], [p, 1, w], [q, 1, w]], [[p, -1, w], [q, -1, w], [q, 1, w], [p, 1, w]], [[p, 1, -w], [q, 1, -w], [q, -1, -w], [p, -1, -w]]]) m.face([at(...a), at(...b), at(...c), at(...d)], color); };
/** A closed bank of seats with a sloped top: `near` is low beside the field, `far` high at the back. Each is [v, up]. */
const bank = (a, u0, u1, near, far, seats, wall) => { const s = far[0] > near[0]; const p = [[near[0], -1], [far[0], -1], far, near]; const [n0, n1] = [near[0], far[0]]; const quad = (q, c) => a.m.face((s ? q : q.slice().reverse()).map((r) => a.at(...r)), c); quad([[u0, n0, near[1]], [u1, n0, near[1]], [u1, n1, far[1]], [u0, n1, far[1]]], seats); quad([[u1, n1, -1], [u0, n1, -1], [u0, n1, far[1]], [u1, n1, far[1]]], wall); quad([[u0, n0, -1], [u1, n0, -1], [u1, n0, near[1]], [u0, n0, near[1]]], wall); quad([[u0, n1, -1], [u0, n0, -1], [u0, n0, near[1]], [u0, n1, far[1]]], wall); quad([[u1, n0, -1], [u1, n1, -1], [u1, n1, far[1]], [u1, n0, near[1]]], wall); };

// Chang Arena: four banks of seats around the field, roofs along both sides held by masts, and the dark front in the east. The club's signs and emblem are left out.
{
  const m = model([14.96593, 103.09443]), a = axis(m, [0, 0], deg(92.4));
  // `u` runs north, so `v` runs west.
  bank(a, -56, 56, [40, 2], [68, 14], SEAT, NAVY); bank(a, -56, 56, [-42, 2], [-66, 14], SEAT, NAVY);
  const b = axis(m, [0, 0], deg(2.4)); bank(b, -52, 52, [60, 2], [86, 12], SEAT, NAVY); bank(b, -52, 52, [-61, 2], [-86, 12], SEAT, NAVY);
  // The four open corners, lower than the stands.
  for (const [x, y] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) m.solid([[52 * x, 62 * y], [70 * x, 62 * y], [52 * x, 84 * y]].sort((p, q) => Math.atan2(p[1] - 68 * y, p[0] - 58 * x) - Math.atan2(q[1] - 68 * y, q[0] - 58 * x)), -1, [[52 * x, 62 * y], [70 * x, 62 * y], [52 * x, 84 * y]].sort((p, q) => Math.atan2(p[1] - 68 * y, p[0] - 58 * x) - Math.atan2(q[1] - 68 * y, q[0] - 58 * x)), 10, NAVY, SEAT);
  for (const s of [1, -1]) {
    const v = (d) => s * d, slab = [[v(42), 18], [v(71), 16], [v(71), 16.6], [v(42), 18.6]]; a.prism(s > 0 ? slab : slab.slice().reverse(), -57, 57, PALE, NAVY);
    for (let u = -50; u <= 50.1; u += 20) { const [x, y] = a.flat(u, v(67)); beam(m, [x, y, 24], [...a.flat(u, v(44)), 18.7], 0.22, STEEL); beam(m, [x, y, 24], [...a.flat(u, v(72)), 13], 0.22, STEEL); a.box(u - 0.35, u + 0.35, Math.min(v(66.6), v(67.4)), Math.max(v(66.6), v(67.4)), 12, 24.3, STEEL); }
  }
  // The front, with a taller block in the middle.
  a.box(-46, 46, -73, -66, -1, 14.5, NAVY); a.box(-9, 9, -75, -66, -1, 18, NAVY); a.box(-46.2, 46.2, -73.4, -73, 4.4, 4.9, "#c8662e"); a.box(-6, 6, -75.2, -75, 0, 4, DARK);
  m.save("r8059542", "Chang Arena", `A simple shape, because the stadium is from 2011: the club's signs and emblem are left out. The outline and both roofs are from OpenStreetMap. The heights, about 18 m to the roofs and 24 m to the masts, the dark front and the colors are estimated from "Isan, Mueang Buri Ram District, Buri Ram 31000, Thailand - panoramio.jpg" on Wikimedia Commons, with the outline as the scale.`);
}

// The main grandstand of Chang International Circuit: one long bank of seats under a roof, facing the straight in the north-east.
{
  const m = model([14.95796, 103.08491]), a = axis(m, [-0.1, 0], Math.atan2(-92, 194.9));
  bank(a, -107, 107, [16, 4], [-10, 22], GREY, NAVY); a.box(-107, 107, -16, -10, -1, 25, NAVY, STEEL);
  a.prism([[-16.2, 29.5], [17.5, 31], [17.5, 32], [-16.2, 30.5]], -107.5, 107.5, PALE, NAVY);
  for (let u = -105; u <= 105.1; u += 15) { a.box(u - 0.45, u + 0.45, -14, -13, 24, 30, STEEL); beam(m, a.at(u, -10, 24.5), a.at(u, 12, 30.7), 0.3, STEEL); }
  for (let u = -98; u <= 98.1; u += 14) a.box(u - 2, u + 2, -16.3, -16, 0, 4, DARK);
  m.save("w442694158", "Chang International Circuit", `A simple shape, because the circuit is from 2014. The outline and the height of 32 m are from OpenStreetMap, where both are marked as approximate. The seats, the roof and the colors are estimated from "Isan, Mueang Buri Ram District, Buri Ram 31000, Thailand - panoramio (8).jpg" on Wikimedia Commons.`);
}

// Only the plain base of the Buddha on Khao Kradong. The figure is from 1969, and modern statues are left out.
{
  const m = model([14.94055, 103.09347]), a = axis(m, [0, 0], deg(104.5));
  a.box(-5.5, 5.5, -7, 7, -2, 1.2, WHITE); a.box(-4.8, 4.8, -6.4, 6.4, 1.2, 2.2, CREAM);
  m.save("w735627017", "Khao Kradong Buddha", `Only the plain base. The Buddha on it is from 1969 (https://www.trdnrru.net/databasetrdnrru/detail_landmark.php?l_id=0000000157), so the figure is left out. The spot and the direction are from OpenStreetMap, and the base's length of 14 m from https://mgronline.com/local/detail/9650000035662. Its width, its height of about 2 m and the colors are estimated from "Samet, Mueang Buri Ram District, Buri Ram, Thailand - panoramio.jpg" on Wikimedia Commons.`);
}

/** A Khmer tower in plain steps that curve in toward the top, with notched corners. */
const prang = (m, c, turn, half, low, high, color, ledge) => { const n = 6; for (let i = 0; i < n; i++) { const f = i / n, g = (i + 1) / n, r = half * Math.sqrt(1 - f * f * 0.93), z = low + (high - low) * f, t = low + (high - low) * g, b = axis(m, c, turn), h = t - z; for (const [x, y] of [[1, 0.62], [0.62, 1], [0.84, 0.84]]) { b.box(-r * x, r * x, -r * y, r * y, z, z + h * 0.78, color); b.box(-r * x * 1.05, r * x * 1.05, -r * y * 1.05, r * y * 1.05, z + h * 0.78, t, ledge); } } tower(m, c, 10, 0, [[high - 0.2, half * 0.3, ledge], [high + half * 0.16, half * 0.34, ledge], [high + half * 0.4, 0.05, ledge]]); };

// The city pillar shrine: a rose-colored Khmer tower with a hall in front of it, in the east. The carving and the guardian statues are left out.
{
  const m = model([14.9959, 103.1136]), a = axis(m, [0, 0], deg(15.1)), V = -3.07;
  a.box(-8.6, 13.4, V - 4.9, V + 4.9, -1, 1, ROSE); steps(a, 13.4, 15.6, 1.9, 0, 1, SHADE, 4);
  const s = axis(m, a.flat(0, V), a.turn);
  s.box(-7.4, 2.4, -3.1, 3.1, 1, 6.6, ROSE); s.box(-5.6, 0.6, -4.5, 4.5, 1, 6.2, ROSE); s.box(-6.7, 1.7, -3.9, 3.9, 1, 6.9, ROSE); s.box(-6.9, 1.9, -4.1, 4.1, 6.9, 7.3, STONE);
  prang(m, s.flat(-2.5, 0), a.turn, 4.1, 7.3, 15.2, ROSE, STONE);
  s.box(2, 12.4, -2.7, 2.7, 1, 5.2, ROSE); s.prism([[-3, 5.2], [3, 5.2], [1.9, 7], [0, 8.4], [-1.9, 7]], 2, 12.6, ROSE, STONE);
  const x = axis(m, s.flat(7, 0), a.turn + PI / 2); x.box(-4, 4, -1.8, 1.8, 1, 4.6, ROSE); x.prism([[-2, 4.6], [2, 4.6], [0, 7]], -4.1, 4.1, ROSE, STONE);
  doorIn(s, 12.5, 0, 1, 1.6, 2.9, STONE); for (const e of [4, -4]) doorIn(x, e, 0, 1, 1.4, 2.6, STONE); doorIn(s, -7.4, 0, 1, 1.4, 2.6, STONE);
  m.save("n14372462573", "Buriram City Pillar Shrine", `A simple shape, because the shrine is from 2005: the carving and the guardian statues are left out. The outline is from Overture (Microsoft), and that it is this shrine comes from its spot on OpenStreetMap and from where the photos were taken. The height of about 16 m, the parts and the colors are estimated from "Buriram City pillar shrine - ศาลหลักเมืองบุรีรัมย์ img 01.jpg" and "Buriram City pillar shrine - ศาลหลักเมืองบุรีรัมย์ img 02.jpg" on Wikimedia Commons, with the outline as the scale.`);
}

// Buriram Castle: a recent building after the temple of Phanom Rung. The tower stands over the crossing, with a long hall to the east.
{
  const m = model([14.9658977, 103.0900426]), a = axis(m, [0, 0], deg(22)), K = "#8f7a6c", L = "#7a675b";
  a.box(-11.5, 17, -4.6, 4.6, -1, 0.9, L); a.box(-4.6, 4.6, -9, 9, -1, 0.9, L);
  a.box(-4.4, 4.4, -4.4, 4.4, 0.9, 6.4, K); a.box(-4.7, 4.7, -4.7, 4.7, 6.4, 6.8, L); prang(m, [0, 0], a.turn, 4.3, 6.8, 15.4, K, L);
  const b = axis(m, [0, 0], a.turn + PI / 2);
  for (const [k, u0, u1, w, e, r] of [[a, 4, 15.6, 3.1, 4.6, 7], [a, -10, -4, 2.6, 4.4, 6.6], [b, 4, 8.2, 2.6, 4.4, 6.6], [b, -8.2, -4, 2.6, 4.4, 6.6]]) { k.box(u0, u1, -w, w, 0.9, e, K); k.prism([[-w - 0.3, e], [w + 0.3, e], [w * 0.6, e + (r - e) * 0.7], [0, r], [-w * 0.6, e + (r - e) * 0.7]], u0, u1 + 0.1, L, K); const end = u1 > 4 ? u1 + 0.1 : u0; doorIn(k, end, 0, 0.9, 1.5, 2.6, L); }
  m.save("w564766348", "Buriram Castle", `A simple shape, because the building is recent and no source names its maker. The cross-shaped outline is from OpenStreetMap. The height of about 17 m, the parts and the colors are estimated from "Buriram Castle.jpg" on Wikimedia Commons, which only shows it against the light.`);
}

// The hall of Wat Klang: cream walls under a red roof in three steps, with a porch at both ends. The carving is left out.
{
  const m = model([14.99618, 103.1127]), a = axis(m, [0.4, 0.5], deg(15.6)), Z = 1.4;
  a.box(-18.7, 18.7, -8.4, 8.4, -1, Z, WHITE); a.box(-13.4, 13.4, -5.4, 5.4, Z, 8.4, CREAM);
  for (const e of [-17, 17]) for (const v of [-4.8, -1.8, 1.8, 4.8]) a.box(e - 0.35, e + 0.35, v - 0.35, v + 0.35, Z, 7.4, WHITE);
  for (const s of [5.4, -5.4]) for (let u = -11; u <= 11.1; u += 4.4) windowIn(a, u, s, Z + 1.4, 1.1, 2.4, GOLD); for (const e of [-13.4, 13.4]) for (const v of [-2.4, 2.4]) doorIn(a, e, v, Z, 1.4, 3, GOLD);
  for (const s of [1, -1]) { const p = [[s * 7.8, 6.2], [s * 5, 8.3], [s * 5, 7.9], [s * 7.8, 5.8]]; a.prism(s > 0 ? p : p.slice().reverse(), -15, 15, RUST, RED); }
  a.gable(-18.2, 18.2, 0, 5.8, 7.6, 13.2, RUST, RED, GOLD); a.gable(-14.6, 14.6, 0, 5.6, 8.6, 14.4, RUST, RED, GOLD); a.gable(-11, 11, 0, 5.4, 9.6, 15.6, RUST, RED, GOLD);
  m.save("w678300129", "Wat Klang", `A simple shape, because the hall's age and maker are unknown: the carving is left out. The outline is from OpenStreetMap. The height of about 17 m, the roofs and the colors are estimated from "Wat Klang Buriram 2025.jpg" on Wikimedia Commons, with the outline as the scale.`);
}

// The race track beside the grandstand, which the map builder leaves out because it draws only public roads. A flat ribbon laid on the map's own ground, so run this again if the ground changes.
{
  const LAP = [[14.957509,103.086856],[14.959617,103.082303],[14.959661,103.082256],[14.959717,103.082227],[14.95978,103.082219],[14.959847,103.082223],[14.962161,103.082788],[14.964599,103.083383],[14.964941,103.083466],[14.965251,103.083531],[14.965537,103.08357],[14.965613,103.08358],[14.968345,103.083916],[14.968402,103.083931],[14.968455,103.083954],[14.968505,103.083985],[14.96855,103.084023],[14.96859,103.084067],[14.968622,103.084117],[14.968648,103.084171],[14.968665,103.084228],[14.968675,103.084288],[14.968676,103.084348],[14.968666,103.08442],[14.968644,103.084489],[14.968611,103.084553],[14.968568,103.08461],[14.968516,103.084659],[14.968457,103.084697],[14.968392,103.084725],[14.968324,103.08474],[14.968253,103.084743],[14.968184,103.084733],[14.967833,103.08468],[14.967059,103.084564],[14.965297,103.0843],[14.961875,103.083788],[14.961389,103.083711],[14.961129,103.083683],[14.960938,103.083695],[14.960819,103.083719],[14.96067,103.083781],[14.960534,103.08388],[14.959126,103.085282],[14.958993,103.085416],[14.958947,103.085488],[14.958925,103.08557],[14.958928,103.085656],[14.958956,103.085736],[14.958999,103.085821],[14.959049,103.085885],[14.959125,103.085933],[14.959581,103.086138],[14.959734,103.086169],[14.959812,103.08617],[14.959887,103.086171],[14.960074,103.08614],[14.960231,103.086073],[14.960383,103.085959],[14.960506,103.085795],[14.960904,103.084958],[14.96102,103.084839],[14.961081,103.084805],[14.961139,103.084772],[14.961427,103.084651],[14.961528,103.08464],[14.961625,103.084643],[14.96364,103.084906],[14.964165,103.084975],[14.964225,103.084994],[14.96428,103.085024],[14.96433,103.085063],[14.964372,103.08511],[14.964407,103.085164],[14.964431,103.085224],[14.964446,103.085285],[14.964635,103.086423],[14.964646,103.086574],[14.964628,103.086665],[14.964616,103.086721],[14.964563,103.086831],[14.964486,103.086924],[14.964407,103.086987],[14.964316,103.087032],[14.964176,103.087063],[14.964033,103.087053],[14.963918,103.087011],[14.963816,103.086943],[14.963497,103.086586],[14.963378,103.086482],[14.963314,103.086445],[14.963256,103.086412],[14.963133,103.086364],[14.962981,103.086334],[14.962814,103.086329],[14.962605,103.086352],[14.962437,103.086407],[14.962317,103.086464],[14.962002,103.086666],[14.961857,103.086759],[14.961735,103.086822],[14.961553,103.086872],[14.961381,103.086889],[14.960131,103.086934],[14.95975,103.086967],[14.959626,103.086978],[14.95914,103.087019],[14.958459,103.087061],[14.957737,103.087105],[14.957637,103.087111],[14.957583,103.087097],[14.957536,103.087065],[14.957503,103.087019],[14.957486,103.086963],[14.957489,103.086905],[14.957509,103.086856]];
  const read = (f) => JSON.parse(readFileSync(new URL(`../${f}.json`, models), "utf8")), [cy, cx] = read("place").center, up = groundFrom(read("scene").hills), kx = (lat) => KY * cos(deg(lat));
  const over = ([lat, lon]) => up([(lon - cx) * kx(cy) * 2, (lat - cy) * KY * 2]);
  // A corner every 12 m or so, so the ribbon follows the ground. Meters are counted from the middle of the map here.
  const raw = LAP.slice(0, -1).map(([lat, lon]) => [(lon - cx) * kx(cy), (lat - cy) * KY]), far = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  const mid = raw.flatMap((p, i) => { const q = raw[(i + 1) % raw.length], n = Math.max(1, Math.round(far(p, q) / 12)); return Array.from({ length: n }, (_, k) => [p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n]); });
  const side = mid.map((_, i) => { const a = mid[(i + mid.length - 1) % mid.length], b = mid[(i + 1) % mid.length], l = far(a, b); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }), ground = ([x, y]) => up([x * 2, y * 2]);
  // A model may reach 500 m from its own spot, so the lap is cut into pieces that follow each other.
  const PIECES = 10, cut = (k) => Math.round((k * mid.length) / PIECES);
  for (let k = 0; k < PIECES; k++) {
    const own = Array.from({ length: cut(k + 1) - cut(k) + 1 }, (_, i) => (cut(k) + i) % mid.length);
    // Measured from the piece's lowest spot, because the builder sinks whatever lies below a model's own spot into the ground.
    const spot = mid[own.reduce((l, i) => (ground(mid[i]) < ground(mid[l]) ? i : l))], home = [spot[1] / KY + cy, spot[0] / kx(cy) + cx].map((v) => Math.round(v * 1e6) / 1e6), zero = ground(spot), m = model(home);
    const at = (i, off, lift) => { const p = [mid[i][0] + side[i][0] * off, mid[i][1] + side[i][1] * off]; return [p[0] - spot[0], p[1] - spot[1], Math.max(0, ground(p) - zero) + lift]; };
    for (let n = 0; n + 1 < own.length; n++) for (const [a, b, lift, color] of [[-7, -6, 0.5, WHITE], [-6, 6, 0.5, "#4a4d52"], [6, 7, 0.5, WHITE]]) m.face([at(own[n], a, lift), at(own[n + 1], a, lift), at(own[n + 1], b, lift), at(own[n], b, lift)], color);
    m.save(`circuit-track-${k + 1}`, "Track of Chang International Circuit", `One of ${PIECES} pieces. The line of the lap is from OpenStreetMap. The width of 12 m, the white edges and the colors are estimated, and it lies half a meter over the map's ground so that it stays visible.`, { building: "w400713789", open: true });
  }
}
