// Landmarks of Mukdahan as light 3D models: Mukdahan Tower, the ordination halls of Wat Si Mongkhon Tai and Wat Si Bun Rueang, the city pillar shrine and Saint Peter's Church.
// All are modern or have no known date, so they are simple shapes in plain colors, and statues are left out. Outlines are from OpenStreetMap and Overture.
// Run after "npm run new", then run "npm run new" again: node site/scripts/art/mukdahan.mjs GITHUB_USERNAME
import { mkdirSync, writeFileSync } from "node:fs";

const by = process.argv[2], models = new URL("../../../places/th/mukdahan/models/", import.meta.url);
if (!by) throw new Error("Give your GitHub username.");
mkdirSync(models, { recursive: true });
const { cos, sin, PI } = Math, deg = (d) => (d * PI) / 180;
const WHITE = "#efede7", STONE = "#cfcabd", CREAM = "#ecdcc0", GOLD = "#c99a35", RED = "#a4372c", TILE = "#b5573a", GLASS = "#64808a", STEEL = "#a9b2b6", DARK = "#33302c";

/** A light model: corners in decimeters east, up and north of a spot, and faces by color. `zero` is the height that its own zero stands for. */
function model([lat, lon], zero = 0) {
  const corners = [], faces = new Map(), of = (color) => faces.get(color) ?? faces.set(color, []).get(color), put = ([e, n], up) => corners.push([e, up - zero, n].map((v) => Math.round(v * 10))) - 1;
  return {
    /** Corners as [east, north, up], counterclockwise as seen from outside. */
    face(points, color) { const p = points.map(([e, n, up]) => put([e, n], up)), f = of(color); for (let i = 1; i + 1 < p.length; i++) f.push(p[0], p[i], p[i + 1]); },
    /** A solid between two rings, counterclockwise from above, with a flat top. */
    solid(low, a, high, b, color, top = color) { const f = of(color), p = low.map((q) => put(q, a)), t = high.map((q) => put(q, b)), n = p.length; for (let i = 0; i < n; i++) { const j = (i + 1) % n; f.push(p[i], p[j], t[j], p[i], t[j], t[i]); } const g = of(top); for (let i = 1; i + 1 < n; i++) g.push(t[0], t[i], t[i + 1]); },
    save(id, name, notes, more = {}) {
      writeFileSync(new URL(`${id}.json`, models), JSON.stringify({ id, name, building: more.building ?? id, by, at: [lat, lon], corners: corners.flatMap((c, i) => c.map((n, k) => n - (corners[i - 1]?.[k] ?? 0))), faces: [...faces].map(([color, list]) => [color, "plain", ...list]), source: "https://www.openstreetmap.org/copyright", license: "ODbL-1.0", near: false, replaces: [], ...more, notes: `Drawn in code by site/scripts/art/mukdahan.mjs. ${notes}` }) + "\n");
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

// Mukdahan Tower, from 1996: a round shaft on a base with nine sides, with a viewing deck and a ball on top.
{
  const m = model([16.526055, 104.733122]);
  const ring = (r, n = 24, turn = 0) => Array.from({ length: n }, (_, i) => [r * cos(deg((i * 360) / n + turn)), r * sin(deg((i * 360) / n + turn))]);
  const drum = (r0, z0, r1, z1, color, n = 24, turn = 0) => m.solid(ring(r0, n, turn), z0, ring(r1, n, turn), z1, color);
  // The outline of the base has its middle 1.4 m west of the shaft.
  const base = (r0, z0, r1, z1, color) => { const at = (r) => ring(r, 9, -10).map(([x, y]) => [x - 1.4, y - 0.7]); m.solid(at(r0), z0, at(r1), z1, color); };
  base(19.6, -1, 19.6, 0.6, STONE); base(17.6, 0.6, 17.6, 3.6, GLASS); base(18.8, 3.6, 18, 5.2, WHITE); base(12.5, 5.2, 12.5, 7.8, GLASS); base(13.5, 7.8, 12.6, 9.2, WHITE);
  drum(3, 9.2, 3, 48.5, CREAM); drum(3, 48.5, 9.2, 52.6, CREAM); drum(9.3, 52.6, 9.3, 53.9, WHITE); drum(8.8, 53.9, 8.8, 56, GLASS); drum(9.2, 56, 8.6, 56.8, WHITE); drum(5.4, 56.8, 5.2, 58, WHITE);
  // The ball.
  const R = 5, mid = 60.5, turns = [-30, -10, 10, 30, 50, 70, 88];
  for (let i = 0; i + 1 < turns.length; i++) drum(R * cos(deg(turns[i])), mid + R * sin(deg(turns[i])), R * cos(deg(turns[i + 1])), mid + R * sin(deg(turns[i + 1])), i < 2 ? GLASS : STEEL);
  m.save("w1453436087", "Mukdahan Tower", `A simple shape, because the tower opened in 1996. It is 65.5 m high, on a base with nine sides and two floors that is about 40 m wide, according to https://en.wikipedia.org/wiki/Mukdahan and https://www.tripniceday.com/en/province/mukdahan. The outlines of the base and the viewing deck are from OpenStreetMap. The other sizes and the colors are estimated from "Mukdahan Haw Kaew.JPG", "View MUKDAHAN - panoramio.jpg" and "View MUKDAHAN - panoramio - JAMRAT.jpg" on Wikimedia Commons. The gate in front of it is left out.`, { replaces: ["w545832142"] });
}

/** A plain temple hall with two roofs, one over the other, and an open porch at the end where `u` grows. */
const hall = (m, at, turn, long, wide, wall, { floor, walls, gable }) => {
  const a = axis(m, at, deg(turn)), L = long / 2, W = wide / 2, P = L - long * 0.2;
  a.box(-L, L, -W, W, -1, floor, STONE);
  a.box(-L + 0.6, P, -W + 0.9, W - 0.9, floor, floor + wall, walls);
  for (const v of [-W + 1.2, -W / 3, W / 3, W - 1.2]) a.box(L - 1.1, L - 0.6, v - 0.25, v + 0.25, floor, floor + wall, WHITE);
  for (const s of [-1, 1]) for (let u = -L + 2.4; u < P - 1; u += 3.2) a.box(u - 0.5, u + 0.5, s > 0 ? W - 0.9 : -W + 0.82, s > 0 ? W - 0.82 : -W + 0.9, floor + 0.8, floor + wall - 0.8, GLASS);
  a.box(P, P + 0.08, -0.9, 0.9, floor, floor + 2.6, RED);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) a.box(P + 1 + i * 0.05, L - 0.8, s > 0 ? W + i * 0.5 : -W - (i + 1) * 0.5, s > 0 ? W + (i + 1) * 0.5 : -W - i * 0.5, -1, floor * (1 - (i + 1) / 5), STONE);
  const eave = floor + wall, rise = W * 0.8;
  a.gable(-L - 0.3, L + 0.3, W + 0.5, eave, eave + rise, TILE, gable);
  a.gable(-L + long * 0.14, L - long * 0.14, (W + 0.5) * 0.78, eave + rise * 0.55, eave + rise * 1.45, TILE, gable);
};

// The ordination hall of Wat Si Mongkhon Tai, which looks toward the Mekong.
{
  const m = model([16.543698, 104.731136]);
  hall(m, [1.7, 3.1], 24.9, 22, 13, 4.2, { floor: 1.6, walls: CREAM, gable: RED });
  m.save("w1452159194", "Wat Si Mongkhon Tai", `The low ordination hall, a simple shape because no page gives the year of the present building. The raised floor, the two roofs, the porch in front and the stairs on its two sides are described at https://th.wikipedia.org/wiki/วัดศรีมงคลใต้. OpenStreetMap has only the temple's grounds, so the hall stands on the Overture outline in the middle of them that lies toward the river, which is a guess. The height of about 13 m and the colors are estimated. The figures in front and all patterns are left out.`);
}

// The ordination hall of Wat Si Bun Rueang.
{
  const m = model([16.535399, 104.732729]);
  hall(m, [19.4, 27.6], 14.4, 19.3, 9, 5, { floor: 1, walls: WHITE, gable: GOLD });
  m.save("w1454653906", "Wat Si Bun Rueang", `The ordination hall, a simple shape because it was built from 1957 to 1966, according to https://www.tripniceday.com/en/place/วัดศรีบุญเรือง-(บ้านใต้). It stands on the Overture outline where OpenStreetMap has the temple's Buddha image. The height of about 11 m, the colors and the end with the porch are guesses. The paintings on its walls are left out.`);
}

// The city pillar shrine, with four equal arms.
{
  const m = model([16.543403, 104.726657]), a = axis(m, [-0.1, -0.1], deg(12)), b = axis(m, [-0.1, -0.1], deg(102));
  for (const x of [a, b]) { x.box(-6.2, 6.2, -2.6, 2.6, -1, 0.7, STONE); x.box(-5.4, 5.4, -2, 2, 0.7, 4.3, WHITE); x.box(5.4, 5.46, -1, 1, 0.7, 3.4, DARK); x.box(-5.46, -5.4, -1, 1, 0.7, 3.4, DARK); x.gable(-6, 6, 2.7, 4.3, 6.6, TILE, WHITE); }
  a.taper(2, 5.4, 1.4, 7.6, WHITE); a.taper(1.4, 7.6, 0.5, 9.4, GOLD); a.taper(0.5, 9.4, 0.06, 11.5, GOLD);
  m.save("w1442313264", "Mukdahan City Pillar Shrine", `A simple shape, because no page gives its year. The outline with four arms is from OpenStreetMap. No open picture of it was found, so the height of about 11.5 m, the roof and the colors are guesses.`);
}

// Saint Peter's Church, a plain wide hall.
{
  const m = model([16.553332, 104.729676]), a = axis(m, [0, 0], deg(4.6));
  a.box(-14.3, 14.3, -9.8, 9.8, -1, 0.4, STONE); a.box(-13.8, 13.8, -9.2, 9.2, 0.4, 6, WHITE);
  for (const s of [-1, 1]) for (const u of [-10.5, -6.3, -2.1, 2.1, 6.3, 10.5]) a.box(u - 0.7, u + 0.7, s > 0 ? 9.2 : -9.28, s > 0 ? 9.28 : -9.2, 1.4, 4.8, GLASS);
  a.gable(-14.3, 14.3, 9.8, 6, 11.5, TILE, WHITE);
  a.box(13.8, 13.88, -1.3, 1.3, 0.4, 3.4, DARK);
  a.box(13.9, 14.1, -0.12, 0.12, 11.4, 13.4, DARK); a.box(13.9, 14.1, -0.7, 0.7, 12.5, 12.74, DARK);
  m.save("w1454401242", "Saint Peter's Church", `A simple shape, because no page gives its year. The outline is from OpenStreetMap. No open picture of it was found, so the height of about 13 m with the cross, the roof, the colors and which end is the front are guesses.`);
}
