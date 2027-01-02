// Landmarks of Kalasin as light 3D models: Wat Klang, the Chao Pho Somphamit shrine, Wat Tai Pho Kham, the Kalasin Museum and Wat Prachaniyom.
// All five are modern or have no known year, so they are simple shapes in plain colors, without figures or patterns.
// Run after "npm run new", then run "npm run new" again: node site/scripts/art/kalasin.mjs GITHUB_USERNAME
import { mkdirSync, writeFileSync } from "node:fs";

const by = process.argv[2], models = new URL("../../../places/th/kalasin/models/", import.meta.url);
if (!by) throw new Error("Give your GitHub username.");
mkdirSync(models, { recursive: true });
const { cos, sin, PI } = Math, deg = (d) => (d * PI) / 180;
const WHITE = "#f1efe9", STONE = "#cfcabd", CREAM = "#e6d9c0", GOLD = "#c99a35", RED = "#b2443a", PINK = "#c79088", TILE = "#b5573a", BROWN = "#7d5a48", GLASS = "#64808a", GRAY = "#a9a8a3", DARK = "#33302c";

/** A light model: corners in decimeters east, up and north of a spot, and faces by color. `zero` is the height that its own zero stands for. */
function model([lat, lon], zero = 0) {
  const corners = [], faces = new Map(), of = (color) => faces.get(color) ?? faces.set(color, []).get(color), put = ([e, n], up) => corners.push([e, up - zero, n].map((v) => Math.round(v * 10))) - 1;
  return {
    /** Corners as [east, north, up], counterclockwise as seen from outside. */
    face(points, color) { const p = points.map(([e, n, up]) => put([e, n], up)), f = of(color); for (let i = 1; i + 1 < p.length; i++) f.push(p[0], p[i], p[i + 1]); },
    /** A solid between two rings, counterclockwise from above, with a flat top. */
    solid(low, a, high, b, color, top = color) { const f = of(color), p = low.map((q) => put(q, a)), t = high.map((q) => put(q, b)), n = p.length; for (let i = 0; i < n; i++) { const j = (i + 1) % n; f.push(p[i], p[j], t[j], p[i], t[j], t[i]); } const g = of(top); for (let i = 1; i + 1 < n; i++) g.push(t[0], t[i], t[i + 1]); },
    save(id, name, notes, more = {}) {
      writeFileSync(new URL(`${id}.json`, models), JSON.stringify({ id, name, building: more.building ?? id, by, at: [lat, lon], corners: corners.flatMap((c, i) => c.map((n, k) => n - (corners[i - 1]?.[k] ?? 0))), faces: [...faces].map(([color, list]) => [color, "plain", ...list]), source: "https://www.openstreetmap.org/copyright", license: "ODbL-1.0", near: false, replaces: [], ...more, notes: `Drawn in code by site/scripts/art/kalasin.mjs. ${notes}` }) + "\n");
      console.log(name, corners.length, "corners", Math.max(...corners.map((c) => c[1])) / 10, "m");
    },
  };
}

/** Things drawn along an axis: `u` runs along it, `v` to its left. */
function axis(m, c, turn) {
  const x = cos(turn), y = sin(turn), at = (u, v, z) => [c[0] + x * u - y * v, c[1] + y * u + x * v, z], flat = (u, v) => at(u, v).slice(0, 2);
  const rect = (u0, u1, v0, v1) => [flat(u0, v0), flat(u1, v0), flat(u1, v1), flat(u0, v1)];
  return {
    at, flat, turn,
    box: (u0, u1, v0, v1, low, high, color, top = color) => m.solid(rect(u0, u1, v0, v1), low, rect(u0, u1, v0, v1), high, color, top),
    /** A square block that draws in toward the top. */
    taper: (r, low, s, high, color) => m.solid(rect(-r, r, -r, r), low, rect(-s, s, -s, s), high, color),
    /** A gabled roof along the axis, with plain ends. */
    gable(u0, u1, w, eave, ridge, tile, wall) { const p = [[-w, eave], [w, eave], [0, ridge]]; for (let i = 0; i < 3; i++) { const a = p[i], b = p[(i + 1) % 3]; m.face([at(u1, ...a), at(u0, ...a), at(u0, ...b), at(u1, ...b)], tile); } m.face(p.map((q) => at(u1, ...q)), wall); m.face(p.map((q) => at(u0, ...q)).reverse(), wall); },
  };
}

/** A Thai hall along the axis, with walls, windows, a porch at the front end and a roof in two or three steps. */
function hall(a, { length, width, floor, eave, ridge, tile, gable, third }) {
  const l = length / 2, w = width / 2, rise = ridge - eave;
  a.box(-l, l - 3, -w + 1.6, w - 1.6, floor, eave + 0.6, WHITE);
  for (let u = -l + 2.4; u < l - 4.5; u += 3.4) a.box(u - 0.55, u + 0.55, -w + 1.52, w - 1.52, floor + 1.2, eave - 0.9, DARK);
  a.box(l - 3, l - 2.92, -0.9, 0.9, floor, floor + 3, DARK);
  for (const v of [-w + 1.2, -w / 3, w / 3, w - 1.2]) a.box(l - 0.9, l - 0.3, v - 0.3, v + 0.3, floor, eave + 0.4, WHITE);
  if (third) a.gable(-l + 5.4, l - 5.6, w * 0.6, eave + rise * 0.5, ridge + rise * 0.12, tile, gable);
  a.gable(-l - 0.6, l + 0.4, w, eave, eave + rise * 0.8, tile, gable); a.gable(-l + 2.6, l - 2.8, w * 0.72, eave + rise * 0.32, ridge, tile, gable);
}

const NO_PICTURE = "No open picture of it was found, so the height, the roof, the colors and which end is the front are guesses.";

// The ordination hall of Wat Klang, on a low terrace, with a roof in three steps.
{
  const m = model([16.435136, 103.502371]), a = axis(m, [0, 0], deg(-103.3));
  a.box(-15.9, 15.9, -7.5, 7.5, -1, 1, STONE);
  hall(a, { length: 28, width: 13, floor: 1, eave: 7, ridge: 14.6, tile: TILE, gable: GOLD, third: true });
  m.save("n12466188801", "Wat Klang", `A simple shape, because the hall was made larger after 1937 (https://www.lovethailand.org/travel/en/40-Kalasin/2874-Wat-Klang.html). It stands on the Overture Maps outline around the temple's spot on OpenStreetMap. It has three roof steps (https://so06.tci-thaijo.org/index.php/prij/article/view/281058). The height is about 15 m. ${NO_PICTURE} All figures and carvings are left out.`, { source: "https://docs.overturemaps.org/attribution/" });
}

// The shrine of the town's founder, a small open pavilion.
{
  const m = model([16.435026, 103.499459]), a = axis(m, [0, 0], 0), square = (r) => [[-r, -r], [r, -r], [r, r], [-r, r]].map((p) => a.flat(...p));
  a.box(-3.5, 3.5, -3.6, 3.6, -1, 0.6, STONE); a.box(-2.2, 2.2, -2.2, 2.2, 0.6, 3.9, WHITE); a.box(-0.8, 0.8, -2.26, 2.26, 0.6, 2.9, DARK);
  for (const u of [-3, 3]) for (const v of [-3, 3]) a.box(u - 0.2, u + 0.2, v - 0.2, v + 0.2, 0.6, 3.6, WHITE);
  m.solid(square(3.7), 3.6, square(1.6), 5.2, TILE); m.solid(square(1.9), 5.2, square(0.1), 7.4, TILE);
  m.save("w1444649565", "Chao Pho Somphamit Shrine", `A simple shape, because no page gives the year of this building. The outline is from OpenStreetMap. The height is about 7 m. ${NO_PICTURE}`);
}

// The hall of Wat Tai Pho Kham.
{
  const m = model([16.432552, 103.501218]), a = axis(m, [0, 0], deg(5));
  a.box(-11.4, 11.4, -7.5, 7.5, -1, 0.8, STONE);
  hall(a, { length: 21, width: 12.4, floor: 0.8, eave: 6, ridge: 12.8, tile: TILE, gable: CREAM });
  m.save("w546444754", "Wat Tai Pho Kham", `A simple shape, because no page gives the year of this hall. The outline is from OpenStreetMap. The height is about 13 m. ${NO_PICTURE}`);
}

// The museum in the old provincial hall, a long building with three wings.
{
  const m = model([16.432378, 103.506867]), a = axis(m, [0, 0], deg(-11.2));
  const parts = [[-38.1, -28.2, -13.4, 12.2], [-28.2, 28.2, -7.4, 8.4], [-6.4, 8.1, -13.7, 13.8], [28.7, 39.1, -14.7, 13.5]];
  for (const [u0, u1, v0, v1] of parts) {
    a.box(u0, u1, v0, v1, -1, 8, CREAM);
    for (const low of [1.3, 4.9]) { a.box(u0 + 0.8, u1 - 0.8, v0 - 0.06, v1 + 0.06, low, low + 1.8, GLASS); a.box(u0 - 0.06, u1 + 0.06, v0 + 0.8, v1 - 0.8, low, low + 1.8, GLASS); }
  }
  a.gable(-38.6, 39.6, 8.6, 8, 11.6, BROWN, CREAM);
  for (const [u0, u1, v0, v1] of [parts[0], parts[2], parts[3]]) axis(m, a.flat((u0 + u1) / 2, 0), deg(78.8)).gable(v0 - 0.6, v1 + 0.6, (u1 - u0) / 2 + 0.6, 8, 12, BROWN, CREAM);
  m.save("w1532728389", "Kalasin Museum", `A simple shape, because no page gives the year of this building, which was the provincial hall. The outline is from OpenStreetMap. The two floors and the height of about 12 m are guesses too. ${NO_PICTURE}`);
}

// The hall of Wat Prachaniyom.
{
  const m = model([16.44178, 103.52166]), a = axis(m, [0, 0], deg(-8.5));
  a.box(-11.8, 11.8, -6, 6, -1, 1, STONE);
  hall(a, { length: 21.6, width: 10.6, floor: 1, eave: 6.4, ridge: 13.4, tile: TILE, gable: GOLD });
  m.save("w822802208", "Wat Prachaniyom", `A simple shape, because no page gives the year of this hall. The outline is from OpenStreetMap. The height is about 13 m. ${NO_PICTURE}`);
}
