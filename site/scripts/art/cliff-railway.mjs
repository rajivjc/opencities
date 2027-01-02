// The Lynton and Lynmouth Cliff Railway: two tracks straight up the cliff, and the two cars that balance each other with tanks of water.
// The line follows OpenStreetMap, and its slope the Environment Agency's laser scan, which climbs 122 m over 219 m. The map's own ground is lowered along the line, so run this again after npm run new, and only once each time.
// The gauge of 1.143 m comes from OpenStreetMap. The cars' size, shape and colors, and the walls beside the track, are estimates.
// Run with: node site/scripts/art/cliff-railway.mjs places/gb/exmoor-national-park
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { addLandmark } from "../../../packages/opencities/src/builder/landmark.mjs";
import { around, lowered } from "./scan-ground.mjs";
import { glb, shape } from "./tools.mjs";

const { abs, hypot, max, round } = Math;
const [folder, keep] = process.argv.slice(2), read = (f) => JSON.parse(readFileSync(join(folder, f), "utf8"));
const FOOT = [51.2316264, -3.8323694], TOP = [51.2313042, -3.8354722], AT = [0, 1].map((i) => (FOOT[i] + TOP[i]) / 2), map = around(AT, read("place.json").center);
const [e, n] = map.from(TOP), HALF = hypot(e, n), LONG = 2 * HALF, u = [e / HALF, n / HALF], side = [-u[1], u[0]], SLOPE = 122 / LONG, line = (t) => 71.3 + SLOPE * t;
/** The railway runs in a cutting that the map's ground is too coarse to know, so that ground is lowered along the line. */
const spots = [];
for (let t = -HALF; t <= HALF; t += 3) for (const v of [-4, -2, 0, 2, 4]) spots.push([t * u[0] + v * side[0], t * u[1] + v * side[1], line(t) - 0.3]);
const scene = lowered(read("scene.json"), map.offset, spots, ([x, y]) => abs(x * side[0] + y * side[1]) < 42 && abs(x * u[0] + y * u[1]) < HALF + 25, (q, was) => was - 12), land = map.land(scene.hills), LOW = [-HALF * u[0], -HALF * u[1]], base = land(LOW);
writeFileSync(join(folder, "scene.json"), JSON.stringify(scene));
// Heights count from the foot of the line, because the light version people see from far away lays whatever is lower flat on the ground.
/** A point `t` meters up the line from its middle, `v` meters to its left and `h` meters above the sea. */
const P = (t, v, h) => [t * u[0] + v * side[0] - LOW[0], h - base, -(t * u[1] + v * side[1] - LOW[1])];

// One straight slope, as in the scan, lifted where the map's ground would still cover it.
let lift = 0;
for (let t = -HALF + 6; t <= HALF - 6; t += 3) for (const v of [-3.4, 0, 3.4]) lift = max(lift, land([t * u[0] + v * side[0], t * u[1] + v * side[1]]) + 0.25 - line(t));
const rail = (t) => line(t) + lift, s = shape();
console.log(`The track lies ${lift.toFixed(1)} m higher than in the scan`);
const BED = "stone #857f75", WALL = "ashlar #7a746a", GRASS = "grass #5f6d42", SLEEPER = "paint #554a3f", STEEL = "metal #a3a6a8", GREEN = "paint #24513a", CREAM = "paint #e8dfc6", ROOF = "paint #d9d4c6", GLASS = "glass #3d4a50", IRON = "metal #2f3332", OAK = "paint #6a4a30";
/** A block along the line between two spots, `v0` to `v1` across it, with its floor and top above the rails. Without `level` it leans with the slope. */
const block = (m, t0, t1, v0, v1, y0, y1, level) => {
  const h = (t, y) => (level === undefined ? rail(t) : level) + y, a = [[t0, v1], [t0, v0], [t1, v0], [t1, v1]], ring = (y) => a.map(([t, v]) => P(t, v, h(t, y)));
  s.skin(m, [ring(y0), ring(y1)], { base: true });
};
for (let i = 0; i < 24; i++) {
  const t0 = -HALF + (LONG * i) / 24, t1 = -HALF + (LONG * (i + 1)) / 24;
  block(BED, t0, t1, -3.1, 3.1, -9, -0.18);
  for (const e of [-1, 1]) {
    block(WALL, t0, t1, ...(e < 0 ? [-3.55, -3.1] : [3.1, 3.55]), -9, 0.75);
    // A grassy bank slopes from the wall down to the hill.
    const q = [[3.5, 0.55], [9, -5.5]].map(([v, y]) => [P(t0, v * e, rail(t0) + y), P(t1, v * e, rail(t1) + y)]);
    if (e > 0) s.quad(GRASS, q[0][0], q[0][1], q[1][1], q[1][0]); else s.quad(GRASS, q[0][1], q[0][0], q[1][0], q[1][1]);
  }
}
for (const c of [-1.5, 1.5]) {
  for (let t = -HALF + 0.6; t < HALF - 0.5; t += 0.95) block(SLEEPER, t, t + 0.24, c - 1.05, c + 1.05, -0.2, -0.05);
  for (const r of [-0.5715, 0.5715]) block(STEEL, -HALF, HALF, c + r - 0.05, c + r + 0.05, -0.06, 0.08);
}
/** One car: a level cabin on a frame that follows the slope, with the water tank underneath. */
function car(t, c) {
  const L = 2.9, W = 1.2, floor = rail(t + L) + 0.55, from = rail(t - L) + 0.3;
  // The frame is a wedge, because the cabin is level and the track isn't.
  const wedge = (v0, v1, m) => { const A = P(t - L, v0, from), B = P(t + L, v0, rail(t + L) + 0.3), C = P(t + L, v0, floor), D = P(t - L, v0, floor), [a, b, d, e] = [P(t - L, v1, from), P(t + L, v1, rail(t + L) + 0.3), P(t + L, v1, floor), P(t - L, v1, floor)]; s.quad(m, A, B, C, D); s.quad(m, b, a, e, d); s.quad(m, a, A, D, e); s.quad(m, B, b, d, C); s.quad(m, b, B, A, a); };
  wedge(c - W + 0.15, c + W - 0.15, IRON);
  const at = (m, t0, t1, v0, v1, y0, y1) => block(m, t + t0, t + t1, c + v0, c + v1, y0, y1, floor);
  at(OAK, -L - 1.1, L + 0.3, -W - 0.1, W + 0.1, 0, 0.14);
  at(GREEN, -L + 0.3, L, -W, W, 0.14, 1.15); at(CREAM, -L + 0.28, L + 0.02, -W - 0.02, W + 0.02, 1.1, 1.2);
  at(GLASS, -L + 0.36, L - 0.06, -W + 0.06, W - 0.06, 1.2, 2.15);
  for (let i = 0; i <= 5; i++) { const x = -L + 0.3 + ((2 * L - 0.42) * i) / 5; for (const e of [-1, 1]) at(CREAM, x, x + 0.12, ...(e < 0 ? [-W, -W + 0.12] : [W - 0.12, W]), 1.2, 2.15); }
  for (const x of [-L + 0.3, L - 0.12]) at(CREAM, x, x + 0.12, -0.06, 0.06, 1.2, 2.15);
  at(GREEN, -L + 0.28, L + 0.02, -W - 0.02, W + 0.02, 2.15, 2.42); at(ROOF, -L - 0.9, L + 0.25, -W - 0.2, W + 0.2, 2.42, 2.58); at(ROOF, -L - 0.6, L, -W * 0.7, W * 0.7, 2.58, 2.72);
  // The open platform where the driver stands, on the downhill side.
  for (const e of [-1, 1]) { at(IRON, -L - 1.05, -L - 0.97, ...(e < 0 ? [-W, -W + 0.08] : [W - 0.08, W]), 0.14, 2.42); at(IRON, -L - 1.05, -L + 0.3, ...(e < 0 ? [-W, -W + 0.05] : [W - 0.05, W]), 0.95, 1.02); } at(IRON, -L - 1.05, -L - 1, -W, W, 0.95, 1.02);
}
car(-HALF * 0.42, -1.5); car(HALF * 0.42, 1.5);

const dir = keep ?? mkdtempSync(join(tmpdir(), "railway-")), file = join(dir, "cliff-railway.glb");
try {
  writeFileSync(file, glb(s));
  console.log(round([...s.sets.values()].reduce((n, l) => n + l.length / 9, 0)), "triangles");
  await addLandmark(folder, file, {
    id: "cliff-railway", name: "Lynton and Lynmouth Cliff Railway", building: "w60256296", at: map.spot(LOW), by: "jasoncartwright", source: "https://environment.data.gov.uk/survey", license: "ODbL-1.0", credit: "Environment Agency, LIDAR Composite 1 m (2022), edited by OpenCities",
    notes: "Drawn in code by site/scripts/art/cliff-railway.mjs. The line follows OpenStreetMap and its slope the Environment Agency's laser scan. The two cars, their colors and the walls beside the track are estimates.",
  }, console.log);
} finally { if (!keep) rmSync(dir, { recursive: true }); }
