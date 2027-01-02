// Landmarks of Chaiyaphum as light 3D models: Prang Ku, the Chao Pho Phaya Lae monument and shrine, the provincial hall, the town hall and the main stand of the stadium.
// Prang Ku is about 800 years old. The other five are modern or have no known year, so they are simple shapes in plain colors, without figures or patterns.
// Run after "npm run new", then run "npm run new" again: node site/scripts/art/chaiyaphum.mjs GITHUB_USERNAME
import { mkdirSync, writeFileSync } from "node:fs";

const by = process.argv[2], models = new URL("../../../places/th/chaiyaphum/models/", import.meta.url);
if (!by) throw new Error("Give your GitHub username.");
mkdirSync(models, { recursive: true });
const { cos, sin, PI } = Math, deg = (d) => (d * PI) / 180;
const WHITE = "#f1efe9", STONE = "#cfcabd", LATERITE = "#8f5f48", WORN = "#7a5546", SAND = "#a89a86", GRASS = "#86955c", BROWN = "#80604f", BLUE = "#4a86b8", ORANGE = "#b5653a", GLASS = "#64808a", GRAY = "#a9a8a3", DARK = "#33302c";

/** A light model: corners in decimeters east, up and north of a spot, and faces by color. `zero` is the height that its own zero stands for. */
function model([lat, lon], zero = 0) {
  const corners = [], faces = new Map(), of = (color) => faces.get(color) ?? faces.set(color, []).get(color), put = ([e, n], up) => corners.push([e, up - zero, n].map((v) => Math.round(v * 10))) - 1;
  return {
    /** Corners as [east, north, up], counterclockwise as seen from outside. */
    face(points, color) { const p = points.map(([e, n, up]) => put([e, n], up)), f = of(color); for (let i = 1; i + 1 < p.length; i++) f.push(p[0], p[i], p[i + 1]); },
    /** A solid between two rings, counterclockwise from above, with a flat top. */
    solid(low, a, high, b, color, top = color) { const f = of(color), p = low.map((q) => put(q, a)), t = high.map((q) => put(q, b)), n = p.length; for (let i = 0; i < n; i++) { const j = (i + 1) % n; f.push(p[i], p[j], t[j], p[i], t[j], t[i]); } const g = of(top); for (let i = 1; i + 1 < n; i++) g.push(t[0], t[i], t[i + 1]); },
    save(id, name, notes, more = {}) {
      writeFileSync(new URL(`${id}.json`, models), JSON.stringify({ id, name, building: more.building ?? id, by, at: [lat, lon], corners: corners.flatMap((c, i) => c.map((n, k) => n - (corners[i - 1]?.[k] ?? 0))), faces: [...faces].map(([color, list]) => [color, "plain", ...list]), source: "https://www.openstreetmap.org/copyright", license: "ODbL-1.0", near: false, replaces: [], ...more, notes: `Drawn in code by site/scripts/art/chaiyaphum.mjs. ${notes}` }) + "\n");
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

/** Rows of plain windows on the long sides of a block, and on its ends. */
function windows(a, u0, u1, v0, v1, lows, tall = 1.7) {
  for (const low of lows) { a.box(u0 + 1, u1 - 1, v0 - 0.06, v1 + 0.06, low, low + tall, GLASS); a.box(u0 - 0.06, u1 + 0.06, v0 + 1, v1 - 1, low, low + tall, GLASS); }
}

// Prang Ku, a laterite tower with a porch to the east.
{
  const m = model([15.806672, 102.044565]), a = axis(m, [0, 0], deg(4.9)), t = axis(m, a.flat(-1.7, 0), deg(4.9));
  // The low-walled court around it, open to the east. No tree grows on it.
  a.box(-12, 21, -11, 11, -0.6, 0.06, GRASS);
  for (const s of [-1, 1]) { a.box(-12, 21, s * 10.7 - 0.3, s * 10.7 + 0.3, -0.6, 1, LATERITE); a.box(20.4, 21, s * 6.4 - 4.3, s * 6.4 + 4.3, -0.6, 1, LATERITE); }
  a.box(-12, -11.4, -10.4, 10.4, -0.6, 1, LATERITE); a.box(4.7, 20.4, -1.6, 1.6, -0.6, 0.35, LATERITE);
  a.box(-4.7, 4.7, -3, 3, -0.6, 0.6, LATERITE);
  // The plan has twelve corners: a square with a shallow step on each side.
  const block = (r, low, s, high, color) => { t.taper(r * 0.84, low, s * 0.84, high, color); for (const [x, y] of [[1, 0.62], [0.62, 1]]) m.solid([[-x, -y], [x, -y], [x, y], [-x, y]].map(([u, v]) => t.flat(u * r, v * r)), low, [[-x, -y], [x, -y], [x, y], [-x, y]].map(([u, v]) => t.flat(u * s, v * s)), high, color); };
  block(2.7, 0.6, 2.6, 1.2, WORN); block(2.5, 1.2, 2.4, 4.3, LATERITE); block(2.65, 4.3, 2.65, 4.75, WORN);
  let low = 4.75;
  for (const [r, h] of [[2.3, 1.35], [1.98, 1.25], [1.62, 1.1], [1.22, 0.9]]) { block(r, low, r - 0.14, low + h - 0.28, LATERITE); block(r + 0.02, low + h - 0.28, r - 0.08, low + h, WORN); low += h; }
  t.taper(0.75, low, 0.62, low + 0.35, WORN); t.taper(0.5, low + 0.35, 0.18, low + 0.85, LATERITE);
  // False doors on three sides, and the porch with the real door.
  const door = (turn) => { const d = axis(m, t.flat(0, 0), t.turn + deg(turn)); d.box(2.3, 2.66, -0.95, 0.95, 1.2, 3.5, SAND); d.box(2.66, 2.72, -0.5, 0.5, 1.2, 2.9, WORN); d.gable(2.3, 2.7, 1.2, 3.5, 4.7, SAND, SAND); };
  for (const turn of [90, 180, 270]) door(turn);
  a.box(0.6, 3.7, -1.5, 1.5, 0.6, 3.3, LATERITE); a.gable(0.4, 3.8, 1.6, 3.3, 4.9, WORN, SAND);
  a.box(3.7, 3.8, -0.85, 0.85, 0.6, 3.3, SAND); a.box(3.8, 3.86, -0.5, 0.5, 0.6, 2.6, DARK);
  a.box(1.6, 2.4, -1.56, -1.4, 1.3, 2.4, DARK);
  m.save("w1447382976", "Prang Ku", `The place and outline are from OpenStreetMap. The tower is old: it was built between 1185 and 1220, and is 5 m square with twelve corners, according to https://seaarts.sac.or.th/artwork/406?lang=en. The height of about 10 m, the steps and the colors are estimated from "ปรางค์กู่ชัยภูมิ.jpg" and "ปรางค์กู่ชัยภูมิมุมกว้าง.jpg" by Paakpoomnoywat on Wikimedia Commons, CC BY-SA 4.0. The photos show a low laterite wall around an open yard, but its size here is a guess. The carvings, the gate and the library are left out.`);
}

// The plain base of the monument to the town's founder, on its platform. The statue is left out.
{
  const m = model([15.80688, 102.0315]), a = axis(m, [7.15, -2.05], deg(-5.7));
  a.box(-7, 7, -6.6, 6.6, -1, 0.4, GRAY); a.box(-6.3, 6.3, -5.9, 5.9, 0.4, 1.2, WHITE);
  for (const s of [-1, 1]) { a.box(-6.3, 6.3, s * 5.7 - 0.2, s * 5.7 + 0.2, 1.2, 2, WHITE); for (const w of [-1, 1]) a.box(s * 6.1 - 0.2, s * 6.1 + 0.2, w * 3.9 - 2, w * 3.9 + 2, 1.2, 2, WHITE); }
  a.taper(1.9, 1.2, 1.8, 2, STONE); a.taper(1.35, 2, 1.15, 5.2, GLASS); a.box(-1.35, 1.35, -1.35, 1.35, 5.2, 5.6, STONE);
  m.save("n3512350591", "Chao Pho Phaya Lae Monument", `Only the plain base, because no page gives a year for the statue and it looks modern. The platform is an outline from Overture Maps beside the spot on OpenStreetMap, inside a roundabout. The height of about 5.6 m and the shape are estimated from "Chaiyaphum City Hall.jpg" on Wikimedia Commons, public domain. The statue, the lamps, the flags and the words are left out.`, { source: "https://docs.overturemaps.org/attribution/", open: true });
}

// The shrine beside Nong Pla Thao, a plain white hall.
{
  const m = model([15.797715, 102.010965]), a = axis(m, [0, 0], deg(-55.4));
  a.box(-16.6, 16.6, -14.3, 14.3, -1, 0.9, STONE); a.box(-12.6, 12.6, -10.4, 10.4, 0.9, 6.4, WHITE);
  windows(a, -12.6, 12.6, -10.4, 10.4, [2.4], 2.4);
  for (const u of [-15.4, -5.1, 5.1, 15.4]) for (const v of [-13.1, 13.1]) a.box(u - 0.35, u + 0.35, v - 0.35, v + 0.35, 0.9, 5.6, WHITE);
  const eave = [[-16.4, -14.1], [16.4, -14.1], [16.4, 14.1], [-16.4, 14.1]].map((p) => a.flat(...p)), neck = [[-9.4, -7.4], [9.4, -7.4], [9.4, 7.4], [-9.4, 7.4]].map((p) => a.flat(...p));
  m.solid(eave, 5.6, neck, 8.6, ORANGE); a.box(-9, 9, -7, 7, 8.6, 9.4, WHITE); a.gable(-10.2, 10.2, 8.2, 9.4, 13.6, ORANGE, WHITE);
  m.save("w737418704", "Chao Pho Phaya Lae Shrine", `A simple shape, because the building is modern: a page about the founder says the shrine is from 1968 (https://www.tripniceday.com/en/place/อนุสาวรีย์พระยาภักดีชุมพล-(แล)), and https://travel.trueid.net/detail/YQWnxrGpa8X6 calls the building new, large and white. The outline is from OpenStreetMap. No open picture of it was found, so the height of about 14 m, the roof, its color and the windows are guesses.`);
}

// The provincial hall, white blocks around two courts, with brown roofs.
{
  const m = model([15.807932, 102.033043]), a = axis(m, [0, 0], deg(-5.7));
  const bars = [[-26.4, 27, 2.1, 21.1], [-26.4, 27, -22.7, -8.3]], wings = [[-38.8, -26.4, -25.4, 25.4], [27, 38.9, -25.4, 25.4], [-7.6, 8.4, -25.4, 25.4]];
  for (const [u0, u1, v0, v1] of bars) { a.box(u0, u1, v0, v1, -1, 13.6, WHITE); for (const low of [1.2, 4.6, 8, 11.2]) a.box(u0, u1, v0 - 0.06, v1 + 0.06, low, low + 1.7, GLASS); }
  for (const [u0, u1, v0, v1] of wings) { a.box(u0, u1, v0, v1, -1, 14.2, WHITE); windows(a, u0, u1, v0, v1, [1.2, 4.6, 8, 11.2]); }
  // Roofs along the bars, and gables across the wings.
  for (const [u0, u1, v0, v1] of bars) { const r = axis(m, a.flat(0, (v0 + v1) / 2), deg(-5.7)); r.gable(u0, u1, (v1 - v0) / 2 + 0.6, 13.6, 18.4, BROWN, WHITE); }
  for (const [u0, u1, v0, v1] of wings) { const r = axis(m, a.flat((u0 + u1) / 2, 0), deg(84.3)); r.gable(v0 - 0.6, v1 + 0.6, (u1 - u0) / 2 + 0.6, 14.2, 20, BROWN, WHITE); }
  a.box(-5.4, 6.2, -29.4, -25.4, 4, 4.6, WHITE); for (const u of [-5, 5.2]) a.box(u, u + 0.6, -29.2, -28.6, -1, 4, WHITE);
  m.save("r19786774", "Chaiyaphum Provincial Hall", `A simple shape, because no page gives the year of this building. The outline is from OpenStreetMap. The four floors, the height of about 20 m, the brown roofs and the colors are estimated from "Chaiyaphum City Hall.jpg" on Wikimedia Commons, public domain. The side with the door is a guess. The roof ornaments are left out.`);
}

// The town hall, three floors with blue roofs and a porch in the middle.
{
  const m = model([15.808333, 102.022967]), a = axis(m, [0, 0], deg(-2.9));
  const wings = [[-32.8, -20.1, -10.3, 13.9], [20.3, 33.1, -10.5, 13.8]];
  a.box(-36.7, 35.8, -7.4, 6.5, -1, 11, WHITE); windows(a, -36.7, 35.8, -7.4, 6.5, [1.2, 4.7, 8.1]);
  for (const [u0, u1, v0, v1] of [...wings, [-5.7, 5.7, -7.5, 8.4]]) { a.box(u0, u1, v0, v1, -1, 11.6, WHITE); windows(a, u0, u1, v0, v1, [1.2, 4.7, 8.1]); const r = axis(m, a.flat((u0 + u1) / 2, 0), deg(87.1)); r.gable(v0 - 0.6, v1 + 0.6, (u1 - u0) / 2 + 0.6, 11.6, 17, BLUE, WHITE); }
  axis(m, a.flat(0, -0.45), deg(-2.9)).gable(-37.2, 36.3, 7.6, 11, 15.6, BLUE, WHITE);
  a.box(-5.7, 5.7, -11.9, -7.5, 4, 5.4, WHITE); for (const u of [-5.2, -2, 1.4, 4.6]) a.box(u, u + 0.6, -11.6, -11, -1, 4, WHITE); a.box(-2.4, 2.4, -7.62, -7.5, 0, 3, DARK);
  m.save("w1446963211", "Chaiyaphum Town Hall", `A simple shape, because no page gives the year of this building. The outline is from OpenStreetMap. The three floors, the height of about 17 m, the blue roofs and the porch are estimated from "อาคารสำนักงานเทศบาลเมืองชัยภูมิ.jpg" by Nonnies on Wikimedia Commons, CC BY-SA 3.0. Which side is the front is estimated from the outline. The portrait, the flags, the words and the roof ornaments are left out.`);
}

// The main stand of the provincial stadium, steps of seats under a plain roof, open to the pitch in the east.
{
  const m = model([15.807955, 102.020608]), a = axis(m, [0, 0], deg(84.6));
  for (let i = 0; i < 6; i++) a.box(-30.9, 30.9, -5.7 + i * 1.6, 5.7, i ? 0.6 + i * 0.8 : -1, 1.4 + i * 0.8, i % 2 ? STONE : WHITE);
  a.box(-30.9, 30.9, 5.2, 5.7, 5.4, 9.4, WHITE);
  for (let u = -30.4; u <= 30.4; u += 10.05) a.box(u - 0.3, u + 0.3, 2.6, 3.2, 5, 9.2, GRAY);
  m.solid([a.flat(-31.6, -5), a.flat(31.6, -5), a.flat(31.6, 6.3), a.flat(-31.6, 6.3)], 9.6, [a.flat(-31.6, -5), a.flat(31.6, -5), a.flat(31.6, 6.3), a.flat(-31.6, 6.3)], 10, BLUE);
  m.save("w1446956377", "Chaiyaphum Province Stadium", `A simple shape, because no page gives the year of this stand. The outline is from OpenStreetMap. No open picture of it was found, so the steps, the roof, the height of about 10 m and the colors are guesses.`);
}
