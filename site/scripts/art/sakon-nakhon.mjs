// Landmarks of Sakon Nakhon as light 3D models: Phra That Choeng Chum, Phra That Dum, the city gate, the Achan Man museum and the Phu Phan Museum.
// The stupa and the Khmer ruin are centuries old. The other three are modern, so they are simple shapes in plain colors, without figures or patterns.
// Run after "npm run new", then run "npm run new" again: node site/scripts/art/sakon-nakhon.mjs GITHUB_USERNAME
import { mkdirSync, writeFileSync } from "node:fs";

const by = process.argv[2], models = new URL("../../../places/th/sakon-nakhon/models/", import.meta.url);
if (!by) throw new Error("Give your GitHub username.");
mkdirSync(models, { recursive: true });
const { cos, sin, PI } = Math, deg = (d) => (d * PI) / 180;
const WHITE = "#f1efe9", STONE = "#cfcabd", CREAM = "#e6d9c0", GOLD = "#c99a35", OLD_GOLD = "#a8923f", RED = "#9c3a2d", TILE = "#b5573a", GLASS = "#64808a", BRICK = "#a5603f", BRICK_DARK = "#83472f", LATERITE = "#6b4a3a", COLUMN = "#a08a7c", DARK = "#33302c";

/** A light model: corners in decimeters east, up and north of a spot, and faces by color. `zero` is the height that its own zero stands for. */
function model([lat, lon], zero = 0) {
  const corners = [], faces = new Map(), of = (color) => faces.get(color) ?? faces.set(color, []).get(color), put = ([e, n], up) => corners.push([e, up - zero, n].map((v) => Math.round(v * 10))) - 1;
  return {
    /** Corners as [east, north, up], counterclockwise as seen from outside. */
    face(points, color) { const p = points.map(([e, n, up]) => put([e, n], up)), f = of(color); for (let i = 1; i + 1 < p.length; i++) f.push(p[0], p[i], p[i + 1]); },
    /** A solid between two rings, counterclockwise from above, with a flat top. */
    solid(low, a, high, b, color, top = color) { const f = of(color), p = low.map((q) => put(q, a)), t = high.map((q) => put(q, b)), n = p.length; for (let i = 0; i < n; i++) { const j = (i + 1) % n; f.push(p[i], p[j], t[j], p[i], t[j], t[i]); } const g = of(top); for (let i = 1; i + 1 < n; i++) g.push(t[0], t[i], t[i + 1]); },
    save(id, name, notes, more = {}) {
      writeFileSync(new URL(`${id}.json`, models), JSON.stringify({ id, name, building: more.building ?? id, by, at: [lat, lon], corners: corners.flatMap((c, i) => c.map((n, k) => n - (corners[i - 1]?.[k] ?? 0))), faces: [...faces].map(([color, list]) => [color, "plain", ...list]), source: "https://www.openstreetmap.org/copyright", license: "ODbL-1.0", near: false, replaces: [], ...more, notes: `Drawn in code by site/scripts/art/sakon-nakhon.mjs. ${notes}` }) + "\n");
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

// Phra That Choeng Chum, a square stupa from the 17th century, with a door on each side.
{
  const m = model([17.164503425, 104.152942075]), a = axis(m, [0, 0], deg(12));
  a.taper(3.9, -1, 3.9, 0.5, WHITE); a.taper(3.5, 0.5, 3.4, 1.3, WHITE);
  a.taper(3.2, 1.3, 2.6, 7.9, WHITE); a.taper(2.75, 7.9, 2.75, 8.2, OLD_GOLD); a.taper(2.55, 8.2, 2.55, 8.5, WHITE);
  a.taper(2.2, 8.5, 1.75, 11.5, WHITE); a.taper(1.95, 11.5, 1.95, 11.8, WHITE); a.taper(1.6, 11.8, 1.45, 12.7, WHITE); a.taper(1.6, 12.7, 1.6, 12.95, WHITE); a.taper(1.2, 12.95, 1.1, 13.7, WHITE);
  // The gilded bud, which swells and draws in, and the spire.
  a.taper(1.2, 13.7, 1.0, 14, OLD_GOLD); a.taper(1.0, 14, 1.2, 14.9, OLD_GOLD); a.taper(1.2, 14.9, 0.85, 16.4, OLD_GOLD); a.taper(0.85, 16.4, 0.42, 17.9, OLD_GOLD);
  a.taper(0.52, 17.9, 0.52, 18.1, OLD_GOLD); a.taper(0.36, 18.1, 0.22, 20.6, OLD_GOLD); a.taper(0.3, 20.6, 0.3, 20.75, OLD_GOLD); a.taper(0.16, 20.75, 0.03, 24, GOLD);
  // The four doors, each under a pointed gable with a small spire.
  for (let i = 0; i < 4; i++) {
    const d = axis(m, [0, 0], deg(12 + 90 * i));
    d.box(2.7, 3.75, -1.15, 1.15, 0.5, 4.1, WHITE); d.box(3.75, 3.8, -0.6, 0.6, 0.5, 3.1, RED);
    d.gable(2.5, 3.85, 1.35, 4.1, 5.6, WHITE, WHITE);
    const s = axis(m, d.flat(3.2, 0), deg(12)); s.taper(0.4, 5.1, 0.28, 6, WHITE); s.taper(0.28, 6, 0.04, 7.3, WHITE);
  }
  m.save("w1451636580", "Phra That Choeng Chum", `The stupa is from the 17th century, over an older Khmer temple, according to https://mysakonnakhon.com/listing/wat-phra-that-choeng-chum-temple/, which also gives the height of 24 m. The outline is from OpenStreetMap. The parts and colors are estimated from "Phra That Choeng Chum.jpg" and "Phra That Choeng Chum, Sakon Nakhon, Thailand.jpg" on Wikimedia Commons, both in the public domain. The fine relief is left out, and the halls beside it are the map's own.`);
}

// Phra That Dum, the one Khmer tower of three that still stands, with a broken top.
{
  const m = model([17.144046, 104.164373]), a = axis(m, [0, 0], deg(-7));
  a.box(-4.6, 4.6, -4.6, 4.6, -1, 0.5, LATERITE);
  a.taper(3, 0.5, 3, 0.9, BRICK_DARK); a.taper(2.8, 0.9, 2.65, 1.5, BRICK); a.taper(2.45, 1.5, 2.45, 4.9, BRICK); a.taper(2.7, 4.9, 2.7, 5.2, BRICK_DARK);
  // The false doors.
  for (let i = 0; i < 4; i++) {
    const d = axis(m, [0, 0], deg(-7 + 90 * i));
    for (const s of [-1, 1]) d.box(2.4, 2.85, s > 0 ? 0.8 : -1.3, s > 0 ? 1.3 : -0.8, 0.9, 3.7, BRICK);
    d.box(2.4, 2.9, -1.35, 1.35, 3.7, 4.3, BRICK_DARK); d.box(2.45, 2.52, -0.8, 0.8, 0.9, 3.7, BRICK_DARK);
  }
  // Uneven courses that step in toward the broken top.
  const step = (u, v, r, low, high, color) => axis(m, a.flat(u, v), deg(-7)).taper(r, low, r - 0.12, high, color);
  step(0, 0, 2.4, 5.2, 5.9, BRICK); step(-0.1, 0.1, 2.05, 5.9, 6.5, BRICK_DARK); step(-0.25, 0.1, 1.65, 6.5, 7.1, BRICK); step(-0.35, 0.2, 1.2, 7.1, 7.7, BRICK_DARK); step(-0.4, 0.2, 0.7, 7.7, 8.2, BRICK);
  m.save("w1450972271", "Phra That Dum", `A brick tower of the 11th century on a laterite base, according to https://mysakonnakhon.com/listing/wat-phrathat-dum/. The outline is from OpenStreetMap. No page gives its height, so 8.2 m is estimated from its width in "Pra that dum.PNG" on Wikimedia Commons, which is in the public domain. The carved lintel is left out.`);
}

// The city gate, four round columns under a flat roof with three small towers.
{
  const m = model([17.16952, 104.14309]), a = axis(m, [0, 0], deg(90));
  a.box(-8.5, 8.5, -5, 5, -1, 0.4, STONE);
  const ring = (u, v, r) => Array.from({ length: 12 }, (_, i) => a.flat(u + r * cos(deg(i * 30)), v + r * sin(deg(i * 30))));
  for (const u of [-5.3, 5.3]) for (const v of [-2.7, 2.7]) m.solid(ring(u, v, 1), 0.4, ring(u, v, 0.95), 8.6, COLUMN);
  a.box(-6.6, 6.6, -3.8, 3.8, 8.6, 9.4, WHITE); a.box(-7.6, 7.6, -4.6, 4.6, 9.4, 11, WHITE);
  const tower = (u, r, h) => { const t = axis(m, a.flat(u, 0), deg(90)); t.taper(r, 11, r * 0.75, 11 + h * 0.2, GOLD); t.taper(r * 0.6, 11 + h * 0.2, r * 0.4, 11 + h * 0.36, GOLD); t.taper(r * 0.34, 11 + h * 0.36, r * 0.34, 11 + h * 0.6, GOLD); t.taper(r * 0.46, 11 + h * 0.6, r * 0.2, 11 + h * 0.75, GOLD); t.taper(r * 0.14, 11 + h * 0.75, 0.03, 11 + h, GOLD); };
  tower(0, 3, 9); tower(-5, 1.5, 5); tower(5, 1.5, 5);
  m.save("n5744746389", "Sakon Nakhon City Gate", `A simple shape, because the gate is modern and no page gives its year. Its place is the spot on OpenStreetMap, which can be off by a few meters. The height of about 20 m, the sizes and the colors are estimated from "สกลนคร.jpg" and "Sakon Nakhon, Thailand - Bauwerk mit Schild am Stadtrand - November 2004.jpg" on Wikimedia Commons, by the cars beside it. The figures in the three small towers, the statue and the mural beside the gate, the words and all patterns are left out.`, { open: true });
}

// The Achan Man museum at Wat Pa Sutthawat, one floor with a wide roof.
{
  const m = model([17.1512955, 104.1379224]), a = axis(m, [0, 0], deg(63.6));
  a.box(-12.4, 12.4, -12, 12, -1, 0.6, STONE); a.box(-11, 11, -9.6, 9.6, 0.6, 4.6, BRICK);
  for (const s of [-1, 1]) for (const u of [-8, -4, 0, 4, 8]) a.box(u - 0.6, u + 0.6, s > 0 ? 9.6 : -9.68, s > 0 ? 9.68 : -9.6, 0.8, 4.2, GLASS);
  a.box(11, 11.08, -1.4, 1.4, 0.6, 3.4, DARK);
  a.gable(-12.3, 12.3, 11.6, 4.4, 9, TILE, BRICK); a.gable(-9, 9, 6.6, 7.6, 11, TILE, BRICK);
  m.save("w1443908528", "Achan Man Phurithatto Museum", `A simple shape, because the museum is modern: it stands for a monk who died in 1949. It is a concrete building with one floor, in an adapted Thai style, according to https://www.thaiholidayguide.com/attraction/phra-archan-man-phurithatto-museum/. The outline is from OpenStreetMap. No open picture of it was found, so the height of about 11 m, the roof, the colors and which end is the front are guesses.`);
}

// The Phu Phan Museum, a plain square block.
{
  const m = model([17.1731255, 104.1448552]), a = axis(m, [3.1, 0.2], 0);
  a.box(-15.7, 15.7, -15.5, 15.5, -1, 0.5, STONE); a.box(-15, 15, -14.8, 14.8, 0.5, 7.5, CREAM);
  for (const [low, high] of [[1.2, 3.4], [4.8, 6.8]]) a.box(-15.06, 15.06, -14.86, 14.86, low, high, GLASS);
  for (const u of [-15.1, -7.7, 6.5, 13.9]) a.box(u, u + 1.2, -14.95, 14.95, 0.5, 7.5, CREAM);
  for (const v of [-14.9, -7.6, 6.4, 13.7]) a.box(-15.12, 15.12, v, v + 1.2, 0.5, 7.5, CREAM);
  a.box(-15.6, 15.6, -15.4, 15.4, 7.5, 8.3, WHITE);
  a.box(-3, 3, -15.5, -14.9, 0.5, 4, DARK);
  m.save("w1443908529", "Phu Phan Museum", `A simple shape, because the museum is modern and no page gives its year. The outline is from OpenStreetMap. No open picture of it was found, so the height of about 8 m, the windows, the colors and the side with the door are guesses.`);
}
