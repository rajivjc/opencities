// Tarr Steps, the clapper bridge of big stone slabs over the River Barle.
// Its line and place follow OpenStreetMap. The 17 spans and the length of 55 m come from Historic England (https://historicengland.org.uk/listing/the-list/list-entry/1021325). The slabs, the piles of stones under them and the ones that lean against the piers are drawn by eye from openly licensed photos (https://www.geograph.org.uk/photo/1331947 and https://www.geograph.org.uk/photo/2446159), so no single stone is exact.
// The map draws the river as a narrow strip, because OpenStreetMap has only its middle line. So the river's bed and banks beside the bridge come along, from the Environment Agency's laser scan.
// The map's own ground is lowered under them, so run this again after npm run new, and only once each time:
//   node site/scripts/art/tarr-steps.mjs places/gb/exmoor-national-park
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { inside } from "../../../packages/opencities/src/builder/geo.mjs";
import { addLandmark } from "../../../packages/opencities/src/builder/landmark.mjs";
import { above } from "../../../packages/opencities/src/builder/england.mjs";
import { withShape } from "../../../packages/opencities/src/engine/tree-shapes.mjs";
import { apart, around, lowered, noise, scanned } from "./scan-ground.mjs";
import { along, cross, glb, mix, shape, sub, unit } from "./tools.mjs";

const { PI, abs, atan2, cos, floor, hypot, max, min, sign, sin } = Math;
const [folder, keep] = process.argv.slice(2), read = (f) => JSON.parse(readFileSync(join(folder, f), "utf8"));
const WEST = [51.0770486, -3.617952], EAST = [51.0772133, -3.6174883], AT = [0, 1].map((i) => (WEST[i] + EAST[i]) / 2), map = around(AT, read("place.json").center), ground = await scanned(AT, 90), turn = atan2(...[...map.from(EAST)].reverse());
/** The water under the bridge, in meters above the sea. It stands a little higher on the upstream side, which is the northwest. */
const WATER = 210.7, level = (x, y) => { const down = x * sin(turn) - y * cos(turn); return along([[-60, 211.05], [-1, 210.95], [4, 210.78], [9, 210.62], [16, 210.42], [60, 210.05]], down); };
/** The river and its banks, in meters east and north of the middle of the bridge. */
const EDGE = [[-46, 42], [-36, 12], [-27, -4], [-17, -16], [-7, -29], [2, -44], [46, -44], [47, -20], [38, -5], [31, 6], [28, 22], [14, 34], [-8, 44]], WIDER = 16;
/** How far a spot is inside the rim of the drawn ground, which lies a little beyond that edge, or less than 0 outside it. */
const within = (q) => (inside(q, EDGE) ? WIDER + apart(q, EDGE) : WIDER - apart(q, EDGE));
const scene = (() => {
  const spots = [];
  for (let x = -64; x <= 64; x += 3) for (let y = -62; y <= 62; y += 3) if (within([x, y]) > 4) spots.push([x, y, ground(x, y) - 0.4]);
  return lowered(read("scene.json"), map.offset, spots, (q) => within(q) > 2, (q, was) => was - 5);
})(), land = map.land(scene.hills), base = land([0, 0]);
writeFileSync(join(folder, "scene.json"), JSON.stringify(scene));

// The map scatters trees over the woods, and one hid the bridge. Here they stand where the laser scan saw a crown, as tall as it was.
{
  const { up, n, half } = await above("first", AT, 90), file = join(folder, "trees.bin"), old = readFileSync(file), rows = new Int16Array(old.buffer.slice(old.byteOffset, old.byteOffset + old.length)), kept = [], from = (x, y) => [x / 2 - map.offset[0], y / 2 - map.offset[1]];
  for (let i = 0; i < rows.length; i += 3) if (within(from(rows[i], rows[i + 1])) < 0) kept.push(rows[i], rows[i + 1], rows[i + 2]);
  const before = kept.length;
  for (let r = 4; r + 4 < n; r++) for (let c = 4; c + 4 < n; c++) {
    const v = up[r * n + c], x = c + 0.5 - half, y = half - r - 0.5;
    if (v < 50 || v > 350 || within([x, y]) < 0) continue;
    let top = true;
    for (let j = -4; j <= 4 && top; j++) for (let i = -4; i <= 4; i++) { const o = up[(r + j) * n + c + i]; if (o > v || (o === v && (j < 0 || (!j && i < 0)))) { top = false; break; } }
    if (top) kept.push(Math.round((x + map.offset[0]) * 2), Math.round((y + map.offset[1]) * 2), withShape(v));
  }
  writeFileSync(file, Buffer.from(Int16Array.from(kept).buffer));
  console.log(`${(kept.length - before) / 3} trees from the scan instead of ${(rows.length - before) / 3}`);
}

const SPANS = 17, LONG = 55, DECK = 1.05, s = shape();
const GRAYS = ["cliff #8f8b80", "cliff #a19b8e", "cliff #7c7a71", "cliff #969084"], WET = ["cliff #5c5b54", "cliff #6b6961", "cliff #55564f"], MOSS = "cliff #6f7356";
/** Random numbers that are the same on every run. */
let seed = 7;
const roll = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + ((b - a) * (seed % 100000)) / 100000; }, pick = (l) => l[floor(roll(0, l.length))];

/** A worn stone: an uneven slab with eight sides and soft edges. `at` is its middle, `size` its length, height and width, `yaw` and `tilt` turn it, in radians. */
function stone(m, at, [long, tall, wide], yaw = 0, tilt = 0) {
  const n = 10, corner = Array.from({ length: n }, (_, i) => { const a = ((i + 0.5) / n) * 2 * PI, c = cos(a), d = sin(a), r = 1 / (abs(c) ** 7 + abs(d) ** 7) ** (1 / 7); return [c * r * roll(0.88, 1.04), d * r * roll(0.86, 1.04)]; }), lean = [roll(-0.05, 0.05), roll(-0.05, 0.05)];
  const layer = (y, k) => corner.map(([u, v]) => {
    const x = (u * k * long) / 2, z = (v * k * wide) / 2, h = y * tall + (u * lean[0] + v * lean[1]) * tall * 2, X = x * cos(tilt) - h * sin(tilt), Y = x * sin(tilt) + h * cos(tilt);
    return [at[0] + X * cos(yaw) + z * sin(yaw), at[1] + Y, at[2] - X * sin(yaw) + z * cos(yaw)];
  });
  // Points run counterclockwise seen from above once the third axis is turned to the south.
  s.skin(m, [layer(-0.5, 0.88), layer(-0.3, 1), layer(0.3, 1), layer(0.5, 0.9)].map((r) => r.reverse()), { base: true });
}

const step = 44 / SPANS, from = -22, bend = (x) => 0.5 * sin(x / 13);
for (let i = 0; i <= SPANS; i++) {
  const x = from + step * i, z = bend(x);
  // Three or four courses of long stones, laid across the bridge.
  let y = -0.7;
  while (y < DECK - 0.42) { const tall = roll(0.26, 0.4); stone(y < 0.05 ? pick(WET) : pick(GRAYS), [x + roll(-0.08, 0.08), y + tall / 2, z + roll(-0.12, 0.12)], [roll(2, 2.6), tall * 1.12, roll(0.75, 1.05)], PI / 2 + roll(-0.12, 0.12)); y += tall; }
  // Slabs that lean against both sides and break the force of a flood.
  for (const side of [-1, 1]) { const reach = roll(2.2, 3); stone(pick(side < 0 ? GRAYS : [...GRAYS, MOSS]), [x + roll(-0.25, 0.25), 0.12, z + side * (0.95 + reach / 2)], [reach, roll(0.24, 0.36), roll(0.6, 1)], -side * (PI / 2 + roll(-0.25, 0.25)), -roll(0.34, 0.5)); }
}
for (let i = -2; i < SPANS + 2; i++) {
  const x = from + step * (i + 0.5), z = bend(x), end = i < 0 || i >= SPANS, y = DECK - 0.13 + (end ? -0.12 * (i < 0 ? -i : i - SPANS + 1) : roll(-0.04, 0.04)), long = step * roll(1, 1.07);
  if (roll() < 0.62) stone(pick(GRAYS), [x, y, z + roll(-0.06, 0.06)], [long, roll(0.22, 0.3), roll(1.3, 1.65)], roll(-0.05, 0.05));
  else for (const side of [-1, 1]) stone(pick(GRAYS), [x, y + roll(-0.02, 0.02), z + side * 0.4], [long * roll(0.94, 1), roll(0.2, 0.28), roll(0.72, 0.86)], roll(-0.04, 0.04));
}
// Loose stones in the river, which floods have carried off.
for (let i = 0; i < 46; i++) { const x = roll(-21, 21), side = sign(roll(-1, 1)); stone(pick(WET), [x, roll(-0.3, 0.02), bend(x) + side * roll(2.4, 6.5)], [roll(0.5, 1.7), roll(0.3, 0.55), roll(0.4, 0.9)], roll(0, PI)); }
s.turn((turn * 180) / PI);
for (const list of s.sets.values()) for (let i = 1; i < list.length; i += 3) list[i] += WATER - base;

// The river's bed and banks, a corner every meter.
const normals = new Map(), STEP = 1, N = 131, spots = Array.from({ length: N * N }, (_, k) => {
  const x = (k % N) * STEP - 65, y = floor(k / N) * STEP - 65;
  const d = within([x, y]);
  if (d < 0) return null;
  const h = ground(x, y), wet = h < level(x, y) + 0.2, under = land([x, y]);
  return { p: [x, y, mix(under - 0.8, wet ? level(x, y) : max(h, d > 4 ? under + 0.1 : -Infinity), min(1, d / 4))], wet };
});
console.log(`${spots.filter((q) => q?.wet && land(q.p) > q.p[2]).length} spots where the map's ground still covers the water`);
const at3 = ([x, y, h]) => [x, h - base, -y];
spots.forEach((q, k) => { if (!q) return; const near = (j) => spots[k + j] ?? q, c = cross(sub(at3(near(1).p), at3(near(-1).p)), sub(at3(near(N).p), at3(near(-N).p))); q.n = q.wet || hypot(...c) < 1e-6 ? [0, 1, 0] : unit(c); });
for (let k = 0; k < N * (N - 1); k++) {
  if (k % N === N - 1) continue;
  const [a, b, c, d] = [spots[k], spots[k + 1], spots[k + N + 1], spots[k + N]];
  for (const three of [[a, b, c], [a, c, d]]) {
    if (!three.every(Boolean)) continue;
    const wet = three.filter((q) => q.wet).length, [x, y] = three[0].p, patchy = noise(x * 0.12, y * 0.12, 3), m = wet === 3 ? "metal #5d6b66" : wet ? "cliff #857d6e" : `grass ${patchy > 0.55 ? "#7a7c52" : "#70764a"}`;
    s.tri(m, ...three.map((q) => at3(q.p)));
    if (!normals.has(m)) normals.set(m, []);
    normals.get(m).push(...three.flatMap((q) => q.n));
  }
}
// The stones are flat, and only the ground is smooth, so no material may hold both.
for (const [m, list] of normals) if (list.length !== s.sets.get(m).length) throw new Error(`${m} is used for a stone and for the ground.`);
const dir = keep ?? mkdtempSync(join(tmpdir(), "tarr-")), file = join(dir, "tarr-steps.glb");
try {
  writeFileSync(file, glb({ sets: s.sets, normals }));
  await addLandmark(folder, file, {
    id: "tarr-steps", name: "Tarr Steps", building: "w160356373", at: AT, by: "jasoncartwright", source: "https://environment.data.gov.uk/survey", license: "ODbL-1.0", credit: "Environment Agency, LIDAR Composite 1 m (2022), edited by OpenCities",
    notes: `Drawn in code by site/scripts/art/tarr-steps.mjs. The 17 spans and the length of ${LONG} m come from Historic England, and the river's bed and banks from the Environment Agency's laser scan. The shape of each stone and all colors are estimated from openly licensed photos.`,
  }, console.log);
} finally { if (!keep) rmSync(dir, { recursive: true }); }
