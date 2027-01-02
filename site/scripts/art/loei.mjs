// Landmarks of Loei as light 3D models: the city pillar shrine, the hall of Wat Si Sutthawat, the suspension bridge of Kut Pong, the viewpoint on Phu Bo Bit and the Loei Palace Hotel.
// All are simple shapes in plain colors, because they are recent or have no known date. Carving, figures and painted patterns are left out. Outlines are from OpenStreetMap. Heights are estimated from the photos named in each file, unless a source is given.
// Run after "npm run new", then run "npm run new" again: node site/scripts/art/loei.mjs GITHUB_USERNAME
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { groundFrom } from "../../../packages/opencities/src/builder/bridges.mjs";

const by = process.argv[2], models = new URL("../../../places/th/loei/models/", import.meta.url);
if (!by) throw new Error("Give your GitHub username.");
mkdirSync(models, { recursive: true });
const { cos, sin, PI } = Math, KY = 111320, deg = (d) => (d * PI) / 180;
const WHITE = "#eceae4", CREAM = "#ece0b8", GOLD = "#cf9f2e", RED = "#b03a32", MAROON = "#8b3a3a", ROSE = "#d9a79c", TILE = "#8a7264", GREEN = "#3f5a4e", DECK = "#8d7f6d", STEEL = "#8d949c", GLASS = "#5f7078", DARK = "#2c2424";

/** A light model: corners in decimeters east, up and north of a spot, and faces by color. `zero` is the height that its own zero stands for. */
function model([lat, lon], zero = 0) {
  const corners = [], faces = new Map(), of = (color) => faces.get(color) ?? faces.set(color, []).get(color), put = ([e, n], up) => corners.push([e, up - zero, n].map((v) => Math.round(v * 10))) - 1;
  return {
    /** Corners as [east, north, up], counterclockwise as seen from outside. */
    face(points, color) { const p = points.map(([e, n, up]) => put([e, n], up)), f = of(color); for (let i = 1; i + 1 < p.length; i++) f.push(p[0], p[i], p[i + 1]); },
    /** A solid between two rings, counterclockwise from above, with a flat top. */
    solid(low, a, high, b, color, top = color) { const f = of(color), p = low.map((q) => put(q, a)), t = high.map((q) => put(q, b)), n = p.length; for (let i = 0; i < n; i++) { const j = (i + 1) % n; f.push(p[i], p[j], t[j], p[i], t[j], t[i]); } const g = of(top); for (let i = 1; i + 1 < n; i++) g.push(t[0], t[i], t[i + 1]); },
    save(id, name, notes, more = {}) {
      writeFileSync(new URL(`${id}.json`, models), JSON.stringify({ id, name, building: more.building ?? id, by, at: [lat, lon], corners: corners.flatMap((c, i) => c.map((n, k) => n - (corners[i - 1]?.[k] ?? 0))), faces: [...faces].map(([color, list]) => [color, "plain", ...list]), source: "https://www.openstreetmap.org/copyright", license: "ODbL-1.0", near: false, replaces: [], ...more, notes: `Drawn in code by site/scripts/art/loei.mjs. ${notes}` }) + "\n");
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
/** A thin beam between two spots, each [east, north, up]. */
const beam = (m, p, q, w, color) => { const x = q[0] - p[0], y = q[1] - p[1], l = Math.hypot(x, y) || 1, s = [(-y / l) * w, (x / l) * w], at = (r, k, up) => [r[0] + s[0] * k, r[1] + s[1] * k, r[2] + up]; for (const [a, b, c, d] of [[[p, -1, -w], [q, -1, -w], [q, -1, w], [p, -1, w]], [[q, 1, -w], [p, 1, -w], [p, 1, w], [q, 1, w]], [[p, -1, w], [q, -1, w], [q, 1, w], [p, 1, w]], [[p, 1, -w], [q, 1, -w], [q, -1, -w], [p, -1, -w]]]) m.face([at(...a), at(...b), at(...c), at(...d)], color); };

// The city pillar shrine: a small cross-shaped hall under stepped tiers and a tall spire, with the porch in the north. The low shrine of Chao Pho Kut Pong stands beside it in the west.
{
  const m = model([17.486625, 101.728856]), T = deg(6.2), a = axis(m, [-0.2, -1.4], T), b = axis(m, [-0.2, -1.4], T + PI / 2);
  a.box(-5.4, 5.4, -5.4, 5.6, -1, 0.7, ROSE);
  a.box(-3.6, 3.6, -3.6, 3.6, 0.7, 6.4, CREAM);
  for (const [k, u0, u1] of [[b, -4.8, 5.4], [a, -4.8, 4.8]]) { k.box(u0, u1, -2.2, 2.2, 0.7, 4.3, CREAM); k.gable(u0 - 0.2, u1 + 0.2, 2.7, 4.3, 7.2, RED, GOLD); }
  b.box(5.3, 5.46, -0.9, 0.9, 0.7, 3.2, DARK);
  for (const [r, z, h] of [[3.9, 6.4, 0.5], [3.2, 7.7, 0.45], [2.5, 8.9, 0.4]]) { a.taper(r, z, r - 0.3, z + h, RED); a.taper(r - 0.6, z + h, r - 0.75, z + 1.3, CREAM); }
  a.taper(1.6, 10.1, 1, 10.7, GOLD); a.taper(0.95, 10.7, 0.4, 13, GOLD); a.taper(0.4, 13, 0.04, 15, GOLD);
  const c = axis(m, [-7.4, -3.7], T + PI / 2); c.box(-4.6, 4.2, -2, 1.7, -1, 3.4, ROSE); c.gable(-4.8, 4.4, 2.3, 3.4, 4.8, TILE, RED);
  m.save("w1427324009", "City Pillar Shrine Loei", `A simple shape, because the shrine was finished or restored in 1982: the carved gables, the animal figures and the paintings are left out. The outline is from OpenStreetMap, and which part of it is the pillar's hall and which is the low shrine beside it is our best reading. The tiers, the height of about 15 m and the colors are estimated from the photo at https://travel.trueid.net/detail/knD3X7gx1pOb, with the outline as the scale.`);
}

// The ordination hall of Wat Si Sutthawat: white columns all around under a dark red roof in three steps.
{
  const m = model([17.500426, 101.733229]), a = axis(m, [0, 0], deg(-4.4)), Z = 1.3;
  a.box(-13.2, 13.2, -7.3, 7.3, -1, Z, WHITE); a.box(-10, 10, -4.4, 4.4, Z, 8.4, WHITE);
  for (let u = -12; u <= 12.1; u += 3) for (const v of [-6.4, 6.4]) a.box(u - 0.35, u + 0.35, v - 0.35, v + 0.35, Z, 6.1, WHITE);
  for (const u of [-12, 12]) for (const v of [-3.6, -1.2, 1.2, 3.6]) a.box(u - 0.35, u + 0.35, v - 0.35, v + 0.35, Z, 7.6, WHITE);
  for (const s of [1, -1]) { for (let u = -7.5; u <= 7.6; u += 3) a.box(u - 0.55, u + 0.55, s > 0 ? 4.4 : -4.46, s > 0 ? 4.46 : -4.4, Z + 1.2, Z + 3.8, DARK); m.face((s > 0 ? [[-13, 7.2, 6], [-13, 4.3, 8.4], [13, 4.3, 8.4], [13, 7.2, 6]] : [[13, -7.2, 6], [13, -4.3, 8.4], [-13, -4.3, 8.4], [-13, -7.2, 6]]).map((p) => a.at(...p)).reverse(), MAROON); m.face((s > 0 ? [[-13, 7.2, 6], [-13, 4.3, 8.4], [13, 4.3, 8.4], [13, 7.2, 6]] : [[13, -7.2, 6], [13, -4.3, 8.4], [-13, -4.3, 8.4], [-13, -7.2, 6]]).map((p) => a.at(...p)), MAROON); }
  for (const e of [-1, 1]) a.box(e > 0 ? 10 : -10.06, e > 0 ? 10.06 : -10, -0.9, 0.9, Z, Z + 3.4, DARK);
  a.gable(-13, 13, 5, 7.6, 12.6, MAROON, GOLD); a.gable(-10.4, 10.4, 5, 8.6, 13.8, MAROON, GOLD); a.gable(-7.6, 7.6, 5, 9.6, 15, MAROON, GOLD);
  m.save("w664823500", "Wat Si Sutthawat", `A simple shape, because today's hall has no known date: the carving, the golden roof edges and the figures are left out. The outline is from OpenStreetMap. The columns, the roof in three steps, the height of about 15 m and the colors are estimated from the photo at https://www.dhammathai.org/watthai/dbview.php?No=158, with the outline as the scale.`);
}

// The suspension bridge of Kut Pong: two white frames with the footway hung between them over the Loei River.
{
  const read = (f) => JSON.parse(readFileSync(new URL(`../${f}.json`, models), "utf8")), [cy, cx] = read("place").center, up = groundFrom(read("scene").hills), over = (lat, lon) => up([(lon - cx) * KY * cos(deg(cy)) * 2, (lat - cy) * KY * 2]);
  const E = [17.485312, 101.732541], W = [17.485315, 101.732102], mid = [17.485313, 101.732322], low = over(...mid), road = Math.max(over(...E), over(...W)) - low + 0.4;
  console.log("banks", over(...W) - low, over(...E) - low);
  const m = model(mid), a = axis(m, [0, 0], 0), H = 23.3, P = 17, D = Math.max(road, 3), top = D + 5.6;
  a.box(-H, H, -0.9, 0.9, D - 0.35, D, DECK);
  for (const v of [-0.95, 0.95]) { for (const z of [0.55, 1.1]) beam(m, [-H, v, D + z], [H, v, D + z], 0.05, GREEN); for (let u = -H; u <= H + 0.1; u += H / 10) beam(m, [u, v, D], [u + 0.02, v, D + 1.1], 0.05, GREEN); }
  for (const s of [-1, 1]) {
    for (const v of [-1.5, 1.5]) a.box(s * P - 0.35, s * P + 0.35, v - 0.3, v + 0.3, -2, top, WHITE);
    for (const z of [D - 0.9, D + 2.6, D + 4.1, top - 0.45]) a.box(s * P - 0.3, s * P + 0.3, -1.5, 1.5, z, z + 0.45, WHITE);
    for (const v of [-1.3, 1.3]) beam(m, [s * P, v, top], [s * (H + 0.5), v, D + 0.4], 0.07, DARK);
  }
  // Steps down to the lower bank in the west.
  for (let i = 0; i < 8; i++) a.box(-H - 0.5 * (i + 1), -H - 0.5 * i, -0.9, 0.9, -1, D * (1 - (i + 1) / 9), WHITE);
  const sag = (u) => D + 1.3 + (top - D - 1.3) * (u / P) ** 2;
  for (const v of [-1.3, 1.3]) for (let i = -8; i < 8; i++) { const u = (i * P) / 8, w = ((i + 1) * P) / 8; beam(m, [u, v, sag(u)], [w, v, sag(w)], 0.07, DARK); if (i > -8) beam(m, [u, v, D], [u + 0.02, v, sag(u)], 0.03, DARK); }
  m.save("w106747230", "Kut Pong Suspension Bridge", `A simple shape. The line is from OpenStreetMap, where the bridge is 47 m long. A news report from the town's inspection in 2013 says it was then about 23 years old, hangs on double cables and is only for walking (https://mgronline.com/local/detail/9560000051106). The frames, their height of about 5.5 m over the footway and the colors are estimated from the photos there.`, { open: true });
}

// The viewpoint on Phu Bo Bit: a plain deck with a railing, on the summit.
{
  const m = model([17.4857, 101.75653]), a = axis(m, [0, 0], 0), Z = 1.6;
  a.box(-6, 6, -4, 4, Z - 0.3, Z, DECK); for (const u of [-5.7, -1.9, 1.9, 5.7]) for (const v of [-3.7, 0, 3.7]) a.box(u - 0.15, u + 0.15, v - 0.15, v + 0.15, -4, Z - 0.3, STEEL);
  for (const [p, q] of [[[-6, -4], [6, -4]], [[6, -4], [6, 4]], [[6, 4], [-6, 4]], [[-6, 4], [-6, -4]]]) { for (const z of [0.6, 1.1]) beam(m, [...p, Z + z], [...q, Z + z], 0.05, STEEL); for (let i = 0; i < 6; i++) { const u = p[0] + ((q[0] - p[0]) * i) / 6, v = p[1] + ((q[1] - p[1]) * i) / 6; beam(m, [u, v, Z], [u + 0.02, v, Z + 1.1], 0.05, STEEL); } }
  m.save("n13977151453", "Phu Bo Bit", `A plain deck that marks the viewpoint on the summit. The spot is from OpenStreetMap. That there is a terrace to look out from is from https://www.sanook.com/travel/1434209/. No open photo shows it, so its size and its height of about 3 m with the railing are only our estimate.`, { open: true });
}

// The Loei Palace Hotel: one long block that bends with the river, with a row of windows on each floor.
{
  const RING = [[-36.1, 22.1], [-41.4, 7.5], [-31.8, 3], [-19.2, -7.3], [-7.3, -14.1], [8.7, -18.1], [22.9, -18.7], [31.5, -22.1], [38.3, -4.4], [28.6, -1], [24.6, 4.1], [11.5, 12.1], [-5, 17.8], [-25.5, 18.9]];
  const m = model([17.484495, 101.734496]), F = 3.3, N = 7;
  const flatTop = (z, color) => { // The bent roof, cut into pieces that each have no dents.
    for (const [p, q, r, s] of [[0, 1, 2, 13], [13, 2, 3, 12], [12, 3, 4, 11], [11, 4, 5, 10], [10, 5, 6, 9], [9, 6, 7, 8]]) m.face([p, q, r, s].map((i) => [...RING[i], z]), color); };
  const wall = (low, high, color) => RING.forEach((p, i) => { const q = RING[(i + 1) % RING.length]; m.face([[...p, low], [...q, low], [...q, high], [...p, high]], color); });
  for (let f = 0; f < N; f++) { const z = f * F; wall(f ? z : -1, z + 1, WHITE); wall(z + 1, z + 2.5, GLASS); wall(z + 2.5, z + F, WHITE); }
  wall(N * F, N * F + 0.9, WHITE); flatTop(N * F + 0.9, STEEL);
  m.save("w106751937", "Loei Palace Hotel", `A simple shape. The outline is from OpenStreetMap. Seven floors are listed by hotel directories, and the height of about 24 m counts 3.3 m for each. No open photo shows it well, so the windows and the colors are our estimate.`);
}
