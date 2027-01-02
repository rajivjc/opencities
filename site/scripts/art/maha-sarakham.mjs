// Landmarks of Maha Sarakham as light 3D models: the great golden chedi and the large hall of Wat Pa Wang Nam Yen, the museum of Wat Mahachai, the city pillar shrine and the city museum.
// All five are modern or have no known year, so they are simple shapes in plain colors, without figures or patterns.
// Run after "npm run new", then run "npm run new" again: node site/scripts/art/maha-sarakham.mjs GITHUB_USERNAME
import { mkdirSync, writeFileSync } from "node:fs";

const by = process.argv[2], models = new URL("../../../places/th/maha-sarakham/models/", import.meta.url);
if (!by) throw new Error("Give your GitHub username.");
mkdirSync(models, { recursive: true });
const { cos, sin, PI } = Math, deg = (d) => (d * PI) / 180;
const WHITE = "#f1efe9", STONE = "#cfcabd", CREAM = "#e6d9c0", GOLD = "#c99a35", TILE = "#b5573a", BROWN = "#7d5a48", GLASS = "#64808a", DARK = "#33302c";

/** A light model: corners in decimeters east, up and north of a spot, and faces by color. `zero` is the height that its own zero stands for. */
function model([lat, lon], zero = 0) {
  const corners = [], faces = new Map(), of = (color) => faces.get(color) ?? faces.set(color, []).get(color), put = ([e, n], up) => corners.push([e, up - zero, n].map((v) => Math.round(v * 10))) - 1;
  return {
    /** Corners as [east, north, up], counterclockwise as seen from outside. */
    face(points, color) { const p = points.map(([e, n, up]) => put([e, n], up)), f = of(color); for (let i = 1; i + 1 < p.length; i++) f.push(p[0], p[i], p[i + 1]); },
    /** A solid between two rings, counterclockwise from above, with a flat top. */
    solid(low, a, high, b, color, top = color) { const f = of(color), p = low.map((q) => put(q, a)), t = high.map((q) => put(q, b)), n = p.length; for (let i = 0; i < n; i++) { const j = (i + 1) % n; f.push(p[i], p[j], t[j], p[i], t[j], t[i]); } const g = of(top); for (let i = 1; i + 1 < n; i++) g.push(t[0], t[i], t[i + 1]); },
    save(id, name, notes, more = {}) {
      writeFileSync(new URL(`${id}.json`, models), JSON.stringify({ id, name, building: more.building ?? id, by, at: [lat, lon], corners: corners.flatMap((c, i) => c.map((n, k) => n - (corners[i - 1]?.[k] ?? 0))), faces: [...faces].map(([color, list]) => [color, "plain", ...list]), source: "https://www.openstreetmap.org/copyright", license: "ODbL-1.0", near: false, replaces: [], ...more, notes: `Drawn in code by site/scripts/art/maha-sarakham.mjs. ${notes}` }) + "\n");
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
    /** A gabled roof along the axis, with plain ends. */
    gable(u0, u1, w, eave, ridge, tile, wall) { const p = [[-w, eave], [w, eave], [0, ridge]]; for (let i = 0; i < 3; i++) { const a = p[i], b = p[(i + 1) % 3]; m.face([at(u1, ...a), at(u0, ...a), at(u0, ...b), at(u1, ...b)], tile); } m.face(p.map((q) => at(u1, ...q)), wall); m.face(p.map((q) => at(u0, ...q)).reverse(), wall); },
  };
}

const NO_PICTURE = "No open picture of it was found, so the height, the roof and the colors are guesses.";

// The great golden chedi: a stepped base, a drum, a bell and a ringed spire, all as plain shapes.
{
  const m = model([16.20404, 103.304895]), a = axis(m, [0, 0], 0);
  const round = (r) => Array.from({ length: 16 }, (_, i) => a.flat(r * Math.cos((i * Math.PI) / 8), r * Math.sin((i * Math.PI) / 8)));
  const steps = [[21, -1], [21, 2.6], [18.6, 2.6], [18.6, 7.6], [15.4, 7.6], [15.4, 11], [11.6, 14.6], [10.6, 15.4], [10.4, 23], [10.8, 24.2], [8.2, 28.6], [7.6, 32.6], [5.6, 35.6], [2.8, 37], [2.6, 38.2], [3.6, 39.4], [0.7, 54.6], [0.5, 57.4], [0.1, 60]];
  for (let i = 1; i < steps.length; i++) { const [r0, z0] = steps[i - 1], [r1, z1] = steps[i]; if (z1 > z0) m.solid(round(r0), z0, round(r1), z1, GOLD); }
  m.save("w657294990", "Maha Chedi Si Maha Sarakham", `A simple shape, because it became a temple only in 2012, according to https://mgronline.com/travel/detail/9660000066313. The outline is from OpenStreetMap. The steps and the bell follow https://commons.wikimedia.org/wiki/File:วัดป่าวังนํ้าเย็น.jpg by Wiraphat Raksat, CC BY 4.0. The height of about 60 m is estimated from that photo. The small chedis around it, the figures and the patterns are left out.`);
}

// The large hall of the same temple, open at the sides.
{
  const m = model([16.202373, 103.303976]), a = axis(m, [0, 0], deg(82.6));
  a.box(-37, 37, -17.5, 17.5, -1, 0.8, STONE);
  for (let u = -33; u <= 33; u += 11) for (const v of [-16, -8, 8, 16]) a.box(u - 0.5, u + 0.5, v - 0.5, v + 0.5, 0.8, 6.4, BROWN);
  a.gable(-37, 37, 18, 6, 12.4, TILE, BROWN); a.gable(-27, 27, 11, 10.2, 16, TILE, BROWN);
  m.save("w1441625211", "Wat Pa Wang Nam Yen", `A simple shape, because it became a temple only in 2012, according to https://mgronline.com/travel/detail/9660000066313. The outline is from OpenStreetMap. The same page tells of a very large wooden hall on 112 posts. This is the temple's largest outline, so it is drawn as that hall. The height is about 16 m. ${NO_PICTURE}`);
}

// The museum of Wat Mahachai.
{
  const m = model([16.184407, 103.306805]), a = axis(m, [0, 0], deg(-2.5));
  a.box(-9.2, 9.2, -6.5, 6.5, -1, 7.4, CREAM);
  for (const low of [1.3, 4.7]) { a.box(-8.4, 8.4, -6.56, 6.56, low, low + 1.7, GLASS); a.box(-9.26, 9.26, -5.7, 5.7, low, low + 1.7, GLASS); }
  a.gable(-9.9, 9.9, 7.2, 7.4, 11, TILE, CREAM);
  m.save("w657117959", "Wat Mahachai Museum", `A simple shape, because no page gives the year of this building. The outline is from OpenStreetMap. The two floors and the height of about 11 m are guesses. ${NO_PICTURE}`);
}

// The city pillar shrine, a small pavilion.
{
  const m = model([16.189193, 103.29759]), a = axis(m, [0, 0], deg(-38)), square = (r) => [[-r, -r], [r, -r], [r, r], [-r, r]].map((p) => a.flat(...p));
  a.box(-2.9, 2.9, -2.7, 2.7, -1, 0.8, STONE); a.box(-1.9, 1.9, -1.9, 1.9, 0.8, 4, WHITE);
  a.box(-0.7, 0.7, -1.96, 1.96, 0.8, 3, DARK); a.box(-1.96, 1.96, -0.7, 0.7, 0.8, 3, DARK);
  m.solid(square(2.8), 4, square(1.4), 5.6, TILE); m.solid(square(1.5), 5.6, square(0.5), 7, TILE); m.solid(square(0.5), 7, square(0.05), 9.4, GOLD);
  m.save("w1437131664", "Maha Sarakham City Pillar Shrine", `A simple shape, because no page gives the year of this building. The outline is from OpenStreetMap. The height is about 9 m. ${NO_PICTURE}`);
}

// The city museum in the park, three wings around a yard.
{
  const m = model([16.200839, 103.290479]), a = axis(m, [0, 0], deg(6.1));
  const parts = [[-9.1, 9.8, 6.4, 17.6], [-9.1, 2.3, -9.1, 6.4], [-9.1, 9.1, -17.7, -9.1]];
  for (const [u0, u1, v0, v1] of parts) {
    a.box(u0, u1, v0, v1, -1, 5, CREAM);
    a.box(u0 + 0.8, u1 - 0.8, v0 - 0.06, v1 + 0.06, 1.2, 3.4, GLASS); a.box(u0 - 0.06, u1 + 0.06, v0 + 0.8, v1 - 0.8, 1.2, 3.4, GLASS);
  }
  for (const [u0, u1, v0, v1] of [parts[0], parts[2]]) axis(m, a.flat(0, (v0 + v1) / 2), deg(6.1)).gable(u0 - 0.6, u1 + 0.6, (v1 - v0) / 2 + 0.6, 5, 8.6, TILE, CREAM);
  axis(m, a.flat(-3.4, 0), deg(96.1)).gable(-9.4, 6.8, 6.2, 5, 8, TILE, CREAM);
  m.save("w670652797", "Maha Sarakham City Museum", `A simple shape, because the museum is modern: it opened in 2003, according to https://rinac.msu.ac.th/wp-content/uploads/2023/10/2023-10-06-ข้อมูลเส้นทางการเรียนรู้-มหาสารคาม-DNA-ไทยEng.pdf. The outline is from OpenStreetMap. The height is about 9 m. ${NO_PICTURE}`);
}
