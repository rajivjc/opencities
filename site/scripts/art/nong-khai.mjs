// Landmarks of Nong Khai as light 3D models: the First Thai-Lao Friendship Bridge, Wat Pho Chai, Phra That La Nong, Wat Hai Sok and the pavilion of Sala Kaeo Ku.
// Lines and outlines are from OpenStreetMap and Overture. The bridge's spans are published, and most heights are estimated from openly licensed photos on Wikimedia Commons, named in each file.
// Run after "npm run new", then run "npm run new" again: node site/scripts/art/nong-khai.mjs GITHUB_USERNAME
import { mkdirSync, writeFileSync } from "node:fs";

const by = process.argv[2], models = new URL("../../../places/th/nong-khai/models/", import.meta.url);
if (!by) throw new Error("Give your GitHub username.");
mkdirSync(models, { recursive: true });
const { cos, sin, PI, SQRT2: Q } = Math, KY = 111320, deg = (d) => (d * PI) / 180;
const WHITE = "#eceae4", CREAM = "#ebe4cf", SHADE = "#d3d0c8", GOLD = "#cf9f2e", BRIGHT = "#e3ba48", RED = "#98402f", TILE = "#8b4735", EDGE = "#5b6259", STONE = "#a89a86", CONCRETE = "#bab6ac", STEEL = "#a9afb1", DARK = "#5a3b32";

/** A light model: corners in decimeters east, up and north of a spot, and faces by color. `zero` is the height that its own zero stands for. */
function model([lat, lon], zero = 0) {
  const corners = [], faces = new Map(), of = (color) => faces.get(color) ?? faces.set(color, []).get(color), put = ([e, n], up) => corners.push([e, up - zero, n].map((v) => Math.round(v * 10))) - 1;
  return {
    /** Corners as [east, north, up], counterclockwise as seen from outside. */
    face(points, color) { const p = points.map(([e, n, up]) => put([e, n], up)), f = of(color); for (let i = 1; i + 1 < p.length; i++) f.push(p[0], p[i], p[i + 1]); },
    /** A solid between two rings, counterclockwise from above, with a flat top. */
    solid(low, a, high, b, color, top = color) { const f = of(color), p = low.map((q) => put(q, a)), t = high.map((q) => put(q, b)), n = p.length; for (let i = 0; i < n; i++) { const j = (i + 1) % n; f.push(p[i], p[j], t[j], p[i], t[j], t[i]); } const g = of(top); for (let i = 1; i + 1 < n; i++) g.push(t[0], t[i], t[i + 1]); },
    save(id, name, notes, more = {}) {
      writeFileSync(new URL(`${id}.json`, models), JSON.stringify({ id, name, building: more.building ?? id, by, at: [lat, lon], corners: corners.flatMap((c, i) => c.map((n, k) => n - (corners[i - 1]?.[k] ?? 0))), faces: [...faces].map(([color, list]) => [color, "plain", ...list]), source: "https://www.openstreetmap.org/copyright", license: "ODbL-1.0", near: false, replaces: [], ...more, notes: `Drawn in code by site/scripts/art/nong-khai.mjs. ${notes}` }) + "\n");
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
    /** A plain gabled roof along the axis. */
    gable: (u0, u1, v, w, eave, ridge, tile, wall) => a.prism([[v - w, eave], [v + w, eave], [v, ridge]], u0, u1, tile, wall),
  };
  return a;
}
/** Broad steps going down from `u0` outward to `u1`, between the heights `low` and `high`. */
const steps = (a, u0, u1, w, low, high, color, n = 6) => { for (let i = 0; i < n; i++) { const u = u0 + ((u1 - u0) * (i + 1)) / n; a.box(Math.min(u0, u), Math.max(u0, u), -w, w, low - 1, high - ((high - low) * (i + 0.5)) / n, color); } };

// The First Thai-Lao Friendship Bridge: seven spans of a girder that is deeper over the piers, with shorter spans on both banks.
// A model may reach 500 m from its own spot, so the two halves are two models. Each brings its part of the road, whose highest point is the model's zero.
for (const half of ["north", "south"]) {
  // The middle of the bridge's outline at its two ends, from north to south.
  const A = [17.885424, 102.714266], B = [17.874826, 102.715984], KX = KY * cos(deg(17.88));
  const go = [(B[1] - A[1]) * KX, (B[0] - A[0]) * KY], long = Math.hypot(...go), side = half === "south", mid = side ? 0.75 : 0.25, m = model([A[0] + (B[0] - A[0]) * mid, A[1] + (B[1] - A[1]) * mid], 24), a = axis(m, [0, 0], Math.atan2(go[1], go[0]));
  // `s` runs in meters from the bridge's north end. 70 + 5 x 105 + 70 m cross the river.
  const FROM = 10, TO = FROM + 1174, MAIN = 242, PIERS = [70, 175, 280, 385, 490, 595].map((d) => MAIN + d), END = MAIN + 665, CUT = PIERS[2] + 52.5, mine = (s) => (side ? s > CUT : s < CUT), TOP = 24, LOW = 6.3;
  const road = (s) => LOW + (TOP - LOW) * Math.max(0, 1 - ((s - long / 2) / (long / 2)) ** 2), north = Array.from({ length: 7 }, (_, i) => FROM + ((MAIN - FROM) * i) / 7), south = Array.from({ length: 8 }, (_, i) => END + ((TO - END) * (i + 1)) / 8);
  const deep = (s) => { const near = Math.min(...PIERS.map((p) => Math.abs(p - s))); return 2.7 + 3.4 * Math.max(0, 1 - near / 50) ** 2; };
  const cuts = [...new Set([...north, ...south, MAIN, END, ...PIERS, ...Array.from({ length: 44 }, (_, i) => MAIN + (665 * i) / 44).map((s) => Math.round(s * 10) / 10), CUT])].sort((x, y) => x - y).filter((s, i, all) => !i || s - all[i - 1] > 1).filter((s) => (side ? s >= CUT : s <= CUT));
  /** A beam that follows the road: its sides across, and its top and bottom under or over the road. */
  const beam = (v0, v1, top, under, color, w0 = v0, w1 = v1) => { for (let i = 0; i + 1 < cuts.length; i++) { const [s, t] = [cuts[i], cuts[i + 1]], p = (x, v, h) => a.at(x - long * mid, v, road(x) + h), f = (x) => (typeof under === "function" ? under(x) : under);
    m.face([p(s, v0, top), p(t, v0, top), p(t, v1, top), p(s, v1, top)], color); m.face([p(s, w1, f(s)), p(t, w1, f(t)), p(t, w0, f(t)), p(s, w0, f(s))], color); m.face([p(s, w0, f(s)), p(t, w0, f(t)), p(t, v0, top), p(s, v0, top)], color); m.face([p(t, w1, f(t)), p(s, w1, f(s)), p(s, v1, top), p(t, v1, top)], color); } };
  beam(-6.2, 6.2, -0.12, -0.6, CONCRETE); beam(-3.6, 3.6, -0.6, (s) => -deep(s), CONCRETE, -2.8, 2.8);
  for (const s of [1, -1]) { const q = (x, y) => (s > 0 ? [x, y] : [-y, -x]); beam(...q(4.75, 6.2), 0.12, -0.1, SHADE); beam(...q(4.55, 4.85), 0.85, -0.1, SHADE); beam(...q(6.05, 6.15), 1.25, 1.12, STEEL); beam(...q(6.07, 6.13), 0.75, 0.69, STEEL); }
  for (let s = FROM + 4; s < TO; s += 12) if (mine(s)) for (const v of [-6.1, 6.1]) a.box(s - 0.06 - long * mid, s + 0.06 - long * mid, v - 0.06, v + 0.06, road(s), road(s) + 1.2, STEEL);
  for (const s of [...north.slice(1), MAIN, END, ...south.slice(0, -1)].filter(mine)) { const u = s - long * mid, h = road(s) - 2.7; a.box(u - 0.8, u + 0.8, -2.2, 2.2, -3, h, CONCRETE); a.box(u - 1, u + 1, -3, 3, h - 1, h, CONCRETE); }
  for (const s of PIERS.filter(mine)) { const u = s - long * mid; a.box(u - 1.5, u + 1.5, -2.8, 2.8, -3, road(s) - 6.1, CONCRETE); a.box(u - 4, u + 4, -5.5, 5.5, -3, 1.2, SHADE); }
  const spot = (s) => [A[0] + ((B[0] - A[0]) * s) / long, A[1] + ((B[1] - A[1]) * s) / long].map((v) => Math.round(v * 1e6) / 1e6);
  m.save(`friendship-bridge-${half}`, "First Thai–Lao Friendship Bridge", `The line is from OpenStreetMap. The 1,174 m length and the river spans of 70, five times 105 and 70 m are from Wikipedia's list of bridges in Thailand, and the lanes and footpaths from its page on the bridge. The road's height (24 m at most), the girder's depth, the piers and the shorter spans are estimated from "Thai–Lao Friendship Bridge - panoramio (1).jpg" and "Thai-Lao Friendship Bridge.jpg" on Wikimedia Commons.`, { building: "w1356957975", partly: true, open: true, road: { height: TOP, width: 13, ends: [spot(side ? CUT : FROM), spot(side ? TO : CUT)], along: Array.from({ length: 21 }, (_, i) => { const s = side ? CUT + ((long - CUT) * i) / 20 : (CUT * i) / 20; return [...spot(s), Math.round(road(s) * 100) / 100]; }) } });
}

// Wat Pho Chai: a simple shape of the hall of Luang Pho Phra Sai, shaped like a cross, high on its terrace, with steps in front and behind. The hall is from the 1970s, so its doors, windows and roof decorations are left out. Please keep it plain.
{
  const m = model([17.88493, 102.757237]), a = axis(m, [0, 0], deg(15.8)), b = axis(m, a.flat(-1.7, -0.3), a.turn + PI / 2), Z = 2.8;
  a.box(-19.1, 25.6, -8.4, 8.4, -2, Z, CREAM, SHADE); a.box(-9.3, 6, -17.4, 16.8, -2, Z, CREAM, SHADE); steps(a, 25.5, 32, 6, 0, Z, "#9dbcae"); steps(a, -19, -25.5, 6, 0, Z, "#9dbcae");
  a.box(-14.5, 21, -6.2, 6.2, Z, 11.4, CREAM); b.box(-15.2, 15.2, -5.8, 5.8, Z, 10.2, CREAM);
  for (const [u, s] of [[24.6, 1], [-18.1, -1]]) { for (const v of [-7, -3.4, 3.4, 7]) a.box(u - 0.5, u + 0.5, v - 0.5, v + 0.5, Z, 11.6, CREAM); }
  // Three roofs, each shorter and higher than the one below.
  for (const [k, far, w, e, r] of [[a, [-19.4, 26], 8.9, 10.6, 16.8], [a, [-15.4, 21.8], 7.2, 12.8, 18.6], [a, [-11, 17], 5.6, 14.7, 20.2], [b, [-17.6, 17.6], 8, 9.6, 14.6], [b, [-14, 14], 6.3, 11.6, 16.2], [b, [-10.4, 10.4], 4.8, 13.3, 17.6]]) k.gable(far[0], far[1], 0, w, e, r, RED, "#7e8a78");
  m.save("w334828560", "Wat Pho Chai", `A simple shape, because the hall is from the 1970s and its design may still be protected: the doors, windows and roof decorations are left out. The outline is from OpenStreetMap. The roofs, the height of about 20 m, the steps and the colors are estimated from "Phra Aram Luang Wat Pho Chai - panoramio.jpg", "Phra Aram Luang Wat Pho Chai, West Side - panoramio.jpg" and "Wat Pho Chai 6.jpg" on Wikimedia Commons, with the outline as the scale.`);
}
// The slender white chedi in front of it, on a terrace with a balustrade.
{
  const m = model([17.885001, 102.757614]), T = deg(15.8), a = axis(m, [0, 0], T); a.box(-5.9, 5.9, -5.9, 5.9, -2, 1, SHADE); for (const s of [1, -1]) { a.box(-5.9, 5.9, s * 5.75 - 0.15, s * 5.75 + 0.15, 1, 1.8, WHITE); a.box(s * 5.75 - 0.15, s * 5.75 + 0.15, -5.9, 5.9, 1, 1.8, WHITE); }
  for (const s of [1, -1]) for (const t of [1, -1]) tower(m, a.flat(s * 5.7, t * 5.7), 8, 0, [[1.6, 0.4, GOLD], [2.1, 0.45, GOLD], [2.8, 0.05, GOLD]]);
  tower(m, [0, 0], 4, T, [[0.9, 2.6 * Q, WHITE], [2, 2.4 * Q, "#d98f24"], [3.4, 1.9 * Q, WHITE], [4, 2 * Q, WHITE], [4.1, 1.5 * Q, WHITE], [5.6, 1.35 * Q, GOLD], [5.9, 1.55 * Q, WHITE], [6, 1.15 * Q, WHITE], [7, 1 * Q, GOLD], [7.3, 1.1 * Q, WHITE], [7.4, 0.75 * Q, WHITE], [9.4, 0.5 * Q, GOLD], [9.7, 0.6 * Q, WHITE], [9.8, 0.4 * Q, WHITE], [11.8, 0.16 * Q, GOLD], [12.2, 0.4, GOLD], [14, 0.03, GOLD]]);
  m.save("w1415097352", "Chedi of Wat Pho Chai", `The outline is from OpenStreetMap. That it is the chedi on its square terrace is our best reading of the photos. The height of about 14 m and the colors are estimated from "Wat Pho Chai 6.jpg" and "Wat Pho Chai , Nongkhai - panoramio.jpg" on Wikimedia Commons.`);
}

// Phra That La Nong: a simple shape of the white chedi on the bank, a copy from 2005 of the one that sank in the Mekong. Its porches, windows and moldings are left out.
{
  const m = model([17.89925, 102.76901]), a = axis(m, [0, 0], deg(225)), Z = 6.4;
  a.box(-11.4, 11.4, -11.4, 11.4, -2, Z, STONE, SHADE); steps(a, 11.3, 20.5, 2.5, 0, Z, "#9a9a96", 10);
  a.box(-7.45, 7.45, -7.45, 7.45, Z, 11.8, "#b9a994"); tower(m, [0, 0], 4, a.turn, [[11.7, 7.6 * Q, WHITE], [13, 7.6 * Q, WHITE], [13.01, 5.2 * Q, WHITE], [14.4, 4.2 * Q, WHITE], [15.8, 3 * Q, WHITE], [23.1, 1.3 * Q, GOLD], [24.6, 0.75 * Q, BRIGHT], [27.6, 0.12 * Q, BRIGHT], [28.5, 0.02, BRIGHT]]);
  m.save("w1415105526", "Phra That La Nong", `A simple shape, because the chedi is a copy from 2005 and its design may still be protected: the porches, windows and moldings are left out. The outline and the height of 28.5 m, with the terrace, are from OpenStreetMap. The town gives 10 x 10 m and 15 m (https://nongkhaimunicipality.go.th/travel/detail/22/data.html), which fits the white part above the lower floor. The terrace, the steps and the colors are estimated from "Phra That Lanong.jpg" and "พระธาตุหล้าหนอง - panoramio.jpg" on Wikimedia Commons.`);
}

// Wat Hai Sok: a simple shape of the tall narrow hall by the river, with its porch toward the east. No date was found for the hall, so it counts as modern. Please keep it plain.
{
  const m = model([17.883344, 102.742982]), a = axis(m, [0, 0], deg(14.4)), Z = 1.2;
  a.box(-10.9, 10.9, -4.8, 4.8, -2, Z, "#b4673f", SHADE); steps(a, 10.8, 13, 2.4, 0, Z, SHADE, 4); a.box(-10.3, 6.6, -3.9, 3.9, Z, 8.4, CREAM);
  for (const v of [-3.9, -1.5, 1.5, 3.9]) a.box(9.7, 10.5, v - 0.4, v + 0.4, Z, 8.6, WHITE);
  for (const [u0, u1, w, e, r] of [[-11.2, 11.4, 5.5, 7, 12.4], [-8.4, 8.2, 4.4, 9, 13.8], [-5, 4.8, 3.4, 10.6, 14.9]]) a.gable(u0, u1, 0, w, e, r, TILE, "#b9653a");
  m.save("w334828614", "Wat Hai Sok", `A simple shape, because no date was found for the hall and its design may still be protected: the doors, windows and roof decorations are left out. The outline is from OpenStreetMap. The roofs, the height of about 15 m and the colors are estimated from "Wat Hai Sok, Nong Khai.jpg" and "Wat Hai Sok - panoramio.jpg" on Wikimedia Commons, with the outline as the scale.`);
}

// A simple shape of the white pavilion of Sala Kaeo Ku: three plain floors and five domes. Its design and the sculptures around it are by an artist who died in 1996 and may still be protected, so the sculptures, windows and columns are left out.
{
  const m = model([17.887604, 102.782377]), a = axis(m, [0, 0], deg(27)); a.box(-12.8, 12.8, -11.5, 11.5, -2, 0.5, SHADE);
  for (let i = 0; i < 3; i++) { const z = 0.5 + i * 4; a.box(-10.6, 10.6, -9.4, 9.4, z, z + 4, WHITE); a.box(-12.5, 12.5, -11.2, 11.2, z + 3.5, z + 4, SHADE, WHITE); }
  const dome = (c, z, r) => tower(m, c, 12, 0, [[z - 0.2, r, WHITE], [z + r * 0.5, r * 0.95, WHITE], [z + r * 0.9, r * 0.65, WHITE], [z + r * 1.15, r * 0.2, GOLD], [z + r * 1.9, 0.03, GOLD]]);
  a.box(-4.6, 4.6, -4.6, 4.6, 12.4, 14.2, WHITE, SHADE); dome([0, 0], 14.2, 3.6); for (const u of [-9, 9]) for (const v of [-7.8, 7.8]) dome(a.flat(u, v), 12.5, 2.2);
  m.save("n919885420", "Sala Kaeo Ku", `A simple shape of the park's white pavilion. The outline joins two from Overture, and which house it is comes from where "Sala Keoku 3.jpg" was taken. The floors, the domes, the height of about 21 m and the colors are estimated from that photo and "Entrance of Sala Keoku.jpg" on Wikimedia Commons. The windows, the columns and all of the park's sculptures are left out, because they may still be protected by copyright.`);
}
