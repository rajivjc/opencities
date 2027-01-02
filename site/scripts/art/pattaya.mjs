// Three landmarks of Pattaya, Thailand, drawn in code: the Sanctuary of Truth, the base of the Big Buddha and the Pattaya Park Tower.
// The Sanctuary is a modern work, so it is a plain shape, and the modern Big Buddha isn't drawn. Keep them so: LESSONS.md in the place's folder says why.
// The outlines and spots come from OpenStreetMap. `notes` says where each height comes from and what is estimated.
// Run with: node site/scripts/art/pattaya.mjs places/th/pattaya GITHUB_USERNAME [sanctuary|buddha|tower]
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join as path } from "node:path";
import { addLandmark } from "../../../packages/opencities/src/builder/landmark.mjs";
import { glb, round, shape } from "./tools.mjs";

const { cos, hypot, PI, sin } = Math;

/** Stacks rings from [height, radius] pairs. */
const lathe = (g, m, list, n = 32, x = 0, z = 0) => g.skin(m, list.map(([h, r]) => round(r, h, n, x, z)), { base: true });

/** A flat piece whose corners may come in either order: `from` is a point it faces away from. */
const flat = (g, m, from, ...q) => {
  const [x, y, z] = q, e = y.map((c, i) => c - x[i]), f = z.map((c, i) => c - x[i]), n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
  if (n.reduce((t, c, i) => t + c * (x[i] - from[i]), 0) < 0) q.reverse();
  for (let i = 1; i + 1 < q.length; i++) g.tri(m, q[0], q[i], q[i + 1]);
};

/** The Sanctuary of Truth as plain parts: a cross of four wooden halls under straight roofs, a porch in each corner, and a tall point over the middle. */
function sanctuary() {
  const g = shape(), WOOD = "paint #6f4c37", ROOF = "slate #7d7167", TOP = 75, turn = (47 * PI) / 180, MID = [-0.5, 1.5];
  /** `s` runs out along a wing that points `a` from east, and `w` across it. */
  const spot = (a) => (s, h, w) => [MID[0] + s * cos(a) - w * sin(a), h, -(MID[1] + s * sin(a) + w * cos(a))];
  /** A wing with a straight roof. */
  const wing = (p, s, half, low, high) => {
    g.skin(WOOD, [-7, low + 0.5].map((h) => [p(0, h, -half), p(s, h, -half), p(s, h, half), p(0, h, half)]), { base: true });
    const o = half + 1.6, a = [0, s + 1], c = p(s / 2, low - 3, 0);
    for (const w of [-1, 1]) flat(g, ROOF, c, p(a[0], low, w * o), p(a[1], low, w * o), p(a[1], high, 0), p(a[0], high, 0));
    flat(g, WOOD, c, p(a[1], low, -o), p(a[1], low, o), p(a[1], high, 0)); flat(g, WOOD, p(s / 2, high + 9, 0), p(a[0], low, -o), p(a[1], low, -o), p(a[1], low, o), p(a[0], low, o));
  };
  // The halls point about northeast, northwest, southwest and southeast on the map.
  [43, 41, 45, 38].forEach((long, k) => { const p = spot(turn + (k * PI) / 2); wing(p, long - 2, 6.6, 11, 21); wing(p, 15, 8.4, 20, 36); wing(spot(turn + (k * PI) / 2 + PI / 4), 18, 5.6, 14, 25); });
  lathe(g, WOOD, [[10, 9], [34, 6], [41, 4], [TOP, 0.05]], 8, MID[0], -MID[1]);
  return g;
}

/** The plain round base of the Big Buddha. */
function buddha() {
  const g = shape(); lathe(g, "stone #ddd8cc", [[-4, 8], [0.5, 8], [0.5, 6.9], [1.6, 6.9]], 32);
  return g;
}

/** The Pattaya Park Tower: a white hotel block, a round shaft, an eight-sided lookout with bands of glass, and a mast. East and north in meters from its shaft. */
function tower() {
  const g = shape(), WHITE = "paint #ecebe7", SHADE = "paint #cfcfca", GLASS = "glass #39444c", METAL = "metal #b9bcbc", BLOCK = 71, ROOF = 180, TOP = 240;
  // The block follows its outline on the map, without the bay that the shaft fills.
  const line = [[-7.3, 19.4], [-41.1, -6.8], [-18.4, -36.7], [15.8, -10.8]], up = (h) => line.map(([e, n]) => [e, h, -n]);
  g.skin(WHITE, [up(-0.6), up(BLOCK)], { base: true });
  line.forEach(([x, y], i) => {
    const [u, v] = line[(i + 1) % 4], long = hypot(u - x, v - y), a = [(u - x) / long, (v - y) / long], o = [a[1], -a[0]], p = (t, out, h) => [x + a[0] * t + o[0] * out, h, -(y + a[1] * t + o[1] * out)];
    // Rooms with balconies on the two long sides, and small windows at the ends.
    const wide = i % 2 === 0, bay = wide ? 3.05 : 6.2, count = Math.floor((long - 2) / bay), start = (long - count * bay) / 2;
    for (let f = 0; f < 23; f++) {
      const h = 3.6 + f * 2.9;
      for (let b = 0; b < count; b++) { const t = start + b * bay, w = wide ? 0.35 : 2.1; g.quad(GLASS, p(t + w, 0.06, h), p(t + bay - w, 0.06, h), p(t + bay - w, 0.06, h + 1.9), p(t + w, 0.06, h + 1.9)); }
      if (wide) g.bar(WHITE, p(start, 0.45, h - 0.1), p(long - start, 0.45, h - 0.1), 0.9, 0.75);
    }
  });
  lathe(g, WHITE, [[-0.6, 7], [138, 6.6]], 24);
  for (let h = 78; h < 134; h += 5.2) for (let i = 0; i < 6; i++) { const a = (i / 6) * 2 * PI + 0.4, at = (r, y) => [r * cos(a), y, -r * sin(a)]; g.bar(GLASS, at(6.72, h), at(6.72, h + 1.8), 0.9, 0.25); }
  const eight = (r, y) => Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * 2 * PI + PI / 8; return [r * cos(a), y, -r * sin(a)]; }), ring = (m, list) => g.skin(m, list.map(([y, r]) => eight(r, y)), { base: true });
  ring(SHADE, [[136, 6.8], [146, 13.4]]);
  for (let i = 0; i < 6; i++) { const y = 146 + i * 4, r = i < 4 ? 14 : 13.2 - (i - 4) * 1.4; ring(WHITE, [[y, r], [y + 2, r]]); ring(GLASS, [[y + 2, r - 0.9], [y + 4, r - 0.9]]); }
  ring(WHITE, [[170, 11.8], [171.2, 11.8], [171.2, 8.4], [175, 7.2], [175, 5], [ROOF, 3.2]]);
  lathe(g, WHITE, [[ROOF, 1.7], [196, 1.2], [196, 0.8], [215, 0.6]], 10);
  lathe(g, METAL, [[215, 0.45], [TOP, 0.1]], 6);
  return g;
}

const COMMONS = "https://commons.wikimedia.org/wiki/File:", MAP = { credit: "OpenStreetMap contributors", license: "ODbL-1.0" };
const ALL = {
  sanctuary: [sanctuary, { id: "sanctuary-of-truth", name: "Sanctuary of Truth", building: "w223698118", at: [12.9727748, 100.8891393], source: "https://www.openstreetmap.org/way/223698118", notes: `The outline is the map's. It is drawn about 75 m tall, not the 105 m that is often repeated. Two photos that recorded where they were taken, ${COMMONS}Sanctuary_of_Truth_2017_IMG_6172.jpg and ${COMMONS}202307_Sanctuary_of_Truth.jpg, both give about 73 m above the trees at its foot. The roofs and colors are estimated from them and from ${COMMONS}1K1A4573.jpg. It was begun in 1981, so it is only a plain shape, without its carvings and figures.` }],
  buddha: [buddha, { id: "big-buddha", name: "Big Buddha", building: "w322626265", at: [12.914185, 100.8686548], source: "https://www.openstreetmap.org/way/322626265", notes: `The spot is the map's. Only the plain round base is drawn, about 1.6 m high, which is an estimate, as its colors are, from ${COMMONS}Big_Buddha_in_Pattaya.jpg and ${COMMONS}Wat_Khao_Phra_Yai_-_Pattaya_-_Golden_Buddha_Statue.jpg. The Buddha on it is from 1977. It is a modern statue, so it is left out.` }],
  tower: [tower, { id: "pattaya-park-tower", name: "Pattaya Park Tower", building: "w445129636", replaces: ["w311141625", "w311141627", "w445129828"], at: [12.90627, 100.86316], source: "https://www.openstreetmap.org/way/445129636", notes: `The roof is 180 m up (https://www.skyscrapercenter.com/building/pattaya-park-beach-hotel/2289), and the map gives 240 m to the tip of the mast. The outlines are the map's. The heights of the hotel block and the lookout, the windows and the colors are estimated from ${COMMONS}Pattaya_Park_Tower.jpg and ${COMMONS}Pattaya_Park_(1).jpg.` }],
};
const [folder, by, only] = process.argv.slice(2);
if (!folder || !by) throw new Error("Give the place's folder and your GitHub username.");
const out = mkdtempSync(path(tmpdir(), "pattaya-"));
try {
  for (const [key, [draw, about]] of Object.entries(ALL)) {
    if (only && only !== key) continue;
    const file = path(out, `${key}.glb`);
    writeFileSync(file, glb(await draw()));
    await addLandmark(folder, file, { ...MAP, ...about, by }, console.log);
  }
} finally { rmSync(out, { recursive: true }); }
