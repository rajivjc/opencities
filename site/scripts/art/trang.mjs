// Two landmarks of Trang: the clock tower and the five-tiered chedi of Wat Tantayaphirom.
// Both may still be protected by copyright, so they are simple shapes on purpose: the main parts in plain colors, without ornament. Please keep them simple.
// The clock tower is 15 m tall, as its notes say. The other sizes are estimates, worked out by eye from openly licensed photos on Wikimedia Commons. In meters, y up.
//   node site/scripts/art/trang.mjs clock clock.glb      (or chedi)
import { writeFileSync } from "node:fs";
import { glb, rect, round, shape } from "./tools.mjs";

const { PI, cos, sin, max } = Math, s = shape();
/** A turned shape from [height, radius] pairs. */
const lathe = (m, list, n = 32, o) => s.skin(m, list.map(([y, r]) => round(r, y, n)), o);

function clock() {
  // Four slabs stand on the diagonals and lean outward toward the top, with a plain white dial on each side.
  const WALL = "plain #dccb84", TRIM = "plain #cdb96e", FACE = "plain #f2f0e8", H = 14.2;
  lathe("plain #a8a296", [[-0.6, 4.5], [0.2, 4.5]]);
  for (let i = 0; i < 4; i++) {
    const a = PI / 4 + (i * PI) / 2, at = (r, t, y) => [r * cos(a) - t * sin(a), y, -(r * sin(a) + t * cos(a))], slab = (r, y) => [at(1.32, -0.15, y), at(r, -0.15, y), at(r, 0.15, y), at(1.32, 0.15, y)];
    s.skin(WALL, [slab(2.15, -0.6), slab(2.5, H)]);
  }
  for (const y of [2.8, 5.55, 8.1]) s.box(TRIM, 0, 0, 2, 2, y, y + 0.22);
  s.box(WALL, 0, 0, 1.95, 1.95, 10.6, 13.2); s.box(TRIM, 0, 0, 1.5, 1.5, 13.2, 14.5); s.box(WALL, 0, 0, 3, 3, 14.5, 15);
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2, put = (u, y, o) => [u * cos(a) + o * sin(a), y, o * cos(a) - u * sin(a)], p = Array.from({ length: 24 }, (_, k) => put(0.9 * cos((k / 24) * 2 * PI), 11.95 + 0.9 * sin((k / 24) * 2 * PI), 1.03));
    p.forEach((q, k) => s.tri(FACE, put(0, 11.95, 1.03), q, p[(k + 1) % 24]));
  }
  // Its sides follow the two streets that meet here.
  s.turn(23);
}

function chedi() {
  // A square foot, five round tiers and a spire.
  const WHITE = "plain #f1efe8", GOLD = "plain #cfa63c", sq = (h, y) => rect(0, 0, 2 * h, 2 * h, y);
  s.skin(WHITE, [sq(5.2, -1), sq(5.2, 1.3), sq(4.5, 1.3), sq(4.1, 7.9)]); s.skin(GOLD, [sq(4.5, 7.9), sq(4.5, 8.35)], { base: true });
  for (const [y0, y1, r] of [[8.35, 14, 3.55], [14, 18, 3.1], [18, 20.8, 2.55], [20.8, 23.4, 2], [23.4, 26.1, 1.52]]) lathe(WHITE, [[0, 0.93], [0.3, 1], [0.6, 0.96], [0.85, 0.85], [1, 0.72]].map(([t, k]) => [y0 + (y1 - y0) * t, r * k]));
  lathe(WHITE, [[26.1, 1.1], [33.1, 0.2]], 24); lathe(GOLD, [[33.1, 0.3], [36, 0.02]], 12, { base: true });
}

const [, , which = "clock", file = `${which}.glb`] = process.argv;
({ clock, chedi })[which]();
writeFileSync(file, glb({ sets: s.sets }));
let n = 0, h = -99; for (const p of s.sets.values()) { n += p.length / 9; for (let i = 1; i < p.length; i += 3) h = max(h, p[i]); }
console.log(`${file}: ${n} triangles, ${h.toFixed(2)} m tall`);
