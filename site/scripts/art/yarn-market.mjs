// The Yarn Market in Dunster's High Street: an eight-sided timber market hall under a great slate roof, with a gable on every side and a lantern on top.
// Where it stands, how wide its roof is and how steeply that climbs come from the Environment Agency's laser scan. The parts and colors are drawn by eye from openly licensed photos (https://www.geograph.org.uk/photo/4407407 and https://www.geograph.org.uk/photo/5630271).
// Run with: node site/scripts/art/yarn-market.mjs places/gb/exmoor-national-park
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { addLandmark } from "../../../packages/opencities/src/builder/landmark.mjs";
import { lift, masonry, sides } from "./masonry.mjs";
import { round } from "./tools.mjs";

const { PI, cos, sin, abs, min, max } = Math, [folder, keep] = process.argv.slice(2);
const SLATE = "slate #716e66", DARKER = "slate #625f58", WALL = "ashlar #7d5f52", OAK = "paint #3f342b", PLASTER = "paint #b9a08c", SHADE = "paint #2f2822", GLASS = "glass #39434a", LEAD = "lead #7f8486", GOLD = "metal #8a7a4a", STONE = "stone #a1917d";
const k = masonry(), { s } = k, TURN = 31.2;
/** Eight corners around the middle, `a` meters from it to the middle of a side. */
const eight = (a) => Array.from({ length: 8 }, (_, i) => { const t = ((TURN + i * 45) * PI) / 180, r = a / cos(PI / 8); return [r * cos(t), r * sin(t)]; });
const BODY = 4.55, HEAD = 2.45, body = eight(BODY);

// A low stone wall with a way in on two sides, and oak posts that carry the roof.
sides(body).forEach((f, i) => {
  const half = f.long / 2, gaps = i % 4 === 1 ? [[-half, -0.75], [0.75, half]] : [[-half, half]];
  for (const [a, b] of gaps) { k.block(WALL, f, a, b, -0.6, 0.78, -0.42, 0); k.block(STONE, f, a, b, 0.78, 0.9, -0.48, 0.06); }
  k.block(OAK, f, -half, half, HEAD - 0.28, HEAD, -0.3, 0);
  for (const u of [-half + 0.14, -half * 0.36, half * 0.36, half - 0.14]) {
    const foot = gaps.some(([a, b]) => u > a && u < b) ? 0.9 : 0;
    k.block(OAK, f, u - 0.13, u + 0.13, foot, HEAD - 0.28, -0.3, -0.04);
    // Braces lean from the posts to the beam.
    for (const e of [-1, 1]) if (abs(u + e * 0.5) < half) for (let q = 0; q < 3; q++) k.block(OAK, f, min(u + e * (0.13 + q * 0.12), u + e * (0.25 + q * 0.12)), max(u + e * (0.13 + q * 0.12), u + e * (0.25 + q * 0.12)), HEAD - 0.7 + q * 0.13, HEAD - 0.48 + q * 0.13, -0.24, -0.12);
  }
});
k.turned(STONE, 0, 0, [[0.62, -0.4], [0.62, 2.6], [0.5, 3.4]], 8);
k.lid(SHADE, eight(BODY + 0.9), HEAD + 0.02, true);

// The lowest slates reach far out over the wall. Above them the roof climbs to the lantern, a little steeper toward the top.
s.skin(DARKER, [[BODY + 0.98, HEAD - 0.1], [BODY + 1, HEAD], [BODY - 0.32, HEAD + 0.72]].map(([a, y]) => lift(eight(a), y)), { cap: false });
const ROOF = [[BODY - 0.3, HEAD + 0.7], [2.9, 4.55], [1.55, 6.05], [0.72, 7.05]], slope = (a) => { const i = ROOF.findIndex(([b]) => b <= a), [b0, y0] = ROOF[i - 1], [b1, y1] = ROOF[i]; return y0 + ((b0 - a) / (b0 - b1)) * (y1 - y0); };
s.skin(SLATE, ROOF.map(([a, y]) => lift(eight(a), y)));

// One gable on each side, with a barred window in pink plaster.
sides(eight(BODY - 0.22)).forEach((f) => {
  const W = 1.38, low = HEAD + 0.62, eaves = 3.75, top = 5.05, inner = (y) => { let a = BODY - 0.31; while (a > 0.8 && slope(a) < y) a -= 0.03; return a - (BODY - 0.22); };
  k.pane(PLASTER, f, -W, W, low, eaves, 0); s.tri(PLASTER, f.at(-W, eaves, 0), f.at(W, eaves, 0), f.at(0, top, 0));
  k.block(OAK, f, -0.62, 0.62, 3.3, 4.12, 0, 0.05); k.pane(GLASS, f, -0.52, 0.52, 3.38, 4.04, 0.06);
  for (let q = 0; q < 5; q++) k.block(OAK, f, -0.36 + q * 0.18 - 0.025, -0.36 + q * 0.18 + 0.025, 3.38, 4.04, 0.05, 0.09);
  for (const e of [-1, 1]) {
    // The cheeks, then the slates over them, which run back into the main roof.
    const cheek = [f.at(e * W, low, 0), f.at(e * W, eaves, 0), f.at(e * W, eaves, inner(eaves))]; s.tri(PLASTER, ...(e > 0 ? [cheek[0], cheek[2], cheek[1]] : cheek));
    const edge = [e * (W + 0.2), eaves - 0.17], q = [f.at(...edge, 0.24), f.at(0, top + 0.06, 0.24), f.at(0, top + 0.06, inner(top) - 0.1), f.at(...edge, inner(eaves) - 0.1)], r = q.map(([x, y, z]) => [x, y - 0.09, z]);
    s.quad(SLATE, ...(e > 0 ? [q[0], q[3], q[2], q[1]] : q)); s.quad(SHADE, ...(e > 0 ? r : [r[0], r[3], r[2], r[1]]));
    s.quad(OAK, ...(e > 0 ? [r[0], q[0], q[1], r[1]] : [r[0], r[1], q[1], q[0]]));
  }
});

// The lantern: open posts under a small roof, a ball and a weathervane.
s.skin(LEAD, [[0.86, 6.98], [0.86, 7.12], [0.7, 7.16]].map(([a, y]) => lift(eight(a), y)));
for (const [x, n] of eight(0.6)) s.box(OAK, x, -n, 0.13, 0.13, 7.1, 7.95);
k.turned(SHADE, 0, 0, [[0.3, 7.1], [0.3, 7.95]], 8);
k.lid(SHADE, eight(0.9), 7.93, true);
s.skin(LEAD, [[0.92, 7.92], [0.94, 8], [0.5, 8.3], [0.12, 8.62], [0.1, 8.75]].map(([a, y]) => lift(eight(a), y)));
s.skin(LEAD, [[0.06, 8.7], [0.15, 8.82], [0.15, 8.92], [0.03, 9.02]].map(([r, y]) => round(r, y, 10)));
s.box(GOLD, 0, 0, 0.04, 0.04, 8.95, 10); s.box(GOLD, 0.05, 0, 0.62, 0.03, 9.6, 9.78);

const dir = keep ?? mkdtempSync(join(tmpdir(), "yarn-")), file = join(dir, "yarn-market.glb");
try {
  writeFileSync(file, k.save());
  await addLandmark(folder, file, {
    id: "yarn-market", name: "Yarn Market", building: "w515774789", at: [51.184607, -3.444333], by: "jasoncartwright", source: "https://environment.data.gov.uk/survey", license: "ODbL-1.0", credit: "Environment Agency, LIDAR Composite 1 m (2022), edited by OpenCities",
    notes: "Drawn in code by site/scripts/art/yarn-market.mjs. The plan, the width of the roof and its slope follow OpenStreetMap and the Environment Agency's laser scan. The lantern's height, the posts, the gables and all colors are estimated from openly licensed photos.",
  }, console.log);
} finally { if (!keep) rmSync(dir, { recursive: true }); }
