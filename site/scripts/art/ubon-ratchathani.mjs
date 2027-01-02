// Landmarks of Ubon Ratchathani as light 3D models: the great chedi of Wat Phra That Nong Bua, the scripture hall of Wat Thung Si Mueang, the National Museum, Wat Maha Wanaram and Wat Si Ubon Rattanaram.
// Outlines are from OpenStreetMap and Overture. Heights come from published sizes, or are estimated from openly licensed photos on Wikimedia Commons, named in each file.
// Run after "npm run new", then run "npm run new" again: node site/scripts/art/ubon-ratchathani.mjs GITHUB_USERNAME
import { mkdirSync, writeFileSync } from "node:fs";

const by = process.argv[2], models = new URL("../../../places/th/ubon-ratchathani/models/", import.meta.url);
if (!by) throw new Error("Give your GitHub username.");
mkdirSync(models, { recursive: true });
const { cos, sin, PI, SQRT2: Q } = Math, KY = 111320, deg = (d) => (d * PI) / 180;
const WHITE = "#eceae4", CREAM = "#ebe4cf", SHADE = "#d3d0c8", GOLD = "#cf9f2e", BRIGHT = "#e3ba48", WOOD = "#8a3b30", POST = "#7a3229", SLATE = "#9a9a96", ORANGE = "#c8592c", RUST = "#b5502a", SAND = "#c79a68", PALE = "#d8cfb8", DARK = "#3a2422";

/** A light model: corners in decimeters east, up and north of a spot, and faces by color. `zero` is the height that its own zero stands for. */
function model([lat, lon], zero = 0) {
  const corners = [], faces = new Map(), of = (color) => faces.get(color) ?? faces.set(color, []).get(color), put = ([e, n], up) => corners.push([e, up - zero, n].map((v) => Math.round(v * 10))) - 1;
  return {
    /** Corners as [east, north, up], counterclockwise as seen from outside. */
    face(points, color) { const p = points.map(([e, n, up]) => put([e, n], up)), f = of(color); for (let i = 1; i + 1 < p.length; i++) f.push(p[0], p[i], p[i + 1]); },
    /** A solid between two rings, counterclockwise from above, with a flat top. */
    solid(low, a, high, b, color, top = color) { const f = of(color), p = low.map((q) => put(q, a)), t = high.map((q) => put(q, b)), n = p.length; for (let i = 0; i < n; i++) { const j = (i + 1) % n; f.push(p[i], p[j], t[j], p[i], t[j], t[i]); } const g = of(top); for (let i = 1; i + 1 < n; i++) g.push(t[0], t[i], t[i + 1]); },
    save(id, name, notes, more = {}) {
      writeFileSync(new URL(`${id}.json`, models), JSON.stringify({ id, name, building: more.building ?? id, by, at: [lat, lon], corners: corners.flatMap((c, i) => c.map((n, k) => n - (corners[i - 1]?.[k] ?? 0))), faces: [...faces].map(([color, list]) => [color, "plain", ...list]), source: "https://www.openstreetmap.org/copyright", license: "ODbL-1.0", near: false, replaces: [], ...more, notes: `Drawn in code by site/scripts/art/ubon-ratchathani.mjs. ${notes}` }) + "\n");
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
    /** A gabled roof along the axis with bright boards and small spikes at both ends. */
    gable(u0, u1, v, w, eave, ridge, tile, trim, wall) {
      a.prism([[v - w, eave], [v + w, eave], [v, ridge]], u0, u1, tile, wall);
      for (const u of [u0, u1]) { const e = 0.16, t = 0.42; a.prism([[v - w - 0.2, eave - 0.1], [v - w + 0.35, eave - 0.1], [v, ridge - 0.2], [v, ridge + t]], u - e, u + e, trim); a.prism([[v + w + 0.2, eave - 0.1], [v, ridge + t], [v, ridge - 0.2], [v + w - 0.35, eave - 0.1]], u - e, u + e, trim); for (const [d, z] of [[0, ridge + 0.3], [w, eave], [-w, eave]]) spike(m, flat(u, v + d), z, 1.1, trim); }
    },
    /** A raised part of a roof: a short wall with a gable on top. `cross` turns the ridge. */
    block(u, v, du, dv, base, eave, ridge, tile, trim, wall, cross = false) {
      a.box(u - du * 0.82, u + du * 0.82, v - dv * 0.82, v + dv * 0.82, base, eave + 0.05, wall);
      if (cross) { const b = axis(m, flat(u, v), turn + PI / 2); b.gable(-dv, dv, 0, du, eave, ridge, tile, trim, wall); } else a.gable(u - du, u + du, v, dv, eave, ridge, tile, trim, wall);
    },
  };
  return a;
}
const spike = (m, c, z, h, color) => tower(m, c, 4, 0, [[z - 0.2, 0.14, color], [z + h, 0.02, color]]);
/** Broad steps going down from `u0` outward to `u1`, between the heights `low` and `high`. */
const steps = (a, u0, u1, w, low, high, color, n = 6) => { for (let i = 0; i < n; i++) { const u = u0 + ((u1 - u0) * (i + 1)) / n; a.box(Math.min(u0, u), Math.max(u0, u), -w, w, low - 1, high - ((high - low) * (i + 0.5)) / n, color); } };
/** A door or window in a wall, as a dark panel in a pointed golden frame. `side` is the wall's place across the axis. */
const windowIn = (a, u, side, z, w, h, frame) => { const s = Math.sign(side), y = (d) => side + s * d, put = (q, r, d, color) => { const p = [a.at(u - q, y(d), z), a.at(u + q, y(d), z), a.at(u + q, y(d), z + r * 0.72), a.at(u, y(d), z + r), a.at(u - q, y(d), z + r * 0.72)]; a.m.face(s > 0 ? p.reverse() : p, color); }; put(w * 0.8, h * 1.25, 0.06, frame); put(w * 0.5, h * 0.85, 0.12, DARK); };
const doorIn = (a, end, v, z, w, h, frame) => { const s = Math.sign(end), put = (q, r, d, color) => { const x = end + s * d, p = [a.at(x, v - q, z), a.at(x, v + q, z), a.at(x, v + q, z + r * 0.72), a.at(x, v, z + r), a.at(x, v - q, z + r * 0.72)]; a.m.face(s > 0 ? p : p.reverse(), color); }; put(w * 0.85, h * 1.35, 0.06, frame); put(w * 0.5, h * 0.85, 0.12, DARK); };

// Wat Phra That Nong Bua: a simple shape of the tall chedi, finished in 1969 after the Mahabodhi Temple in India. Its reliefs, niches and statues are left out.
{
  const m = model([15.263446, 104.839663]), T = deg(8.2), a = axis(m, [0, 0], T), wide = (z) => 8.7 - ((z - 9) * (8.7 - 2.9)) / 33;
  a.box(-9.6, 9.6, -9.6, 9.6, -2, 1.6, GOLD, SHADE); a.box(-8.9, 8.9, -8.9, 8.9, 1.6, 6.6, WHITE); a.box(-9.2, 9.2, -9.2, 9.2, 6.6, 7.4, GOLD); a.box(-8.8, 8.8, -8.8, 8.8, 7.4, 9, WHITE);
  // The leaning sides, with a thin golden line at every step.
  const rings = []; for (let i = 0; i < 16; i++) { const z = 9 + (33 * i) / 16, n = 9 + (33 * (i + 1)) / 16; rings.push([z, wide(z) * Q, WHITE], [n - 0.45, wide(n - 0.45) * Q, GOLD], [n - 0.44, (wide(n) + 0.12) * Q, GOLD]); }
  tower(m, [0, 0], 4, T, [...rings, [42, 3.2 * Q, GOLD], [43, 3.2 * Q, GOLD]]);
  for (let k = 0; k < 4; k++) { const b = (z) => wide(z), q = (z, d) => ringOf([0, 0], (b(z) + d) * Q, 4, T)[k], p = (z, d, s) => { const [x, y] = q(z, d), r = T + ((k + 0.5) * PI) / 2 + (s * PI) / 2; return [x + 0.35 * cos(r), y + 0.35 * sin(r), z]; }; m.face([p(9, 0.18, -1), p(9, 0.18, 1), p(42, 0.18, 1), p(42, 0.18, -1)], GOLD); }
  tower(m, [0, 0], 16, 0, [[43, 2.2, GOLD], [43.8, 2.6, GOLD], [45, 2.3, GOLD], [46, 1.2, GOLD], [47, 0.9, BRIGHT], [50.5, 0.45, BRIGHT], [51.2, 0.9, BRIGHT], [52, 0.5, BRIGHT], [55.4, 0.06, BRIGHT], [56, 0.02, BRIGHT]]);
  for (const s of [1, -1]) { doorIn(a, s * 8.9, 0, 1.6, 2.4, 3.4, GOLD); steps(a, s * 9.5, s * 13, 2.2, 0, 1.6, SHADE, 5); const b = axis(m, [0, 0], T + PI / 2); doorIn(b, s * 8.9, 0, 1.6, 2.4, 3.4, GOLD); steps(b, s * 9.5, s * 13, 2.2, 0, 1.6, SHADE, 5); }
  for (const u of [-23, 23]) for (const v of [-23, 23]) tower(m, a.flat(u, v), 4, T, [[-1, 3 * Q, SHADE], [0.9, 2.4 * Q, WHITE], [9.4, 1.2 * Q, GOLD], [10.1, 1.3 * Q, GOLD], [10.4, 0.6 * Q, BRIGHT], [12, 0.25 * Q, BRIGHT], [14, 0.02, BRIGHT]]);
  m.save("w753310700", "Wat Phra That Nong Bua", `A simple shape, because the chedi is from 1969 and its maker is unknown: the reliefs, niches and statues are left out. The outline is from OpenStreetMap. The height of 56 m and the base of 17 m are published (https://mgronline.com/travel/detail/9680000002680). The steps, the colors and the four small chedis, with their places and height of about 14 m, are estimated from "Wat Phra That Nong Bua.jpg", "Wat Phra That Nong Bua 03.jpg" and "Wat Phra That Nong Bua - Feb 2026.jpg" on Wikimedia Commons.`);
}

// The scripture hall of Wat Thung Si Mueang: red wood on posts in a pond, under stacked roofs. The ridge runs from west to east, and the door is on the east side.
{
  const m = model([15.229939, 104.861211]), a = axis(m, [0, 0], 0), L = 4.92, W = 4.1;
  for (const u of [-4.5, -2.7, -0.9, 0.9, 2.7, 4.5]) for (const v of [-3.7, -1.25, 1.25, 3.7]) tower(m, [u, v], 6, 0, [[-2, 0.17, POST], [2.3, 0.15, POST]]);
  a.box(-L - 0.15, L + 0.15, -W - 0.15, W + 0.15, 2.15, 2.45, POST); a.box(-L, L, -W, W, 2.45, 4.75, WOOD);
  for (const s of [W, -W]) { for (const u of [-3.7, -1.25, 1.25, 3.7]) windowIn(a, u, s, 3, 0.75, 1.3, POST); for (const u of [-4.8, -2.5, 0, 2.5, 4.8]) a.box(u - 0.07, u + 0.07, s > 0 ? s : s - 0.08, s > 0 ? s + 0.08 : s, 2.45, 4.75, POST); }
  doorIn(a, L, 0, 2.45, 1, 1.9, POST); for (const v of [-2.6, 2.6]) doorIn(a, L, v, 3, 0.75, 1.3, POST); for (const v of [-3, -1, 1, 3]) doorIn(a, -L, v, 3, 0.75, 1.3, POST);
  a.skirt(-5.6, 5.6, -4.8, 4.8, 4.55, 5.35, 1.55, SLATE, POST); a.box(-4, 4, -3.2, 3.2, 5.3, 5.75, WOOD); a.skirt(-4.15, 4.15, -3.4, 3.4, 5.6, 6.3, 1.2, SLATE, POST);
  a.box(-2.7, 2.7, -1.9, 1.9, 6.2, 6.7, WOOD); a.gable(-2.75, 2.75, 0, 2.3, 6.4, 8.7, SLATE, WOOD, WOOD); a.gable(-1.6, 1.6, 0, 2.05, 7, 9.4, SLATE, WOOD, WOOD);
  for (const u of [-5.6, 5.6]) for (const v of [-4.8, 4.8]) spike(m, [u, v], 4.6, 0.8, WOOD);
  // The landing, its steps and the footbridge to the bank.
  a.box(L, 6.4, -1.2, 1.2, 2.15, 2.35, POST); for (let i = 0; i < 6; i++) a.box(6.4 + i * 0.35, 6.75 + i * 0.35, -0.8, 0.8, 1.95 - i * 0.2, 2.1 - i * 0.2, POST); a.box(8.4, 13.2, -0.8, 0.8, 0.75, 0.95, POST);
  for (const v of [-0.8, 0.8]) { a.box(8.4, 13.2, v - 0.05, v + 0.05, 1.7, 1.82, POST); for (const u of [8.5, 10, 11.6, 13.1]) a.box(u - 0.08, u + 0.08, v - 0.08, v + 0.08, -1, 1.9, POST); a.box(L, 6.4, v * 1.5 - 0.05, v * 1.5 + 0.05, 3.1, 3.22, POST); a.box(6.25, 6.41, v * 1.5 - 0.08, v * 1.5 + 0.08, -1, 3.3, POST); }
  m.save("w1413704116", "Ho Trai of Wat Thung Si Mueang", `The outline is from OpenStreetMap. The size of 9.85 x 8.2 m and the height of about 10 m over the water are published, with the door on the east side and 14 windows (https://www.thebangkokinsight.com/news/lifestyle/1214740/). The roofs, posts, footbridge and colors are estimated from "Ho Trai, Wat Thung Si Muang 20251227.jpg" and "Ho Trai, Wat Thung Si Muang 20251227 (II).jpg" on Wikimedia Commons.`, { open: true });
}

// The large white hall on the pond's north bank, as a simple shape with two floors and three orange roofs.
{
  const m = model([15.230236, 104.861076]), a = axis(m, [0, 0], deg(-0.5));
  a.box(-15.6, 15.6, -7, 7, -2, 0.6, SHADE); a.box(-14.6, 14.6, -6, 6, 0.6, 8, WHITE); a.box(-14.8, 14.8, -6.2, 6.2, 3.9, 4.2, CREAM);
  for (const s of [6, -6]) for (let u = -12; u <= 12.1; u += 4) { windowIn(a, u, s, 1.4, 1.3, 1.9, ORANGE); windowIn(a, u, s, 5, 1.3, 2.2, ORANGE); } doorIn(a, 14.6, 0, 4.2, 1.8, 2.8, ORANGE);
  a.skirt(-16, 16, -7.4, 7.4, 7.6, 9.2, 2, ORANGE, WHITE); a.gable(-14, 14, 0, 5.4, 8.8, 13.2, ORANGE, WHITE, RUST); a.gable(-11, 11, 0, 4.4, 10.4, 14.2, ORANGE, WHITE, RUST);
  m.save("w1465437212", "Hall of Wat Thung Si Mueang", `A simple shape, because the hall's age and maker are unknown. The outline is from OpenStreetMap. That it is this outline, the roofs, the height of about 15 m and the colors are estimated from "Ho Trai, Wat Thung Si Muang 20251227 (II).jpg" on Wikimedia Commons.`);
}

// The National Museum: the old provincial hall of 1918, one raised floor around two courtyards. Wings with low roofs follow the outline.
{
  const m = model([15.22768, 104.85775]), a = axis(m, [0, 0], deg(-0.4)), b = axis(m, [0, 0], a.turn + PI / 2), Z = 1.4, E = 5.6, WALL = "#ead98f", GREEN = "#3f6b57", ROOF = "#8d6a58";
  // `k` runs along the wing: from u0 to u1, between v0 and v1.
  const wing = (k, u0, u1, v0, v1, ridge) => { k.box(u0 + 0.5, u1 - 0.5, v0 + 0.5, v1 - 0.5, -2, E, WALL); k.box(u0 + 0.4, u1 - 0.4, v0 + 0.4, v1 - 0.4, -2, Z, SHADE); k.box(u0, u1, v0, v1, E - 0.25, E, GREEN); const mid = (v0 + v1) / 2, h = (v1 - v0) / 2, c = [k.at(u0, v0, E), k.at(u1, v0, E), k.at(u1, v1, E), k.at(u0, v1, E)], p = k.at(u0 + h, mid, ridge), q = k.at(u1 - h, mid, ridge); m.face([c[0], c[1], q, p], ROOF); m.face([c[1], c[2], q], ROOF); m.face([c[2], c[3], p, q], ROOF); m.face([c[3], c[0], p], ROOF); };
  wing(a, -20.4, 21.2, 4.4, 15, 9.2); wing(a, -20.8, 21, -16.3, -6.7, 8.9); wing(b, -16.2, 14.8, -21, -10.7, 9.1); wing(b, -16.2, 14.8, 11.3, 20.4, 8.8); wing(b, -16.6, 15.8, -3.4, 4.1, 8.6);
  for (const [v, s] of [[14.5, 1], [-15.8, -1]]) for (let u = -18; u <= 18.1; u += 3) if (Math.abs(u) > 2) windowIn(a, u, s * Math.abs(v), Z + 0.5, 1.2, 2.4, GREEN);
  for (const e of [20.7, -20.3]) for (let v = -13.5; v <= 13; v += 3.3) doorIn(a, e, v, Z + 0.5, 1.2, 2.4, GREEN);
  for (const [v, s] of [[14.5, 1], [-15.8, -1]]) { const w = axis(m, [0, 0], b.turn); doorIn(w, v, 0, Z, 2, 3, GREEN); steps(w, v, v + s * 3, 2.6, 0, Z, SHADE, 5); }
  m.save("r19977094", "Ubon Ratchathani National Museum", `The outline and its two courtyards are from OpenStreetMap. That it has one raised floor, plastered brick walls and a hipped roof, and faces north, is from the Fine Arts Department (http://www.virtualmuseum.finearts.go.th/ubonratchathani/index.php/th/about-us/10-about-us.html). The wall and window colors are from "Ubonratchatani National museum - panoramio.jpg" on Wikimedia Commons. No open photo shows the outside, so the height of about 9 m, the color of the roof and the windows are our best guess.`, { building: "r19977094" });
}

// Wat Maha Wanaram: a simple shape of the large hall, facing south, whose roofs step up to a golden spire. The carved gables, columns and statues are left out.
{
  const m = model([15.23494, 104.863445]), a = axis(m, [0, 4], deg(-95.6)), Z = 0.8;
  a.box(-20.5, 17.8, -12.8, 12.8, -2, Z, SHADE); a.box(-19.4, 13.6, -11.6, 11.6, Z, 6.2, SAND); a.box(13.6, 21.2, -4.6, 4.6, Z, 5.2, SAND);
  // The lowest roof goes all around, and each gable above it is shorter, narrower and higher.
  a.skirt(-20.8, 14.6, -13, 13, 5.6, 7.4, 2.6, PALE, GOLD);
  for (const [u0, u1, w, e, r] of [[12, 22.2, 5.6, 4.7, 10.2], [9, 17.6, 6.4, 6, 12], [-14.6, 12.4, 10.2, 6.8, 17.4], [-11.6, 8.6, 9, 8.8, 18.6], [-8.8, 5.6, 7.8, 10.8, 19.6]]) a.gable(u0, u1, 0, w, e, r, PALE, GOLD, SAND);
  tower(m, a.flat(-1.6, 0), 4, a.turn, [[18.5, 1.7 * Q, GOLD], [20.4, 1.5 * Q, GOLD], [20.6, 1.1 * Q, GOLD], [23, 0.8 * Q, BRIGHT], [23.2, 0.6 * Q, BRIGHT], [27, 0.2 * Q, BRIGHT], [30, 0.03, BRIGHT]]);
  doorIn(a, 21.2, 0, Z, 3, 3.4, GOLD); for (const s of [11.6, -11.6]) for (let u = -17; u < 13; u += 4.2) windowIn(a, u, s, Z + 1, 1.3, 2.4, GOLD);
  m.save("w556961845", "Wat Maha Wanaram", `A simple shape, because the hall is recent and its maker is unknown: the carved gables, columns and statues are left out. The outline is from OpenStreetMap. The roofs, the height of about 30 m to the tip and the colors are estimated from "Phra Wihan, Wat Maha Wanaram 20251227.jpg", "Phra Wihan, Wat Maha Wanaram 20251227 (II).jpg" and "Wat Maha Wanaram 2.jpg" on Wikimedia Commons, with the outline as the scale.`);
}

// Wat Si Ubon Rattanaram: a simple shape of the cross-shaped hall, facing east, with orange roofs.
{
  const m = model([15.227486, 104.856174]), a = axis(m, [0, 0], 0), b = axis(m, [-1.5, 0], PI / 2), Z = 1.2;
  a.box(-17, 17.5, -7, 7, -2, Z, SHADE); a.box(-8.5, 5.5, -17.2, 17.2, -2, Z, SHADE); steps(a, 17.4, 20, 3.4, 0, Z, SHADE, 4);
  a.box(-15, 13.4, -4.8, 4.8, Z, 8.6, CREAM); b.box(-10.5, 10.5, -5, 5, Z, 7.4, CREAM); b.box(-16, 16, -4.2, 4.2, Z, 5, CREAM);
  for (const v of [-4.2, -2.2, 2.2, 4.2]) a.box(16, 16.8, v - 0.35, v + 0.35, Z, 8.4, GOLD); doorIn(a, 13.4, 0, Z, 2, 4, ORANGE);
  for (const v of [-7.7, 7.7]) doorIn(axis(m, [3.5, v], 0), 0, 0, Z + 1, 1.4, 2.6, ORANGE); for (const s of [4.8, -4.8]) for (const u of [-13, -10, 7.5, 10.5]) windowIn(a, u, s, Z + 1, 1.3, 2.8, ORANGE);
  for (const [k, u0, u1, w, e, r] of [[b, -16.8, 16.8, 5.3, 4.6, 9.6], [b, -11.4, 11.4, 6, 6.8, 13.2], [b, -8.4, 8.4, 5, 8.6, 14.4], [a, -16.4, 17.2, 6, 7.6, 14.6], [a, -13.4, 13.8, 5, 9.6, 16.2]]) k.gable(u0, u1, 0, w, e, r, ORANGE, RUST, "#dcb45c");
  spike(m, [17.2, 0], 14.8, 2.6, GOLD);
  m.save("w1562170553", "Wat Si Ubon Rattanaram", `A simple shape, because the hall's age and maker are unknown: the carving is left out. The cross-shaped outline is from Overture (Google Open Buildings), and that it is this hall comes from where "Wat Sri Ubon Rattanaram.jpg" was taken. The roofs, the height of about 17 m and the colors are estimated from that photo on Wikimedia Commons, with the outline as the scale.`);
}
