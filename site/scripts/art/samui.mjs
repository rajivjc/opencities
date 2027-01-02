// Two temples of Koh Samui: the terrace and gallery of Wat Phra Yai, and the pagoda at Laem Sor.
// Both may still be protected by copyright, so they are simple shapes on purpose: the main parts in plain colors, without ornament. Please keep them simple.
// The statues of Wat Phra Yai and Wat Plai Laem are modern, so they are left out. Please don't add them.
// The sizes are estimates, worked out by eye from openly licensed photos on Wikimedia Commons and the outlines on OpenStreetMap. In meters, y up.
//   node site/scripts/art/samui.mjs gallery gallery.glb      (or pagoda)
import { writeFileSync } from "node:fs";
import { glb, rect, round, shape } from "./tools.mjs";

const s = shape(), max = Math.max;

function gallery() {
  // Three plain wings around a court that is open to the east, on a terrace: east, up, south.
  const DECK = 3.5, WALL = "plain #e6dfd0", ROOF = "plain #a8553c";
  s.box("plain #d2ccbe", -4.9, 0.4, 35, 36.4, -1.5, DECK);
  for (const [x0, x1, z0, z1] of [[-22, 12.4, 13, 17.7], [-22, 12.4, -17.6, -12.6], [-22, -17, -12.6, 13]]) {
    const long = x1 - x0 > z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, E = DECK + 2.8, T = DECK + 4.4, o = 0.5;
    s.box(WALL, cx, cz, x1 - x0, z1 - z0, DECK, E);
    const b = rect(cx, cz, x1 - x0 + 2 * o, z1 - z0 + 2 * o, E), p = long ? [x0 - o, T, cz] : [cx, T, z1 + o], q = long ? [x1 + o, T, cz] : [cx, T, z0 - o];
    if (long) { s.quad(ROOF, b[0], b[1], q, p); s.quad(ROOF, b[2], b[3], p, q); s.tri(WALL, b[1], b[2], q); s.tri(WALL, b[3], b[0], p); }
    else { s.quad(ROOF, b[1], b[2], q, p); s.quad(ROOF, b[3], b[0], p, q); s.tri(WALL, b[0], b[1], p); s.tri(WALL, b[2], b[3], q); }
  }
  // The stairs down to the east.
  for (let i = 0; i < 8; i++) s.box("plain #c9c2b2", 12.6 + ((i + 0.5) * 9) / 8, 0, 9 / 8, 6, -1.5, DECK * (1 - i / 8));
}

function pagoda() {
  // Two square tiers, an upper body with eight sides, a cone and a spire.
  const WALL = "plain #c4973a", BASE = "plain #8f8d87", sq = (h, y) => rect(0, 0, 2 * h, 2 * h, y), drum = (list, n) => s.skin(WALL, list.map(([y, r]) => round(r, y, n)));
  s.box(BASE, 0, 0, 15, 15, -0.6, 0.7); s.box(BASE, 0, 0, 11.6, 11.6, 0.7, 1.4);
  s.skin(WALL, [sq(4.6, 1.4), sq(4.6, 2.4)], { base: true }); s.skin(WALL, [sq(3.7, 2.4), sq(3.6, 5.2)], { base: true }); s.skin(WALL, [sq(3.1, 5.2), sq(3, 8.4)], { base: true });
  drum([[8.4, 2.3], [9.4, 1.8], [11.4, 1.9], [13.3, 1.7], [15, 1.8], [18.3, 0.75], [24.3, 0.02]], 8);
  // Its sides follow its outline on the map.
  s.turn(-4.5);
}

const [, , which = "gallery", file = `${which}.glb`] = process.argv;
({ gallery, pagoda })[which]();
writeFileSync(file, glb({ sets: s.sets }));
let h = -99, n = 0;
for (const p of s.sets.values()) { n += p.length / 9; for (let i = 1; i < p.length; i += 3) h = max(h, p[i]); }
console.log(`${file}: ${n} triangles, ${h.toFixed(2)} m tall`);
