// Landmarks of Roi Et as light 3D models: Roi Et Tower, the pavilion in Bueng Phalan Chai, the city pillar shrine, the base of the standing Buddha with the hall of Wat Burapha Phiram, and the old hall of Wat Klang Ming Mueang.
// Recent and undated ones are simple shapes in plain colors, and modern statues are left out. Outlines are from OpenStreetMap and Overture.
// Run after "npm run new", then run "npm run new" again: node site/scripts/art/roi-et.mjs GITHUB_USERNAME
import { mkdirSync, writeFileSync } from "node:fs";

const by = process.argv[2], models = new URL("../../../places/th/roi-et/models/", import.meta.url);
if (!by) throw new Error("Give your GitHub username.");
mkdirSync(models, { recursive: true });
const { cos, sin, PI } = Math, KY = 111320, deg = (d) => (d * PI) / 180;
const WHITE = "#eceae4", CREAM = "#ece0b8", GOLD = "#cf9f2e", AMBER = "#c9973a", RED = "#a8402f", BRICK = "#8a4f45", PINK = "#ead3cb", BROWN = "#7a3b2e", SHAFT = "#55524e", GLASS = "#5f7078", DARK = "#2c2424";

/** A light model: corners in decimeters east, up and north of a spot, and faces by color. `zero` is the height that its own zero stands for. */
function model([lat, lon], zero = 0) {
  const corners = [], faces = new Map(), of = (color) => faces.get(color) ?? faces.set(color, []).get(color), put = ([e, n], up) => corners.push([e, up - zero, n].map((v) => Math.round(v * 10))) - 1;
  return {
    /** Corners as [east, north, up], counterclockwise as seen from outside. */
    face(points, color) { const p = points.map(([e, n, up]) => put([e, n], up)), f = of(color); for (let i = 1; i + 1 < p.length; i++) f.push(p[0], p[i], p[i + 1]); },
    /** A solid between two rings, counterclockwise from above, with a flat top. */
    solid(low, a, high, b, color, top = color) { const f = of(color), p = low.map((q) => put(q, a)), t = high.map((q) => put(q, b)), n = p.length; for (let i = 0; i < n; i++) { const j = (i + 1) % n; f.push(p[i], p[j], t[j], p[i], t[j], t[i]); } const g = of(top); for (let i = 1; i + 1 < n; i++) g.push(t[0], t[i], t[i + 1]); },
    save(id, name, notes, more = {}) {
      writeFileSync(new URL(`${id}.json`, models), JSON.stringify({ id, name, building: more.building ?? id, by, at: [lat, lon], corners: corners.flatMap((c, i) => c.map((n, k) => n - (corners[i - 1]?.[k] ?? 0))), faces: [...faces].map(([color, list]) => [color, "plain", ...list]), source: "https://www.openstreetmap.org/copyright", license: "ODbL-1.0", near: false, replaces: [], ...more, notes: `Drawn in code by site/scripts/art/roi-et.mjs. ${notes}` }) + "\n");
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


// Roi Et Tower: a dark round shaft with a plain gold side and a gold and glass head, on a low base in two steps.
{
  const m = model([16.05466, 103.65243]), C = [1, -0.7], arc = (r, from, to, n) => Array.from({ length: n + 1 }, (_, i) => { const t = deg(from + ((to - from) * i) / n); return [C[0] + r * cos(t), C[1] + r * sin(t)]; });
  const round = (r, low, s, high, color, top = color, n = 24) => m.solid(arc(r, 0, 360 - 360 / n, n - 1), low, arc(s, 0, 360 - 360 / n, n - 1), high, color, top);
  const low = [[-24.1, -13.6], [-14.3, -25.8], [13.2, -26.3], [23.1, -18.2], [24.7, 11], [16.2, 21.4], [-12, 22.3], [-21.9, 14.7]], mid = [[-17.9, -7.3], [-6.7, -19.6], [5.9, -19.9], [18.5, -9], [19.2, 3.9], [8.9, 17], [-4.6, 17.7], [-16.8, 6.9]];
  m.solid(low, -1, low, 6.5, BRICK, CREAM); m.solid(mid, 6.5, mid, 12.5, BRICK, CREAM);
  round(8.3, 12.5, 8.3, 66, SHAFT);
  const side = arc(9.3, 120, 290, 14); m.solid(side, 12.5, side, 66, AMBER);
  round(9.3, 66, 9.3, 73, AMBER);
  for (let i = 0; i < 5; i++) { round(9, 73 + i * 4.2, 9, 75.7 + i * 4.2, GLASS); round(9.3, 75.7 + i * 4.2, 9.3, 77.2 + i * 4.2, AMBER); }
  round(5.6, 94, 5.2, 97.5, SHAFT); round(5.2, 97.5, 3.4, 100, SHAFT); round(3.4, 100, 0.6, 101, SHAFT);
  m.save("w1457584646", "Roi Et Tower", `A simple shape, because the tower is from 2020: its bundle of golden pipes is one plain side. The outlines and the height of 101 m are from OpenStreetMap, and https://thailex.info/THAILEX/THAILEXENG/LEXICON/VIDEO%20DESCRIPTION%20-%20Roi%20Et%20Tower%20City%20Views.htm gives the same height. The parts and the colors are estimated from "หอโหวตและบึงพลาญชัย (cropped).jpg" on Wikimedia Commons, with the height as the scale.`, { replaces: ["w1457584644", "w1457584645"] });
}

// The pavilion in the lake, at the end of a white footbridge.
{
  const m = model([16.05743, 103.6525]), ring = (r) => Array.from({ length: 8 }, (_, i) => [-0.3 + r * cos(deg(i * 45 + 22.5)), r * sin(deg(i * 45 + 22.5))]);
  m.solid(ring(5.9), -1, ring(5.9), 1, WHITE);
  for (const [x, y] of ring(4.8)) m.solid([[x - 0.18, y - 0.18], [x + 0.18, y - 0.18], [x + 0.18, y + 0.18], [x - 0.18, y + 0.18]], 1, [[x - 0.18, y - 0.18], [x + 0.18, y - 0.18], [x + 0.18, y + 0.18], [x - 0.18, y + 0.18]], 4, WHITE);
  m.solid(ring(6), 3.9, ring(3), 5.3, RED); m.solid(ring(2.6), 5.3, ring(2.6), 6, WHITE); m.solid(ring(3.3), 6, ring(0.1), 7.6, RED);
  const line = [[-0.5, -5.4], [4.3, -19.5], [7.6, -27], [10.6, -38.8]];
  for (let i = 0; i < 3; i++) { const p = line[i], q = line[i + 1], a = axis(m, p, Math.atan2(q[1] - p[1], q[0] - p[0])), L = Math.hypot(q[0] - p[0], q[1] - p[1]); a.box(-0.3, L + 0.3, -1.3, 1.3, 0.5, 1, WHITE); for (const v of [-1.25, 1.25]) beam(m, [...a.flat(0, v), 1.9], [...a.flat(L, v), 1.9], 0.07, WHITE); }
  m.save("n6709449586", "Bueng Phalan Chai", `The pavilion in the lake, as a simple shape, because it has no known date. The spot and the footbridge are from OpenStreetMap. The roofs, the height of about 7 m and the colors are estimated from "หอโหวตและบึงพลาญชัย.jpg" on Wikimedia Commons.`, { open: true });
}

// The city pillar shrine: an open white hall under a low red roof, with a crossed gable roof above it.
{
  const m = model([16.05676, 103.65254]), T = deg(81.8), c = [-1.05, -1.35], a = axis(m, c, T), b = axis(m, c, T + PI / 2);
  a.box(-5.6, 5.6, -5.6, 5.6, -2, 0.5, CREAM); a.box(-4.9, 4.9, -4.9, 4.9, 0.5, 1.2, WHITE);
  for (const u of [-4, 4]) for (const v of [-4, 4]) a.box(u - 0.45, u + 0.45, v - 0.45, v + 0.45, 1.2, 4.8, WHITE);
  a.box(-0.7, 0.7, -0.7, 0.7, 1.2, 3.2, GOLD);
  a.box(-4.5, 4.5, -4.5, 4.5, 4.4, 4.8, WHITE); m.solid([a.flat(-6.2, -6.2), a.flat(6.2, -6.2), a.flat(6.2, 6.2), a.flat(-6.2, 6.2)], 4.6, [a.flat(-3.6, -3.6), a.flat(3.6, -3.6), a.flat(3.6, 3.6), a.flat(-3.6, 3.6)], 6, RED);
  for (const k of [a, b]) k.gable(-4.2, 4.2, 3.4, 6, 10.4, RED, WHITE);
  m.save("w1444501158", "City Pillar Shrine Roi Et", `A simple shape, because the shrine has no known date: the carved gables and the figures are left out. The outline is from OpenStreetMap. The roofs, the height of about 10 m and the colors are estimated from "Bueng Phlan Chai Lak mueang.jpg" on Wikimedia Commons, with the outline as the scale.`, { open: true });
}

// Luangpho Yai: only the plain base of the standing Buddha, because the statue is modern, and beside it the hall of Wat Burapha Phiram.
{
  const m = model([16.06219, 103.65849]), base = [[-11.6, -7.1], [3.9, -6.6], [3.7, 1.1], [-11.9, 0.5]];
  m.solid(base, -1, base, 8.3, CREAM);
  const a = axis(m, [-12.6, -34.1], deg(-2.4));
  a.box(-14, 14, -6.5, 6.5, -1, 1.5, WHITE); a.box(-12, 12, -5, 5, 1.5, 8.5, WHITE);
  a.gable(-14.5, 14.5, 7.6, 7.5, 15.5, BROWN, WHITE); a.gable(-11.5, 11.5, 5.6, 11, 19, BROWN, WHITE); a.gable(-8.5, 8.5, 4.6, 13.5, 21, BROWN, WHITE);
  m.save("n3633967718", "Luangpho Yai", `Only the plain base and the temple's hall. The standing Buddha itself is left out, because the statue was finished in 1973, according to https://en.wikipedia.org/wiki/Luangpho_Yai. That page's two heights, 59.2 m for the statue and 67.55 m with its base, give the base about 8.3 m. The outlines are from Overture. The hall has no known date, so it is a simple shape, with its height of about 21 m and its colors estimated from "Wat Burapha Phiram, Roi Et (I).jpg" on Wikimedia Commons.`, { open: true });
}

// The ordination hall of Wat Klang Ming Mueang, from the late Ayutthaya period.
{
  const m = model([16.06184, 103.65444]), a = axis(m, [33.6, 48.9], deg(0.9));
  a.box(-10.6, 10.6, -6.9, 6.9, -1, 0.7, WHITE); a.box(-10, 10, -6.25, 6.25, 0.7, 1.9, PINK);
  a.box(-6.6, 6.6, -4.3, 4.3, 1.9, 7.2, PINK);
  // Porch posts at both ends, the taller ones in the middle, and posts along the sides.
  for (const u of [-9.3, 9.3]) { for (const v of [-2.1, 2.1]) a.box(u - 0.35, u + 0.35, v - 0.35, v + 0.35, 1.9, 8.2, PINK); for (const v of [-5.6, 5.6]) a.box(u - 0.35, u + 0.35, v - 0.35, v + 0.35, 1.9, 5.6, PINK); }
  for (const u of [-6.2, -3.1, 0, 3.1, 6.2]) for (const v of [-5.6, 5.6]) a.box(u - 0.3, u + 0.3, v - 0.3, v + 0.3, 1.9, 5.6, PINK);
  for (const s of [-1, 1]) { a.box(s > 0 ? 6.6 : -6.7, s > 0 ? 6.7 : -6.6, -0.8, 0.8, 1.9, 4.6, DARK); for (const u of [-4.6, -1.5, 1.5, 4.6]) a.box(u - 0.5, u + 0.5, s > 0 ? 4.3 : -4.4, s > 0 ? 4.4 : -4.3, 3.2, 5.2, DARK); }
  // Steps at both ends.
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const u = 10.6 + i * 0.5; a.box(s > 0 ? 10 : -u - 0.5, s > 0 ? u + 0.5 : -10, -1.5, 1.5, -1, 1.9 - i * 0.45, BRICK); }
  a.gable(-10.6, 10.6, 7, 5.4, 11.6, RED, BROWN); a.gable(-8.6, 8.6, 4.6, 8, 13.2, RED, BROWN);
  // Roof edges and the points at the ends of the ridge.
  for (const [u, w, e, r] of [[10.65, 7, 5.4, 11.6], [8.65, 4.6, 8, 13.2]]) for (const s of [-1, 1]) { for (const v of [-w, w]) beam(m, [...a.flat(s * u, v), e + 0.1], [...a.flat(s * u, 0), r + 0.1], 0.18, GOLD); beam(m, [...a.flat(s * u, 0), r], [...a.flat(s * (u + 0.5), 0), r + 1.3], 0.12, GOLD); }
  m.save("w358469909", "Wat Klang Ming Mueang", `The ordination hall. It was built in the late Ayutthaya period and is 12.5 m wide and 20 m long, according to https://roiet.mots.go.th/news/454. The outline is the one from Overture, inside the temple grounds, that has this size. The general form comes from the picture on that page, and no carving or painting is copied. The height of about 14 m, the posts, the colors, and that its ends face east and west are estimated.`, { hollow: true });
}
