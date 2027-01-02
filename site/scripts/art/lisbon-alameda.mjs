// The ground of the Alameda Dom Afonso Henriques in Lisbon, in front of the Fonte Luminosa and behind it: lawns, paving, paths, the streets around them with their paint, and what stands on them.
//   BY=your-github-username node --experimental-strip-types site/scripts/art/lisbon-alameda.mjs
// Run it again after the ground or the streets there change, and after lisbon-fonte-ground.mjs. Where the shapes come from is in places/pt/lisbon/SOURCES.md.
import { readFileSync, writeFileSync } from "node:fs";
import { ShapeUtils, Vector2 } from "three";
import { along, paver } from "./paving.mjs";
import { picture, roll, wrap } from "./ribbon.mjs";
import { area, cut, inset } from "./square.mjs";

const D = JSON.parse(readFileSync(new URL("./lisbon-alameda.json", import.meta.url), "utf8")), place = paver("places/pt/lisbon", "lisbon-alameda.mjs");
const { abs, cos, floor, hypot, max, min, PI, round, sin } = Math;
/** Meters over the map's ground. The streets lie over the map's own, and the sidewalks over its raised ones. Away from the streets the park lies low, so nobody sinks in. */
const ROAD = 0.07, CURB = 0.21, PARK = 0.08;
const sides = D.asphalt.flat().flatMap((r) => r.map((p, i) => [p, r[(i + 1) % r.length]]));
const beside = ([x, y]) => sides.reduce((best, [[a, b], [c, d]]) => { if (min(a, c) - x > 8 || x - max(a, c) > 8 || min(b, d) - y > 8 || y - max(b, d) > 8) return best; const t = max(0, min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2 || 1))); return min(best, hypot(a + t * (c - a) - x, b + t * (d - b) - y)); }, 99);
const park = (p) => PARK + (CURB - PARK) * max(0, min(1, (7.5 - beside(p)) / 3.5)), fixed = (h) => () => h;

// ---------- Paving stones: small setts of limestone by the streets, and gray and pink ones along the lawns ----------
const setts = (base, spread) => (s, v) => { const x = s / 0.125, y = v / 0.125, i = floor(x) % 32, j = floor(y) % 32, joint = min(wrap(x, 1), wrap(y, 1)) < 0.13, t = (joint ? 0.8 : 0.93 + 0.14 * roll(i, j)); return base.map((c, k) => (c + spread * (roll(i + 7 * k, j) - 0.5)) * t); };
const look = (color) => picture({ long: 4, wide: 4, pixels: [512, 512], color });
const LIGHT = await look(setts([196, 186, 170], 8)), GRAY = await look((s, v) => { const c = setts([160, 151, 145], 12)(s, v); return wrap(s, 2) < 0.09 || wrap(v, 4) < 0.09 ? c.map((n) => n * 1.14) : c; });
const axis = along([[3060, 3130], [3060 + 100 * cos(0.0754), 3130 + 100 * sin(0.0754)]]), o = axis.at(0, 0), e = axis.at(1, 0).map((v, i) => v - o[i]);
/** Meters along the Alameda and to its right, for the rows of stones. */
const row = ([x, y]) => [(x - o[0]) * e[0] + (y - o[1]) * e[1], (x - o[0]) * e[1] - (y - o[1]) * e[0]];

/** Cuts shapes with holes into triangles of at most `step` meters, so that they follow the ground. */
function pieces(shapes, step, add) {
  for (const shape of shapes) {
    const rings = shape.map((r, i) => (area(r) > 0 === (i === 0) ? r : [...r].reverse())), all = rings.flat(), [first, ...rest] = rings.map((r) => r.map((p) => new Vector2(...p)));
    for (const t of ShapeUtils.triangulateShape(first, rest)) {
      let T = t.map((i) => all[i]); if (area(T) < 0) T = T.reverse();
      const [x, y] = [0, 1].map((k) => T.map((p) => p[k]));
      for (let i = floor(min(...x) / step); i * step < max(...x); i++) for (let j = floor(min(...y) / step); j * step < max(...y); j++) {
        const P = [(p) => p[0] - i * step, (p) => (i + 1) * step - p[0], (p) => p[1] - j * step, (p) => (j + 1) * step - p[1]].reduce((s, f) => (s.length ? cut(s, f) : s), T);
        for (let k = 2; k < P.length; k++) if (area([P[0], P[k - 1], P[k]]) > 1e-4) add([P[0], P[k - 1], P[k]]);
      }
    }
  }
}
const center = [3130, 3155], ID = "w245368084";
await place.model({
  at: center, id: "alameda", name: "Alameda Dom Afonso Henriques", building: ID, credit: "Direção-Geral do Território, Ortofotos 2025",
  notes: "The outlines of the lawns, the paving, the playground, the vents, the metro stairs and the curbs, and the places of the lamps and bus shelters, are from the national aerial photo of 2025. So is where the grass is worn, as in June 2025, in softer colors. Estimated: the size of the stones, the heights of everything that stands there, the lines between the lanes, some crossings, and the ground under the pines on the hill, which hide it in the photo.",
}, ({ near, far, pictures, put, stop }) => {
  const at = (h) => (p) => put(p[0], p[1], h(p));
  const lay = (shapes, paint, h, { step = 4, plain, edge } = {}) => {
    if (typeof paint === "string") pieces(shapes, step, (t) => near.tri(paint, ...t.map(at(h))));
    else { let one = pictures.find((p) => p.look === paint); if (!one) pictures.push(one = { ...paint.bands[0], look: paint, position: [], uv: [] }); pieces(shapes, step, (t) => { one.position.push(...t.flatMap(at(h))); one.uv.push(...t.flatMap((p) => row(p).map((v) => v / 4))); }); }
    if (plain) pieces(shapes, 16, (t) => far.tri(plain, ...t.map(at(fixed(0.16)))));
    if (edge) for (const shape of shapes) for (const [k, r] of shape.entries()) { const P = area(r) > 0 === (k === 0) ? r : [...r].reverse(); P.forEach((p, i) => { const q = P[(i + 1) % P.length], n = max(1, Math.ceil(hypot(q[0] - p[0], q[1] - p[1]) / 4)), s = (j) => [0, 1].map((m) => p[m] + ((q[m] - p[m]) * j) / n); for (let j = 0; j < n; j++) { const [a, b] = [s(j), s(j + 1)]; if (beside([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]) > 0.6) continue; const [w, x, y, z] = [put(...a, 0), put(...b, 0), at(h)(b), at(h)(a)]; near.tri(edge, w, x, y); near.tri(edge, w, y, z); } }); }
  };
  const STONE = "stone #cfc7b8", EDGE = "stone #b9b3a8";
  lay(D.asphalt, "paint #5d5e62", fixed(ROAD));
  lay(D.cycle, "paint #5c917a", fixed(ROAD + 0.02)); lay(D.paint, "paint #e4e3dd", fixed(ROAD + 0.03), { step: 8 });
  lay(D.sidewalk, LIGHT, fixed(CURB), { edge: EDGE }); lay(D.light, LIGHT, park, { edge: EDGE, plain: "plain #c4baaa" }); lay(D.paving, GRAY, park, { edge: EDGE, plain: "plain #a0978f" });
  lay(D.rim, STONE, (p) => park(p) + 0.04);
  for (const [i, c] of ["#617d3d", "#68803f", "#6f8341", "#778643", "#7f8946", "#878b48", "#8f8d4b"].entries()) lay(D.grass[i], `lawn ${c}`, park, { plain: `plain ${c}` });
  // The hill behind the terrace.
  lay(D.wood, "planting #6f6a45", park, { step: 2, plain: "plain #6f6a45" }); lay(D.hill, "lawn #6f8246", park, { step: 2, plain: "plain #6f8246" }); lay(D.paths, LIGHT, (p) => park(p) + 0.03, { step: 2, plain: "plain #c4baaa" });

  /** A low wall on an outline, from `h0` to `h1` meters over the ground, with a lid. */
  const block = (to, paint, ring, h0, h1, lid = paint) => { const P = area(ring) > 0 ? ring : [...ring].reverse(); P.forEach((p, i) => { const q = P[(i + 1) % P.length], [a, b, c, d] = [put(...p, h0), put(...q, h0), put(...q, h1), put(...p, h1)]; to.tri(paint, a, b, c); to.tri(paint, a, c, d); }); if (lid) pieces([[P]], 99, (t) => to.tri(lid, ...t.map((p) => put(...p, h1)))); };
  const wall = (to, paint, ring, thick, h) => { const P = area(ring) > 0 ? ring : [...ring].reverse(), Q = inset(P, thick); P.forEach((p, i) => block(to, paint, [p, P[(i + 1) % P.length], Q[(i + 1) % P.length], Q[i]], 0, h)); return Q; };
  // Vents of the metro and the car park under the lawns: dark gratings in a frame of stone.
  for (const v of D.vents) { block(near, STONE, inset(v, -0.45), 0, 0.3); block(near, "metal #4b5054", inset(v, 0.05), 0.3, 0.33); }
  for (const s of D.stone) block(near, STONE, s, 0, 0.45);
  // The stairs down to the metro. What is below the street isn't drawn, only a dark floor inside the parapet.
  for (const m of D.metro) { const q = wall(near, "stone #d6cfc1", m, 0.3, 1.05); block(near, "stone #3b3a39", q, 0, 0.12); block(far, "stone #d6cfc1", m, 0, 1.05); stop(inset(m, 0.1)); }
  // The playground: a white bench around pale, soft ground, and a dome to climb on.
  const n = D.play.length, ring = (rx) => { const c = D.play.reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n], [0, 0]); return D.play.map((p) => [c[0] + (p[0] - c[0]) * rx, c[1] + (p[1] - c[1]) * rx]); }, outer = ring(1), inner = ring(0.93);
  for (let i = 0; i < n; i++) if (i < 33 || i > 35) { const k = (i + 1) % n; block(near, "paint #eceae4", [outer[i], outer[k], inner[k], inner[i]], 0, 0.45); }
  lay([[ring(0.94)]], "stone #c6b294", fixed(0.1), { plain: "plain #c6b294" });
  const dome = [[3.6, 0], [3.3, 0.35], [2.5, 0.62], [1.4, 0.78], [0.2, 0.84]], spin = ([r, h]) => Array.from({ length: 20 }, (_, i) => put(D.dome[0] + r * 0.5 * cos((i * PI) / 10), D.dome[1] + r * 0.5 * sin((i * PI) / 10), h * 0.95));
  near.skin("paint #c9d3d2", dome.map(spin));
  // Tall lamps along the lawns.
  const post = (x, y, r, h0, h1, top = r) => [[r, h0], [top, h1]].map(([q, h]) => Array.from({ length: 8 }, (_, i) => put(x + q * cos((i * PI) / 4), y + q * sin((i * PI) / 4), h)));
  const square = (x, y, r) => [[x - r, y - r], [x + r, y - r], [x + r, y + r], [x - r, y + r]];
  for (const [x, y] of D.lamps) {
    near.skin("paint #55595a", post(x, y, 0.11, 0, 9, 0.07)); near.skin("stone #bdb6a9", post(x, y, 0.34, 0, 0.35)); near.skin("paint #55595a", post(x, y, 0.5, 9.14, 9.24, 0.42)); near.skin("lamp #fff0cf", post(x, y, 0.3, 8.85, 9.14, 0.36));
    far.skin("plain #55595a", post(x, y, 0.1, 0, 9).map((r) => r.filter((_, i) => i % 2 === 0))); stop(square(x, y, 0.15));
  }
  // Bus shelters: a roof on posts, and glass behind the bench. They stand along their street.
  for (const [x, y, long, west] of D.shelters) {
    const a = west ? 1.65 : 1.45, u = [cos(a), sin(a)], v = [-u[1], u[0]], back = west ? -1 : x < 2990 ? 1 : -1, p = (s, t) => [x + u[0] * s + v[0] * t, y + u[1] * s + v[1] * t], box = (s0, s1, t0, t1) => [p(s0, t0), p(s1, t0), p(s1, t1), p(s0, t1)], h = long / 2, B = 0.62 * back;
    block(near, "paint #3f4447", box(-h, h, -0.85, 0.85), 2.45, 2.58); pieces([[box(-h, h, -0.85, 0.85)]], 99, (t) => near.tri("paint #3f4447", ...[...t].reverse().map((q) => put(...q, 2.45))));
    for (const s of [-h + 0.15, h - 0.15, ...(long > 5 ? [0] : [])]) block(near, "paint #3f4447", box(s - 0.05, s + 0.05, B - 0.05, B + 0.05), 0, 2.46);
    block(near, "glass #9fb4b8", box(-h + 0.2, h - 0.2, B - 0.02, B + 0.02), 0.35, 2.2); block(near, "paint #8b8e8e", box(-h + 0.5, h - 0.5, min(B, B - 0.45 * back), max(B, B - 0.45 * back)), 0.58, 0.64);
    block(far, "plain #7f8b8e", box(-h, h, B - 0.1, B + 0.1), 0, 2.58); stop(box(-h + 0.1, h - 0.1, B - 0.1, B + 0.1));
  }
});
place.finish("Lawns, paving and streets of the Alameda Dom Afonso Henriques");

// The houses along these streets and the kiosk get the heights of the laser scan, in place of estimates.
const file = "places/pt/lisbon/scene.json", scene = JSON.parse(readFileSync(file, "utf8")), high = new Map(D.heights.map(([id, x, y, h]) => [`${id},${x},${y}`, h * 2]));
let houses = 0;
for (const b of scene.buildings) { const h = high.get(`${b[0]},${b[2]},${b[3]}`); if (h) { b[1] = h; houses++; } }
for (const p of scene.parts) if (p[9] === "w830861761") p[0] = 9;
writeFileSync(file, JSON.stringify(scene));
console.log(`${houses} of ${high.size} houses have the height of the laser scan.`);
