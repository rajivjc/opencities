// The Gateway Arch in St. Louis, drawn from the equation that the National Park Service publishes for it.
// The curve: https://www.nps.gov/jeff/planyourvisit/mathematical-equation.htm (checked December 26, 2026). The height of 630 feet: https://www.nps.gov/jeff/faqs.htm.
// Every cut through it is a triangle with three equal sides, flat on the outside and with a corner toward the inside. The triangles stand square to the curve and get smaller toward the top.
// Where it stands is from OpenStreetMap, checked against the 2017 USGS laser scan. The plates' colors, the windows' spacing and the beacon are estimated from openly licensed photos.
// Run with: node site/scripts/art/gateway-arch.mjs places/us/st-louis
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { addLandmark, addToScene, saveModel } from "../../../packages/opencities/src/builder/landmark.mjs";
import { glb, plus, shape } from "./tools.mjs";

const { PI, cosh, sinh, cos, sin, sqrt, hypot, abs } = Math, FOOT = 0.3048;
const folder = process.argv[2] ?? "places/us/st-louis";
/** The park's own numbers, in feet: the highest point of the middle line, the area of a cut at the foot and at the top, and half the distance between the feet. */
const RISE = 625.0925, WIDE = 1262.6651, SLIM = 125.1406, HALF = 299.2239, C = Math.acosh(WIDE / SLIM), A = RISE / (WIDE / SLIM - 1);
/** The middle of the Arch, and the compass direction from its south leg to its north leg. */
const AT = [38.624605, -90.18497], NORTH = 17.8;

/** One cut through the Arch, `x` feet from its middle: its three corners in meters along, up and across. The first two are on the outside. */
export function cut(x, shrink = 0) {
  const h = RISE - A * (cosh((C * x) / HALF) - 1), slope = -((A * C) / HALF) * sinh((C * x) / HALF), long = hypot(1, slope), out = [-slope / long, 1 / long];
  const side = sqrt((4 * (WIDE - ((WIDE - SLIM) * h) / RISE)) / sqrt(3)) - shrink, flat = side / (2 * sqrt(3)), tip = side / sqrt(3);
  return [[x + out[0] * flat, h + out[1] * flat, side / 2], [x + out[0] * flat, h + out[1] * flat, -side / 2], [x - out[0] * tip, h - out[1] * tip, 0]].map((p) => p.map((v) => v * FOOT));
}
/** From meters along, up and across to the model's own east, up and south. */
const turn = (NORTH * PI) / 180, place = ([a, up, b]) => [a * sin(turn) + b * cos(turn), up, -(a * cos(turn) - b * sin(turn))];

/** Spots along the curve, `step` meters apart, from the south leg to the north one. Below the ground each leg goes straight on. */
function stops(step) {
  const xs = [];
  for (let x = -HALF; x < HALF; ) { xs.push(x); x += step / FOOT / hypot(1, ((A * C) / HALF) * sinh((C * x) / HALF)); }
  // Both halves are the same, mirrored in the middle.
  const south = xs.filter((x) => x < -4), north = south.map((x) => -x).reverse();
  return [...south, 0, ...north];
}
const below = (ring, next, deep) => ring.map((p, i) => { const d = next[i].map((v, j) => v - p[j]), k = deep / abs(d[1]); return p.map((v, j) => v - d[j] * k); });

/** Steel plates catch the light a little differently from one another. After dark, floodlights in the ground light the two faces that look down and inward, so those are "lamp". The outer face mirrors the sky. */
const OUTER = ["metal #e3e6e8", "metal #dee2e4", "metal #e8eaec", "metal #dadee1"], INNER = ["lamp #e4e4e2", "lamp #e0e1df", "lamp #e8e8e5", "lamp #dddedd"];
const pick = (i, face) => (face ? INNER : OUTER)[(i * 7 + face * 3 + ((i * i) % 5)) % 4];

export function arch() {
  const s = shape(), rings = stops(3.66).map((x) => cut(x));
  rings.unshift(below(rings[0], rings[1], 6)); rings.push(below(rings.at(-1), rings.at(-2), 6));
  // Each face bends smoothly along the curve, so its light must change smoothly too, or the two halves of every plate show as a zigzag.
  const at = rings.map((r) => r.map(place)), normals = new Map(), unit = (v) => v.map((q) => q / hypot(...v)), less = (p, q) => p.map((v, j) => v - q[j]);
  const facing = at.map((r, i) => [0, 1, 2].map((f) => {
    const n = (f + 1) % 3, [u, w] = [less(r[n], r[f]), less(plus(at[Math.min(i + 1, at.length - 1)][f], at[Math.min(i + 1, at.length - 1)][n], 1), plus(at[Math.max(i - 1, 0)][f], at[Math.max(i - 1, 0)][n], 1))], c = unit([u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]);
    const out = less(plus(r[f], r[n], 1).map((v) => v / 2), r[(f + 2) % 3]);
    return c[0] * out[0] + c[1] * out[1] + c[2] * out[2] < 0 ? c.map((v) => -v) : c;
  }));
  for (let i = 0; i + 1 < rings.length; i++) {
    const [a, b] = [rings[i], rings[i + 1]].map((r) => r.map(place));
    for (let f = 0; f < 3; f++) {
      // Two plates side by side all the way up, so every corner meets another one.
      const n = (f + 1) % 3, p = [a[f], a[n], b[n], b[f]], across = 2;
      for (let k = 0; k < across; k++) {
        const on = (u, v, t) => u.map((q, j) => q + (v[j] - q) * t), [t0, t1] = [k / across, (k + 1) / across];
        const m = pick(i + k * 5, f), [x, y] = [facing[i][f], facing[i + 1][f]];
        // Corners go around so that the outside is in front, or the light treats the top as a roof seen from below.
        s.quad(m, on(p[3], p[2], t0), on(p[3], p[2], t1), on(p[0], p[1], t1), on(p[0], p[1], t0));
        if (!normals.has(m)) normals.set(m, []);
        normals.get(m).push(...y, ...y, ...x, ...y, ...x, ...x);
      }
    }
  }
  // Sixteen small windows on each side of the deck at the top.
  for (const side of [1, -1]) for (let i = 0; i < 16; i++) {
    const x = (i - 7.5) * 3.9, [o1, o2, inner] = cut(x), edge = side > 0 ? o1 : o2, away = [inner[0] - edge[0], inner[1] - edge[1], inner[2] - edge[2]], long = hypot(...away), down = away.map((v) => v / long);
    // Straight out from the sloping face.
    const out = [0, -0.5, side * sqrt(3) / 2], mid = plus(plus(edge, down, long * 0.42), out, 0.03), w = 0.34, h = 0.1;
    const q = [[-w, -h], [w, -h], [w, h], [-w, h]].map(([m, n]) => place([mid[0] + m, mid[1] + down[1] * n, mid[2] + down[2] * n]));
    s.quad("glass #39434b", ...(side > 0 ? q : [...q].reverse())); s.quad("glass #39434b", ...(side > 0 ? [...q].reverse() : q));
  }
  // The red light for aircraft at the very top.
  const [t1, t2] = cut(0), top = [0, t1[1], (t1[2] + t2[2]) / 2];
  s.bar("metal #8d9194", place([0, top[1] - 0.1, 0]), place([0, top[1] + 0.55, 0]), 0.3); s.bar("lamp #d8473a", place([0, top[1] + 0.55, 0]), place([0, top[1] + 0.95, 0]), 0.34);
  return { ...s, normals };
}

/** The lowest 11 m of a leg, just inside the steel, so people walk into a wall there and not through it. */
function leg(end) {
  const s = shape(), xs = stops(3.66), from = end < 0 ? xs.slice(0, 4) : xs.slice(-4).reverse(), rings = from.map((x) => cut(x, 1));
  rings.unshift(below(rings[0], rings[1], 5));
  s.skin("metal #c3c7ca", rings.map((r) => (end > 0 ? r : [...r].reverse()).map(place)), { base: true });
  return s;
}

if (process.argv[1]?.endsWith("gateway-arch.mjs")) {
  const SELF = "https://github.com/william-wei-zhu/opencities/blob/main/site/scripts/art/gateway-arch.mjs", dir = mkdtempSync(join(tmpdir(), "gateway-arch-")), read = (f) => JSON.parse(readFileSync(join(folder, f), "utf8"));
  const about = "Drawn in code from the National Park Service's published equation: a weighted catenary, cut as a triangle, 630 feet high and wide. The plates' colors, the windows and the light on top are estimated from openly licensed photos. The park's page on rights (https://home.nps.gov/jeff/historyculture/copyright.htm, read December 26, 2026) covers its library and archives and says nothing that restricts the Arch's shape.";
  try {
    for (const [id, name, building, s, notes, fields] of [
      ["gateway-arch", "Gateway Arch", "r12813920", arch(), about, { open: true, hollow: true }],
      ["gateway-arch-south-leg", "Gateway Arch, south leg", "w1419494407", leg(-1), "The lowest part of the south leg, just inside the steel of the Gateway Arch, so people can't walk through it.", {}],
      ["gateway-arch-north-leg", "Gateway Arch, north leg", "w1419494409", leg(1), "The lowest part of the north leg, just inside the steel of the Gateway Arch, so people can't walk through it.", {}],
    ]) {
      const file = join(dir, `${id}.glb`);
      writeFileSync(file, glb(s));
      await addLandmark(folder, file, { id, name, building, at: AT, by: "trxphxle", source: SELF, credit: "OpenCities, from the National Park Service's equation", license: "ODbL-1.0", notes }, console.log);
      const { corners, faces, ...rest } = read(`models/${id}.json`), made = { ...rest, ...fields };
      saveModel(folder, { ...made, corners, faces });
      writeFileSync(join(folder, "scene.json"), JSON.stringify(addToScene(read("scene.json"), { ...made, corners, faces }, read("place.json").center)));
    }
  } finally { rmSync(dir, { recursive: true }); }
}
