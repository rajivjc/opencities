// Dunster Castle, on its steep hill above the village: towers and wings of red sandstone with battlements, and the old gatehouse below the forecourt.
// The plan follows OpenStreetMap, and every roof, tower and chimney is as high as in the Environment Agency's laser scan. Windows, doors and colors are drawn by eye from openly licensed photos (https://commons.wikimedia.org/wiki/File:Dunster_Castle_frontage.jpg, https://www.geograph.org.uk/photo/5112919 and https://www.geograph.org.uk/photo/1738003).
// The east front and the gatehouse's rooms can't be seen in them, so their windows are guesses.
// Run with: node site/scripts/art/dunster-castle.mjs places/gb/exmoor-national-park
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { inside } from "../../../packages/opencities/src/builder/geo.mjs";
import { addLandmark } from "../../../packages/opencities/src/builder/landmark.mjs";
import { lift, masonry, sides } from "./masonry.mjs";
import { round as ring } from "./tools.mjs";

const { PI, cos, hypot, max, min, round, sin } = Math, [folder, keep] = process.argv.slice(2);
const RED = "ashlar #93675a", BUFF = "ashlar #a07866", PINK = "ashlar #a98672", PALE = "stone #bda68c", COPING = "stone #a08f7e", LEAD = "lead #7d8286", SLATE = "slate #77736c", GLASS = "glass #3a444b", OAK = "paint #4b3a2c", DARK = "stone #3b3431", IRON = "metal #3a3a3a";
const k = masonry(), { s } = k;
/** The plan is written in meters east and south of a corner in the northwest, as the laser scan was read. The model's middle is at 104, 88, and its zero is the forecourt, 66 m above the sea. */
const plan = (list) => { const p = list.map(([e, q]) => [e - 104, 88 - q]), area = p.reduce((t, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return t + x * v - u * y; }, 0); return area > 0 ? p : p.reverse(); };
const octagon = (e, q, r, turn = 22.5) => plan(Array.from({ length: 8 }, (_, i) => [e + r * cos(((i * 45 + turn) * PI) / 180), q + r * sin(((i * 45 + turn) * PI) / 180)]));
/** A rectangle turned to the castle's own axis, which runs 38 degrees east of north. */
const square = (e, q, wide, deep) => { const a = (38 * PI) / 180, c = cos(a), d = sin(a); return plan([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [e + (u * wide * c - v * deep * d) / 2, q + (-u * wide * -d + v * deep * c) / 2])); };

const LOW = -9;
/** Every block: its plan, roof and top of the battlements, stone, and the floors where windows stand. */
const BLOCKS = [
  { id: "northwest", p: plan([[97.4, 68.9], [104, 74], [112, 63.6], [105.4, 58.5]]), roof: 15.3, top: 17.1, wall: BUFF, floors: [1.3, 4.6, 8.3, 12.2], pitch: 4.2 },
  { id: "turret", p: octagon(104.2, 75.7, 3.1), roof: 19.4, top: 19.4, wall: BUFF, floors: [], cone: 23.6 },
  { id: "stair", p: plan([[105.5, 75.6], [109.4, 74.4], [113.2, 77.2], [110.4, 81.4], [107, 79.3]]), roof: 16, top: 17.2, wall: RED, floors: [13.4], pitch: 3 },
  { id: "northeast", p: plan([[110.6, 64.8], [114.4, 64.8], [119.8, 69], [120.3, 72.8], [118, 75.1], [121.4, 78.3], [118.6, 82], [109.5, 82], [104.5, 75]]), roof: 11, top: 12.3, wall: RED, floors: [-2.2, 1.6, 5.4, 8.6], pitch: 3.1 },
  { id: "porch", p: plan([[97.1, 86.3], [101.6, 89.6], [105.6, 84.2], [100.9, 81.4]]), roof: 14.3, top: 16, wall: RED, floors: [8, 11.7], pitch: 5, quoins: true, door: [97.1, 86.3] },
  { id: "main", p: plan([[108.8, 79.2], [105.6, 84.2], [101.6, 89.6], [98.8, 93.1], [103, 98.5], [108.9, 97], [109.8, 95.1], [114.8, 87.8], [119.1, 81.4], [116, 79.2]]), roof: 11.5, top: 12.9, wall: RED, floors: [1.5, 5.2, 8.7], pitch: 3.2 },
  { id: "bay", p: plan([[114.8, 87.8], [120, 91.2], [121.8, 90.3], [123.4, 88.4], [123.9, 86.7], [124, 85.1], [119.1, 81.4], [113.5, 84]]), roof: 11.2, top: 12.6, wall: PINK, floors: [-1.4, 2.4, 6.2], pitch: 2.7, tall: 2.5 },
  { id: "south-turret", p: square(95.9, 95.9, 4.9, 5.1), roof: 16.6, top: 18.2, wall: RED, floors: [1.5, 5.3, 9.2, 13.2], pitch: 4, quoins: true },
  { id: "great-tower", p: plan([[107, 96.4], [111.6, 101.4], [103.4, 109.4], [98, 104.6]]), roof: 18.6, top: 20.3, wall: PINK, floors: [-1.4, 2.6, 6.8, 11, 14.8], pitch: 3.4 },
  { id: "south", p: plan([[91.5, 92.7], [84.8, 101.6], [86, 103.1], [82.9, 106.5], [87.1, 110.3], [85.1, 112.2], [85.4, 118.9], [89.7, 123.3], [94.4, 118.8], [97.6, 117.6], [98, 115.1], [95.4, 112.4], [98.4, 108.6], [103.4, 104], [105, 99], [98.8, 93.1]]), roof: 11.8, top: 13.2, wall: RED, floors: [1.5, 5.2, 8.8], pitch: 3.3 },
  { id: "south-stair", p: octagon(88, 104.3, 1.75), roof: 16.8, top: 17.8, wall: RED, floors: [], fine: true },
  { id: "garden-room", p: plan([[95.4, 112.6], [98.1, 112.7], [99.3, 112.9], [100.7, 112.6], [101.5, 111.5], [101.5, 109.9], [101, 107.5], [97, 108]]), roof: 5.8, top: 6.7, wall: PINK, floors: [1.6], pitch: 2.6 },
  { id: "terrace", p: plan([[109.8, 95.1], [114.8, 87.8], [120, 91.2], [120.2, 95], [116.5, 100.6], [111.4, 101.5], [108.9, 97]]), roof: 0.6, top: 1.5, wall: RED, floors: [], pitch: 3 },
  { id: "gatehouse", p: plan([[83.6, 30.7], [78.5, 37.4], [71.8, 45.6], [79.8, 48.4], [81.2, 45.2], [89.1, 36.4]]), roof: 5.7, top: 7, wall: PINK, floors: [-1.6, 2], pitch: 3.6, base: -16, arch: true },
  ...[[74, 46.2, 2.1, 8.4], [79, 47.6, 2, 8.6], [88, 36.8, 2, 8.6], [83.6, 32.6, 1.8, 7.6]].map(([e, q, r, top], i) => ({ id: `gate-turret-${i}`, p: octagon(e, q, r), roof: top - 1, top, wall: PINK, floors: [], fine: true, base: -16 })),
];
/** Chimneys: middle, size, foot and top. */
const CHIMNEYS = [[100.6, 63.9, 1.9, 1.3, 15, 19.2], [110.3, 67.6, 1.5, 1.2, 11, 18.2], [98.2, 71, 1.1, 1, 15, 18], [103.3, 73, 1, 1, 15, 17.6], [103.4, 83.2, 1.5, 1.2, 14, 18], [98.2, 96.2, 1.5, 1.2, 16, 20], [101.8, 107.6, 2, 1.4, 18, 23], [117.8, 78, 1.4, 1.1, 11, 14.8], [108.4, 87.3, 1.4, 1.1, 11, 15], [87.2, 112.4, 1.3, 1.1, 11.6, 15], [95.8, 109.2, 1.4, 1.1, 11.6, 15.2], [107.2, 105, 1.3, 1.1, 18, 21.6]];

const covered = (me, [x, , z], y) => BLOCKS.some((b) => b !== me && (b.base ?? LOW) < y && b.top > y - 0.5 && inside([x, -z], b.p));
/** A stone window of two or three lights with a bar across. */
const windowAt = (f, u, y, wide, tall) => {
  const holes = { u0: u - wide / 2, u1: u + wide / 2, y0: y, y1: y + tall, deep: 0.32, side: PALE, fill: (h, e) => {
    k.pane(GLASS, f, h.u0, h.u1, h.y0, h.y1, e);
    const lights = wide > 1.6 ? 3 : 2;
    for (let i = 1; i < lights; i++) { const v = h.u0 + (wide * i) / lights; k.block(PALE, f, v - 0.07, v + 0.07, h.y0, h.y1, e, e + 0.2); }
    if (tall > 1.35) k.block(PALE, f, h.u0, h.u1, h.y0 + tall * 0.55, h.y0 + tall * 0.55 + 0.13, e, e + 0.18);
    for (const [a, b, c, d] of [[h.u0 - 0.22, h.u0, h.y0, h.y1], [h.u1, h.u1 + 0.22, h.y0, h.y1], [h.u0 - 0.3, h.u1 + 0.3, h.y1, h.y1 + 0.24], [h.u0 - 0.28, h.u1 + 0.28, h.y0 - 0.2, h.y0]]) k.block(PALE, f, a, b, c, d, 0, 0.06);
  } };
  return holes;
};

for (const b of BLOCKS) {
  const base = b.base ?? LOW, tall = b.tall ?? 1.75;
  const list = sides(b.p);
  list.forEach((f, i) => {
    const half = f.long / 2, holes = [];
    if (f.long > 2.4) {
      const n = max(1, round(f.long / (b.pitch ?? 3.4)));
      for (const [j, y] of b.floors.entries()) for (let q = 0; q < n; q++) {
        const u = -half + (f.long * (q + 0.5)) / n, wide = b.id === "bay" ? 1.7 : j && f.long / n > 3 ? 1.35 : 1.15;
        if (y + tall > b.roof - 0.5 || covered(b, f.at(u, 0, 0.7), y + 0.5) || covered(b, f.at(u - wide, 0, 0.4), y + 0.5) || covered(b, f.at(u + wide, 0, 0.4), y + 0.5) || u - wide / 2 - 0.3 < -half || u + wide / 2 + 0.3 > half) continue;
        holes.push(windowAt(f, u, y, wide, tall));
      }
    }
    // Narrow slits light the stairs of the towers.
    if (b.id === "turret" || b.fine) for (const y of b.id === "turret" ? [2, 6.6, 11.4, 16.6] : [b.roof - 3.2]) if ((i + round(y)) % 2 === 0 && !covered(b, f.at(0, 0, 0.6), y)) holes.push({ u0: -0.16, u1: 0.16, y0: y, y1: y + 1.1, deep: 0.25, side: PALE, fill: (h, e) => { k.pane(DARK, f, h.u0, h.u1, h.y0, h.y1, e); k.block(PALE, f, -0.32, 0.32, h.y1, h.y1 + 0.2, 0, 0.04); } });
    const isDoor = b.door && hypot(f.mid[0] - (99 - 104), f.mid[1] - (88 - 83.85)) < 1.2;
    if (isDoor) {
      holes.push({ u0: -0.95, u1: 0.95, y0: 0.9, y1: 3.9, deep: 0.9, arch: true, side: PALE, fill: (h, e) => k.pane(OAK, f, h.u0, h.u1, h.y0, h.y1, e) });
      k.block(PALE, f, -1.25, 1.25, 5, 7.1, 0, 0.14); k.block(COPING, f, -0.75, 0.75, 5.3, 6.8, 0.14, 0.3);
      for (let j = 0; j < 5; j++) k.block(COPING, f, -1.6 - j * 0.12, 1.6 + j * 0.12, -1, 0.9 - j * 0.18, 0, 0.9 + j * 0.38);
    }
    if (b.arch && f.long > 9) holes.push({ u0: -1.5, u1: 1.5, y0: -9, y1: -2.6, deep: 1.6, arch: true, side: PALE, fill: (h, e) => k.pane(DARK, f, h.u0, h.u1, h.y0, h.y1, e) });
    const free = holes.filter((h, a) => !holes.some((g, c) => c > a && g.u0 < h.u1 + 0.3 && g.u1 > h.u0 - 0.3 && g.y0 < h.y1 + 0.3 && g.y1 > h.y0 - 0.3));
    k.wall(b.wall, f, -half, half, base, b.roof, 0, free);
    if (b.quoins) for (let y = 0; y < b.roof - 0.6; y += 0.9) for (const [e, d] of [[-1, 0], [1, 1]]) { const w = (round(y / 0.9) + d) % 2 ? 0.34 : 0.62, u = e * half; k.block(PALE, f, min(u, u - e * w), max(u, u - e * w), y, y + 0.45, 0, 0.035); }
    // The base spreads a little.
    if (!b.fine && !b.arch) k.mould(b.wall, f, -half - 0.2, half + 0.2, [[0.22, base], [0.22, 0.7], [0, 1]]);
    if (b.cone) return;
    // A ledge under the battlements, the parapet, and the raised stones on it.
    const d = b.fine ? 0.1 : 0.16, thick = b.fine ? 0.3 : 0.42, low = b.top - (b.fine ? 0.5 : 0.75);
    k.mould(COPING, f, -half - d, half + d, [[0, b.roof - 0.25], [d, b.roof - 0.1], [d, b.roof + 0.1], [0, b.roof + 0.18]]);
    const bar = (m, u0, u1, y0, y1, e = 0) => k.slab(m, f, [[u0, y0], [u1, y0], [u1, y1], [u0, y1]], -thick - e, e);
    // Where another roof of about this height joins, there is no parapet between them.
    const joined = (u) => BLOCKS.some((o) => o !== b && o.roof > b.roof - 1.5 && inside([f.at(u, 0, 0.35)[0], -f.at(u, 0, 0.35)[2]], o.p));
    const n = max(1, round(f.long / (b.fine ? 1.35 : 2.1))), step = f.long / n, wide = step * 0.56;
    for (let q = 0; q < n * 2; q++) { const u = -half + (step * (q + 0.5)) / 2; if (!joined(u)) bar(b.wall, u - step / 4, u + step / 4, b.roof, low); }
    for (let q = 0; q <= n; q++) { const u = -half + step * q, u0 = max(-half, u - wide / 2), u1 = min(half, u + wide / 2); if (joined((u0 + u1) / 2)) continue; bar(b.wall, u0, u1, low, b.top - 0.14); bar(COPING, u0 - (u0 > -half ? 0.05 : 0), u1 + (u1 < half ? 0.05 : 0), b.top - 0.14, b.top, 0.05); }
  });
  if (b.cone) {
    const c = b.p.reduce((t, q) => [t[0] + q[0] / b.p.length, t[1] + q[1] / b.p.length], [0, 0]), out = (e, y) => lift(b.p.map(([x, n]) => [c[0] + (x - c[0]) * e, c[1] + (n - c[1]) * e]), y);
    s.skin(COPING, [out(1, b.roof - 0.4), out(1.09, b.roof - 0.15), out(1.09, b.roof)], { cap: false });
    s.skin(SLATE, [out(1.16, b.roof - 0.1), out(0.62, b.roof + (b.cone - b.roof) * 0.42), out(0.04, b.cone)]);
    s.box(IRON, c[0], -c[1], 0.09, 0.09, b.cone - 0.3, b.cone + 2); s.box(IRON, c[0] - 0.1, -c[1], 1.2, 0.07, b.cone + 1.35, b.cone + 1.65);
  } else k.lid(LEAD, b.p, b.roof + 0.05);
}
for (const [e, q, wide, deep, y0, y1] of CHIMNEYS) {
  const p = square(e, q, wide, deep);
  s.skin(RED, [y0 - 0.5, y1 - 0.5].map((y) => lift(p, y)), { cap: false });
  s.skin(COPING, [[wide + 0.24, deep + 0.24, y1 - 0.5], [wide + 0.24, deep + 0.24, y1 - 0.2], [wide, deep, y1 - 0.1], [wide, deep, y1]].map(([w, d, y]) => lift(square(e, q, w, d), y)));
}
// The flagpole on the northwest tower.
{ const [x, n] = [106 - 104, 88 - 66.5]; s.skin("paint #e6e3da", [ring(0.09, 15.3, 8, x, -n), ring(0.05, 24.5, 8, x, -n)]); }

const dir = keep ?? mkdtempSync(join(tmpdir(), "dunster-")), file = join(dir, "dunster-castle.glb");
try {
  writeFileSync(file, k.save());
  await addLandmark(folder, file, {
    id: "dunster-castle", name: "Dunster Castle", building: "w279579285", replaces: ["w726550492"], at: [51.181688, -3.443713], by: "jasoncartwright", source: "https://environment.data.gov.uk/survey", license: "ODbL-1.0", credit: "Environment Agency, LIDAR Composite 1 m (2022), edited by OpenCities",
    notes: "Drawn in code by site/scripts/art/dunster-castle.mjs. The plan follows OpenStreetMap, and the height of every roof, tower and chimney the Environment Agency's laser scan. Windows, doors and colors are estimated from openly licensed photos, and the east front's windows are guesses. The gatehouse, Tennants Hall, comes along.",
  }, console.log);
} finally { if (!keep) rmSync(dir, { recursive: true }); }
