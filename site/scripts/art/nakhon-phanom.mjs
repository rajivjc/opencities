// Landmarks of Nakhon Phanom as light 3D models: the stupa Phra That Nakhon, Saint Anna's Church, the clock tower, the old governor's residence, and the base of the Naga beside the Mekong.
// The stupa and the residence are from before 1940. The others are simple shapes in plain colors, and modern statues are left out. Outlines are from OpenStreetMap, where it has them.
// Run after "npm run new", then run "npm run new" again: node site/scripts/art/nakhon-phanom.mjs GITHUB_USERNAME
import { mkdirSync, writeFileSync } from "node:fs";

const by = process.argv[2], models = new URL("../../../places/th/nakhon-phanom/models/", import.meta.url);
if (!by) throw new Error("Give your GitHub username.");
mkdirSync(models, { recursive: true });
const { cos, sin, PI } = Math, deg = (d) => (d * PI) / 180;
const WHITE = "#efede7", STONE = "#cfcabd", GOLD = "#c99a35", BLUE = "#6f86a8", PINK = "#d3a98a", YELLOW = "#e0b04a", CREAM = "#ecd9a4", TILE = "#b5573a", GRAY = "#5f6e78", GLASS = "#64808a", DARK = "#33302c";

/** A light model: corners in decimeters east, up and north of a spot, and faces by color. `zero` is the height that its own zero stands for. */
function model([lat, lon], zero = 0) {
  const corners = [], faces = new Map(), of = (color) => faces.get(color) ?? faces.set(color, []).get(color), put = ([e, n], up) => corners.push([e, up - zero, n].map((v) => Math.round(v * 10))) - 1;
  return {
    /** Corners as [east, north, up], counterclockwise as seen from outside. */
    face(points, color) { const p = points.map(([e, n, up]) => put([e, n], up)), f = of(color); for (let i = 1; i + 1 < p.length; i++) f.push(p[0], p[i], p[i + 1]); },
    /** A solid between two rings, counterclockwise from above, with a flat top. */
    solid(low, a, high, b, color, top = color) { const f = of(color), p = low.map((q) => put(q, a)), t = high.map((q) => put(q, b)), n = p.length; for (let i = 0; i < n; i++) { const j = (i + 1) % n; f.push(p[i], p[j], t[j], p[i], t[j], t[i]); } const g = of(top); for (let i = 1; i + 1 < n; i++) g.push(t[0], t[i], t[i + 1]); },
    save(id, name, notes, more = {}) {
      writeFileSync(new URL(`${id}.json`, models), JSON.stringify({ id, name, building: more.building ?? id, by, at: [lat, lon], corners: corners.flatMap((c, i) => c.map((n, k) => n - (corners[i - 1]?.[k] ?? 0))), faces: [...faces].map(([color, list]) => [color, "plain", ...list]), source: "https://www.openstreetmap.org/copyright", license: "ODbL-1.0", near: false, replaces: [], ...more, notes: `Drawn in code by site/scripts/art/nakhon-phanom.mjs. ${notes}` }) + "\n");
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

// Phra That Nakhon, a square stupa from 1922 after the shape of Phra That Phanom.
{
  const m = model([17.391317, 104.792502]), a = axis(m, [0, 0], deg(-9.7));
  a.box(-5.9, 5.9, -5.9, 5.9, -1, 0.8, STONE); a.box(-4.4, 4.4, -4.4, 4.4, 0.8, 2.1, WHITE);
  a.taper(3, 2.1, 3, 5, GOLD); a.taper(3.2, 5, 3.2, 5.4, WHITE); a.taper(3.1, 5.4, 2.6, 6.6, WHITE);
  a.taper(2.43, 6.6, 2.43, 8.7, GOLD); a.taper(2.7, 8.7, 2.7, 9.1, WHITE); a.taper(2.6, 9.1, 2, 10.1, WHITE);
  a.taper(1.95, 10.1, 1.95, 11.6, BLUE); a.taper(2.1, 11.6, 2.1, 12, GOLD); a.taper(2, 12, 1.65, 13, WHITE);
  // Corner posts and a plain door panel on each side of the two gold stages.
  for (const [r, low, high] of [[3, 2.1, 5], [2.43, 6.6, 8.7]]) {
    for (const u of [-1, 1]) for (const v of [-1, 1]) a.box(u * r - 0.22, u * r + 0.22, v * r - 0.22, v * r + 0.22, low, high, WHITE);
    for (const s of [-1, 1]) { a.box(s > 0 ? r : -r - 0.12, s > 0 ? r + 0.12 : -r, -0.6, 0.6, low + 0.2, high - 0.5, TILE); a.box(-0.6, 0.6, s > 0 ? r : -r - 0.12, s > 0 ? r + 0.12 : -r, low + 0.2, high - 0.5, TILE); }
  }
  // The body swells, then draws in to the neck.
  const line = [[1.65, 13], [1.7, 13.9], [1.5, 15], [1.1, 16.3], [0.78, 17.4], [0.7, 18.2]];
  for (let i = 0; i + 1 < line.length; i++) a.taper(line[i][0], line[i][1], line[i + 1][0], line[i + 1][1], WHITE);
  a.taper(0.55, 18.2, 0.5, 19.4, WHITE); a.taper(0.55, 19.4, 0.36, 20.1, GOLD); a.taper(0.38, 20.1, 0.32, 21.1, GOLD); a.taper(0.32, 21.1, 0.14, 22.4, GOLD); a.taper(0.14, 22.4, 0.03, 24, GOLD);
  m.save("w1444104565", "Phra That Nakhon", `The stupa was finished in 1922, is 4.85 m wide on each side and about 24 m high, according to https://th.wikipedia.org/wiki/วัดมหาธาตุ_(จังหวัดนครพนม). The outline of its terrace is from OpenStreetMap. The steps, the bands and the colors are estimated from "พระธาตุนคร วัดมหาธาตุ นครพนม.jpg" on Wikimedia Commons. The reliefs, the rosettes and the statues around it are left out.`);
}

// Saint Anna's Church: a plain hall behind two towers with spires, joined by a footbridge.
{
  const m = model([17.4207, 104.7757]), a = axis(m, [10, 12], deg(30.5));
  a.box(-18, 16, -7, 7, -1, 10, STONE); a.box(-14, 6, -10.5, 10.5, -1, 8, STONE);
  a.gable(-17, 16.2, 7.2, 10, 12.6, STONE, STONE);
  a.box(16, 18.6, -5.2, 5.2, 4, 4.6, WHITE);
  for (const v of [-3.2, 0, 3.2]) a.box(16, 16.15, v - 0.9, v + 0.9, 0, 3.2, DARK);
  a.box(16, 16.15, -1.5, 1.5, 5.6, 9, GLASS);
  for (const s of [-1, 1]) {
    for (const u of [-11, -6, -1]) a.box(u - 0.8, u + 0.8, s > 0 ? 10.5 : -10.62, s > 0 ? 10.62 : -10.5, 4.8, 6.8, GLASS);
    const t = axis(m, a.flat(14.8, s * 7.6), deg(30.5));
    t.taper(2.6, -1, 2.6, 11.5, STONE); t.taper(2.35, 11.5, 2.35, 18, STONE); t.taper(2.8, 18, 2.8, 19, WHITE);
    for (const v of [-0.7, 0.7]) t.box(2.6, 2.7, v - 0.2, v + 0.2, 2, 10.5, GLASS);
    t.taper(1.7, 19, 1.5, 20, STONE); t.taper(1.5, 20, 0.12, 26.6, STONE);
    t.box(-0.1, 0.1, -0.1, 0.1, 26.6, 28.4, DARK); t.box(-0.1, 0.1, -0.6, 0.6, 27.6, 27.8, DARK);
  }
  a.box(14.2, 15.4, -4.8, 4.8, 18.6, 18.9, GRAY); for (const u of [14.2, 15.4]) beam(m, [...a.flat(u, -4.8), 19.8], [...a.flat(u, 4.8), 19.8], 0.06, GRAY);
  m.save("n11212240099", "Saint Anna's Church", `A simple shape, because the present church opened in 1975, according to https://www.thaiholidayguide.com/attraction/saint-anna-nong-saeng-catholic-church/. No map has its outline, so its place and direction follow the paths around it, the statue in front of it and the church's spot on OpenStreetMap. The size, the height of about 28 m with the crosses, and the colors are estimated from "Church of Saint Anna Nong Saeng , โบสถ์นักบุญอันนา หนองแสง - panoramio (3).jpg" and two more pictures of it on Wikimedia Commons.`);
}

// The clock tower that the Vietnamese community gave the town in 1960.
{
  const m = model([17.403899, 104.787792]), a = axis(m, [0.3, 0.05], deg(22.5)), w = 1.57;
  a.box(-2.6, 8.4, -2.7, 2.7, -1, 0.25, STONE);
  a.box(-w, w, -w, w, 0.25, 15.6, PINK); a.box(-w - 0.15, w + 0.15, -w - 0.15, w + 0.15, 15.6, 15.9, WHITE); a.box(-w + 0.1, w - 0.1, -w + 0.1, w - 0.1, 15.9, 17.4, WHITE); a.taper(w + 0.1, 17.4, 0.3, 18.1, WHITE);
  for (const s of [-1, 1]) {
    const disc = (r) => Array.from({ length: 16 }, (_, i) => [r * cos(deg(i * 22.5)), 14.2 + r * sin(deg(i * 22.5))]);
    for (const [r, off, color] of [[1.15, 0.04, DARK], [1.02, 0.08, WHITE]]) { const p = disc(r); m.face((s > 0 ? p : [...p].reverse()).map(([v, z]) => a.at(s * (w + off), v, z)), color); m.face((s > 0 ? [...p].reverse() : p).map(([u, z]) => a.at(u, s * (w + off), z)), color); }
    a.box(s > 0 ? w : -w - 0.05, s > 0 ? w + 0.05 : -w, -0.7, 0.7, 5.6, 11.2, GLASS); a.box(-0.7, 0.7, s > 0 ? w : -w - 0.05, s > 0 ? w + 0.05 : -w, 5.6, 11.2, GLASS);
  }
  // The flat canopy around its foot.
  a.box(-3.4, 8.8, -3.1, 3.1, 3.4, 3.8, WHITE);
  for (const u of [-2.9, 3.4, 5.7, 8]) for (const v of [-2.4, 2.4]) a.box(u - 0.16, u + 0.16, v - 0.16, v + 0.16, 0.25, 3.4, PINK);
  m.save("w867191443", "Vietnamese Memorial Clock Tower", `A simple shape, because the tower is from 1960, the year on its front. The outline is from OpenStreetMap. The height of about 18 m, the canopy and the colors are estimated from "Clock tower at Nakhon Phanom - panoramio.jpg" on Wikimedia Commons, with the outline as the scale. The words and the picture on its sides are left out.`);
}

// The old governor's residence, a two-story house from about 1912 to 1914, with its front toward the river.
{
  const m = model([17.415955, 104.779696]), a = axis(m, [0, 0], deg(124.5)), F = -7.2, B = 7.2;
  // `v` runs away from the river, so the front is at the low end.
  a.box(-11.3, 11.3, F, B, -1, 0.5, STONE); a.box(-8.6, 8.6, F, B, 0.5, 8.6, YELLOW); a.box(-3.3, 3.3, F - 0.9, F, 0.5, 9.2, YELLOW);
  // Verandas on two floors at both ends.
  for (const s of [-1, 1]) {
    const box = (u0, u1, ...r) => a.box(s > 0 ? u0 : -u1, s > 0 ? u1 : -u0, ...r);
    box(8.6, 11.3, F, B, 4.2, 4.6, CREAM); box(8.6, 11.3, F, B, 8.3, 8.6, CREAM);
    for (const v of [F + 0.3, -2.4, 2.4, B - 0.3]) { box(10.7, 11.3, v - 0.3, v + 0.3, 0.5, 8.3, YELLOW); }
    box(11.1, 11.2, F + 0.6, B - 0.6, 5.4, 5.55, GRAY); for (let v = F + 0.8; v < B - 0.6; v += 0.7) box(11.1, 11.2, v, v + 0.12, 4.6, 5.4, GRAY);
  }
  // Bands and shutters.
  for (const [u0, u1, f] of [[-8.6, -3.3, F], [3.3, 8.6, F], [-3.3, 3.3, F - 0.9]]) for (const z of [4.3, 7.5]) a.box(u0, u1, f - 0.1, f, z, z + 0.2, CREAM);
  for (const u of [-7.2, -4.8, 4.8, 7.2]) { a.box(u - 0.6, u + 0.6, F - 0.08, F, 4.9, 7.4, GRAY); a.box(u - 0.6, u + 0.6, F - 0.08, F, 1.6, 3.2, GRAY); }
  for (const u of [-2.1, 0, 2.1]) a.box(u - 0.5, u + 0.5, F - 0.98, F - 0.9, 4.9, 7.7, GRAY);
  for (const u of [-2.1, 2.1]) a.box(u - 0.4, u + 0.4, F - 0.98, F - 0.9, 1.6, 3.4, GRAY);
  a.box(-0.7, 0.7, F - 0.98, F - 0.9, 0.5, 3.6, DARK); a.box(-1.5, 1.5, F - 1.8, F - 0.9, -1, 0.35, STONE);
  for (const u of [-7.2, -4.3, -1.4, 1.4, 4.3, 7.2]) for (const [z, h] of [[4.9, 2.4], [1.6, 1.6]]) a.box(u - 0.5, u + 0.5, B, B + 0.08, z, z + h, GRAY);
  a.gable(-12, 12, 8.3, 8.4, 12, TILE, CREAM);
  // The roof over the middle of the front, running back into the main one.
  const b = axis(m, [0, 0], deg(34.5)); b.gable(2, 9, 4.1, 9.2, 11.4, TILE, CREAM);
  m.save("w1445687503", "Governor's Residence Museum", `The old residence is from about 1912 to 1914, according to https://thailandforvisitors.com/isan/nakhon-phanom/city/governors-house-museum. The outline is from OpenStreetMap. The height of about 12 m, the windows, the verandas and the colors are estimated from "จวนผู้ว่าราชการจังหวัดนครพนมหลังเก่า.jpg", "Former Governor's Residence Museum NKP.jpg" and "Nakhon Phanom Former Governor's Resident Museum.jpg" on Wikimedia Commons, with the outline as the scale. The back is a guess.`);
}

// Phaya Si Satta Nakharat: only the plain base beside the Mekong, because the Naga on it is a modern statue.
{
  const m = model([17.39933, 104.79049]), ring = (r) => Array.from({ length: 8 }, (_, i) => [0.1 + r * cos(deg(i * 45 + 24)), 8.6 + r * sin(deg(i * 45 + 24))]);
  m.solid(ring(4.6), -1, ring(4.6), 0.5, STONE); m.solid(ring(3.9), 0.5, ring(3.9), 1, STONE);
  m.solid(ring(3.25), 1, ring(3.25), 4.6, WHITE); m.solid(ring(3.45), 4.6, ring(3.45), 5, STONE);
  m.save("n5813049354", "Phaya Si Satta Nakharat", `Only the plain base. The bronze Naga with seven heads is left out, because it was set up in 2016, according to https://www.thaipost.net/district-news/616627/. The base has eight sides and is 6 m wide, according to https://www.dailynews.co.th/news/6402423/. It is 5 m high, according to the first page. The spot is from OpenStreetMap and Overture.`);
}
