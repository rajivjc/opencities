// Landmarks of Surin as light 3D models: the city pillar shrine, Wat Burapharam, the city hall, the founder's monument and the railway station.
// All five are modern or have no known year, so they are simple shapes in plain colors, without figures or patterns.
// Run after "npm run new", then run "npm run new" again: node site/scripts/art/surin.mjs GITHUB_USERNAME
import { mkdirSync, writeFileSync } from "node:fs";

const by = process.argv[2], models = new URL("../../../places/th/surin/models/", import.meta.url);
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
      writeFileSync(new URL(`${id}.json`, models), JSON.stringify({ id, name, building: more.building ?? id, by, at: [lat, lon], corners: corners.flatMap((c, i) => c.map((n, k) => n - (corners[i - 1]?.[k] ?? 0))), faces: [...faces].map(([color, list]) => [color, "plain", ...list]), source: "https://www.openstreetmap.org/copyright", license: "ODbL-1.0", near: false, replaces: [], ...more, notes: `Drawn in code by site/scripts/art/surin.mjs. ${notes}` }) + "\n");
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

/** A Thai hall along the axis, with walls, windows, a porch at the front end and a roof in two steps. */
function hall(a, { length, width, floor, eave, ridge, tile, gable }) {
  const l = length / 2, w = width / 2, rise = ridge - eave;
  a.box(-l, l - 3, -w + 1.6, w - 1.6, floor, eave + 0.6, WHITE);
  for (let u = -l + 2.4; u < l - 4.5; u += 3.4) a.box(u - 0.55, u + 0.55, -w + 1.52, w - 1.52, floor + 1.2, eave - 0.9, DARK);
  a.box(l - 3, l - 2.92, -0.9, 0.9, floor, floor + 3, DARK);
  for (const v of [-w + 1.2, -w / 3, w / 3, w - 1.2]) a.box(l - 0.9, l - 0.3, v - 0.3, v + 0.3, floor, eave + 0.4, WHITE);
  a.gable(-l - 0.6, l + 0.4, w, eave, eave + rise * 0.8, tile, gable); a.gable(-l + 2.6, l - 2.8, w * 0.72, eave + rise * 0.32, ridge, tile, gable);
}

// The city pillar shrine, a red tower in narrowing steps, with a low porch on each side.
{
  const m = model([14.884591, 103.489201]), a = axis(m, [0, 0], deg(-18.2)), t = axis(m, a.flat(-1.2, 0.2), deg(-18.2));
  a.box(-7, 10.8, -7.2, 7, -1, 0.3, STONE);
  t.box(-3.7, 3.7, -3.7, 3.7, 0.3, 7.6, RED);
  // Four porches, the long one to the east.
  a.box(2.5, 9.8, -2, 2.3, 0.3, 3.4, RED); a.gable(2.5, 10.1, 2.7, 3.4, 5.6, PINK, PINK); a.box(9.8, 9.88, -1, 1.2, 0.3, 2.7, DARK);
  a.box(-6, -4.9, -2, 2.3, 0.3, 3.4, RED);
  const side = axis(m, a.flat(-1.2, 0), deg(71.8));
  for (const s of [-1, 1]) { const [u0, u1] = s > 0 ? [3.9, 6.2] : [-6.5, -3.5]; side.box(u0, u1, -2.2, 2.2, 0.3, 3.4, RED); side.gable(u0 - (s > 0 ? 0 : 0.2), u1 + (s > 0 ? 0.2 : 0), 2.6, 3.4, 5.6, PINK, PINK); }
  let low = 7.6;
  for (const [r, h] of [[4, 1.9], [3.5, 1.8], [3, 1.7], [2.5, 1.5], [2, 1.3], [1.6, 1.1]]) { t.box(-r, r, -r, r, low, low + 0.4, PINK); t.taper(r - 0.25, low + 0.4, r - 0.5, low + h, RED); low += h; }
  t.taper(1.05, low, 0.95, low + 1.8, PINK); t.taper(1.15, low + 1.8, 0.7, low + 2.4, PINK); t.taper(0.5, low + 2.4, 0.05, low + 3.1, PINK);
  m.save("w1415663836", "Surin City Pillar Shrine", `A simple shape, because the shrine is modern: it was built in 1968, according to https://www.tatnews.org/2017/03/top-attractions-surin/. The outline is from OpenStreetMap. The height of 20 m, the steps and the colors are estimated from "Surin City Pillar Shrine - Surin.jpg" by JJ Harrison on Wikimedia Commons, CC BY 3.0. The four faces, the figures, the carved arches and all patterns are left out.`);
}

// The ordination hall of Wat Burapharam, on a low terrace, with its front to the east.
{
  const m = model([14.884439, 103.493043]), a = axis(m, [0, 0], deg(-14.8));
  a.box(-17, 17, -11.6, 11.6, -1, 1, STONE); a.box(-14, 14, -7.4, 7.4, 1, 1.6, CREAM);
  hall(a, { length: 26, width: 13, floor: 1.6, eave: 7.6, ridge: 17, tile: TILE, gable: GOLD });
  m.save("n4759247929", "Wat Burapharam", `A simple shape, because no page gives the year of this hall. OpenStreetMap has only a spot for the temple, so the hall stands on the Overture Maps outline beside that spot, which fits its terrace. The height of about 17 m, the roof and the colors are estimated from "Wat Burapharam - Surin.jpg" by JJ Harrison, CC BY 3.0, and "WatBurapharam.jpg", CC0, both on Wikimedia Commons. Which end is the front is a guess. The figures in the gables, the roof ornaments and all patterns are left out.`, { source: "https://docs.overturemaps.org/attribution/" });
}

// The plain base of the monument to the town's founder, on its round platform. The statue is left out.
{
  const m = model([14.87837, 103.4896051]), a = axis(m, [0, 0], deg(-90));
  const ring = (r) => Array.from({ length: 24 }, (_, i) => a.flat(r * cos(deg(i * 15)), r * sin(deg(i * 15))));
  m.solid(ring(7.4), -1, ring(7.4), 0.4, GRAY); m.solid(ring(6.2), 0.4, ring(6), 1.6, WHITE);
  a.box(-2.6, -1.8, -3.5, 3.5, 1.6, 4.5, WHITE); a.box(-2.8, 0.8, -1.5, 1.5, 1.6, 2.6, STONE);
  const p = axis(m, a.flat(-1, 0), deg(-90)); p.taper(1.1, 2.6, 0.75, 4.9, WHITE); p.box(-0.65, 0.65, -0.65, 0.65, 4.9, 5.7, WHITE);
  m.save("n6410547185", "Phraya Surin Phakdi Monument", `Only the plain base, because the statue on it is modern: pages give 1968 or 1985 for it. The place is the spot on OpenStreetMap, inside a roundabout. The height of about 5.7 m and the sizes are estimated from "Monument of Phaya Surin Phakdi Si Narong Changwang - Surin.jpg" by JJ Harrison on Wikimedia Commons, CC BY 3.0, by the statue, which is 2.2 m tall according to https://www.tripniceday.com/en/place/อนุสาวรีย์พระยาสุรินทรภักดีศรีณรงค์จางวาง-(ปุม). The direction it faces is a guess. The statue, the big tusks beside it and the words are left out.`, { open: true });
}

// The city hall, plain blocks around the front court.
{
  const m = model([14.882224, 103.492224]), a = axis(m, [0, 0], deg(-22.5));
  const blocks = [[-46, 14, -25.4, 10.1], [-46, -29, 10.1, 14.5], [14, 36.8, -13.2, 10.1], [24, 36.8, 10.1, 14]];
  for (const [u0, u1, v0, v1] of blocks) {
    a.box(u0, u1, v0, v1, -1, 11, CREAM);
    for (const low of [1.2, 4.8, 8.2]) a.box(u0 + 0.8, u1 - 0.8, v0 - 0.06, v1 + 0.06, low, low + 1.8, GLASS);
  }
  a.box(-46.06, -45.9, -24.6, 13.7, 4.8, 6.6, GLASS); a.box(36.7, 36.86, -12.4, 13.2, 4.8, 6.6, GLASS);
  for (const [u0, u1, v0, v1] of blocks) a.box(u0, u1, v0, v1, 11, 12, WHITE);
  a.box(-7, 3, 10.16, 13.6, 3.6, 4.2, WHITE); for (const u of [-6.6, 2]) a.box(u, u + 0.6, 12.8, 13.4, -1, 3.6, WHITE);
  m.save("w483171858", "Surin City Hall", `A simple shape, because no page gives the year of this building. The outline is from OpenStreetMap. No open picture of it was found, so the three floors, the height of about 12 m, the flat roof, the colors and the side with the door are guesses.`);
}

// The railway station, a long low building with a higher hall in the middle.
{
  const m = model([14.891375, 103.493977]), a = axis(m, [0, 0], deg(-9.5)), h = axis(m, a.flat(1.2, 0), deg(80.5));
  a.box(-20, -9.4, -1, 9.6, -1, 4.2, CREAM); a.box(11.8, 27.8, -1, 9.6, -1, 4.2, CREAM);
  a.box(-9.4, 11.8, -6.4, 9.6, -1, 6.4, WHITE);
  for (const [u0, u1] of [[-19, -10.4], [12.8, 26.8]]) a.box(u0, u1, -1.06, 9.66, 1.2, 3, GLASS);
  a.box(-7.8, 10.2, -6.46, 9.66, 4, 5.6, GLASS); a.box(-2.8, 5.2, -6.5, 9.7, -0.5, 3, DARK);
  const roof = axis(m, a.flat(0, 4.3), deg(-9.5));
  roof.gable(-20.8, -9.4, 6.2, 4.1, 7, BROWN, CREAM); roof.gable(11.8, 28.6, 6.2, 4.1, 7, BROWN, CREAM);
  h.gable(-7.4, 10.6, 11.4, 6.2, 11, BROWN, CREAM);
  m.save("w542167536", "Surin Railway Station", `A simple shape, because no page gives the year of this building. The outline is from OpenStreetMap. No open picture of it was found, so the height of about 11 m, the roofs, the colors and the windows are guesses.`);
}
