// Two landmarks of Phang Nga Bay: Ko Tapu, the rock beside James Bond Island, and the mosque of Ko Panyi.
// Drawn by eye from openly licensed photos on Wikimedia Commons, so the details, the colors and most sizes are estimates. In meters, y up.
//   node site/scripts/art/phang-nga.mjs tapu tapu.glb      (or mosque)
import { writeFileSync } from "node:fs";
import { abs, clamp, cos, egg, hypot, join, lighten, max, mesh, min, noise, sin } from "./sculpt.mjs";
import { along, glb, rect, round, shape } from "./tools.mjs";

const s = shape(), smooth = new Map();
/** Adds a sculpted part. `paint` picks a material for each triangle from its middle and its direction. */
async function part(paint, f, bounds, cell, error) {
  const raw = mesh(f, bounds, cell), light = await lighten({ ...raw, name: "part", color: Array.from({ length: raw.position.length / 3 }, () => [1, 1, 1]) }, error);
  for (let i = 0; i < light.index.length; i += 3) {
    const t = [0, 1, 2].map((k) => light.index[i + k] * 3), p = t.map((a) => light.position.slice(a, a + 3)), n = t.map((a) => light.normal.slice(a, a + 3)), mid = (list) => [0, 1, 2].map((k) => (list[0][k] + list[1][k] + list[2][k]) / 3);
    const m = paint(mid(p), mid(n));
    s.tri(m, ...p);
    if (!smooth.has(m)) smooth.set(m, []);
    smooth.get(m).push(...n.flat());
  }
}

async function tapu() {
  // 20 m tall and widest near the top. The sea has worn its foot to about half that width.
  const wide = [[-3, 3.3], [0, 3.15], [1, 3.25], [2.2, 3.7], [3.4, 4.3], [5, 4.75], [8, 5.15], [12, 5.5], [15.5, 5.75], [17.5, 5.5], [19, 4.7], [20, 3.4], [21, 2]];
  const rock = (x, y, z) => {
    const a = Math.atan2(z, x), r = hypot(x, z), cx = cos(a) * 3, cz = sin(a) * 3;
    // Upright ribs and grooves, deeper toward the top, and spikes along the crest.
    const rib = abs(noise(cx * 2.1, y * 0.09, cz * 2.1)) * 0.95 + abs(noise(cx * 4.7 + 9, y * 0.16, cz * 4.7)) * 0.4, lump = noise(x * 0.35, y * 0.28, z * 0.35) * 0.55 + noise(x * 1.3, y * 0.8, z * 1.3) * 0.2;
    const crest = 18.6 + 1.5 * noise(x * 0.8 + 4, 0.5, z * 0.8) + 1.1 * noise(x * 2.1, 3.5, z * 2.1) - 0.03 * r * r;
    const side = r - along(wide, y) * (1 + 0.09 * cos(2 * a + 0.6)) + rib * (0.6 + 0.02 * y) - lump - 0.35;
    // Stone drips hang from the overhang on the side toward the open water.
    let drips = 99;
    for (const [t, d, low, w] of [[0.5, 4.75, 2.1, 0.5], [0.72, 4.85, 2.6, 0.4], [0.3, 4.9, 2.8, 0.42], [0.95, 4.7, 3.0, 0.36], [2.9, 4.6, 2.8, 0.4], [-1.4, 4.6, 3.0, 0.36]]) { const u = hypot(x - d * cos(t), z - d * sin(t)); drips = min(drips, max(u - w * clamp((y - low) / 1.6), low - y, y - 5.4)); }
    return max(join(side, drips, 0.35), y - crest) * 0.6;
  };
  const stain = ([x, y, z], [, up]) => { const n = noise(x * 0.9, y * 0.12, z * 0.9), k = noise(x * 0.5 + 7, y * 0.3, z * 0.5); return y < 0.9 ? "stone #4f4a40" : n > 0.28 && y < 12 ? "stone #9a6f4c" : k > 0.3 || up > 0.55 ? "stone #6d6a62" : n < -0.35 ? "stone #8a8478" : "stone #5f5a51"; };
  await part(stain, rock, [-7.4, -2.5, -7.4, 7.4, 20.6, 7.4], 0.16, 0.035);
  // Bushes hold on to the crest and to ledges on the sides.
  const bush = [[-4.4, 17.4, 0.9, 1.1], [-2.2, 18.7, -2.2, 1.0], [3.6, 18.4, 1.4, 1.5], [4.6, 17.0, -1.4, 1.3], [1.4, 18.9, -3.2, 1.2], [0.4, 14.9, 5.1, 1.5], [1.3, 15.6, 5.2, 1.1], [-1.7, 16.4, 4.7, 1.4], [-0.6, 17.6, 4.4, 1.1], [4.9, 18.9, 2.6, 1.3], [-5.3, 16.2, 0.2, 0.9], [4.9, 15.4, -2.6, 1.1], [-3.2, 15.6, -4.2, 1.2], [2.2, 13.6, 4.9, 0.8], [5.0, 13.4, 1.0, 0.9], [0.6, 10.2, 5.2, 0.75], [-5.0, 13.6, -1.8, 0.9], [-1.2, 14.2, -5.0, 1.1], [2.8, 16.0, -4.4, 1.2], [-4.2, 10.0, -3.0, 0.6]];
  const leaves = (x, y, z) => { let d = 99; for (const [a, b, c, r] of bush) d = min(d, egg(x - a, y - b, z - c, r, r * 0.72, r)); return (d + 0.55 * noise(x * 1.9, y * 1.9, z * 1.9) + 0.2 * noise(x * 4.5, y * 4.5, z * 4.5)) * 0.7; };
  await part(([x, y, z], [, up]) => (up > 0.25 && noise(x, y, z) > -0.2 ? "plain #7d9a3c" : "plain #4f7030"), leaves, [-7, 8.5, -7, 7, 21, 7], 0.17, 0.05);
}

function mosque() {
  // Its foundation was laid in 2011, so it may still be protected by copyright. It is a simple shape on purpose: the main parts in plain colors, without ornament. Please keep it simple.
  // A hall about 22 m square, a round bay on each flank, two towers toward the village and three domes.
  const WALL = "plain #eeebe2", DOME = "plain #c99a34", DARK = "plain #6b5560", W = 11, P = 1.2, T = 8.6;
  s.box("plain #b9ab8f", 0, 0, 23, 22.6, -3, P); s.box(WALL, 0, 0, 22, 21.6, P, T); s.box(WALL, 0, 0, 22.8, 22.4, T, T + 0.75);
  for (const k of [-1, 1]) s.skin(WALL, [round(3.4, P, 16, k * W * 0.9, -0.9), round(3.4, T, 16, k * W * 0.9, -0.9)]);
  const dome = (x, z, y, r) => s.skin(DOME, [[0, 1], [0.35, 0.94], [0.7, 0.71], [0.94, 0.34], [1, 0.02]].map(([t, k]) => round(r * k, y + t * r * 1.1, 16, x, z)));
  for (const x of [-8.1, 8.1]) {
    const z = 7.9, sq = (h, y) => rect(x, z, 2 * h, 2 * h, y);
    s.skin(WALL, [sq(2.1, T + 0.75), sq(2.1, 13.4)]); s.skin(WALL, [sq(2.7, 13.4), sq(2.7, 13.75)], { base: true });
    s.skin(DARK, [round(2.1, 13.75, 8, x, z), round(2, 19.85, 8, x, z)]); dome(x, z, 19.85, 1.95);
  }
  s.skin(WALL, [round(3.9, T + 0.75, 16, 0, -1.5), round(3.9, T + 2.1, 16, 0, -1.5)]); dome(0, -1.5, T + 2.1, 3.6);
  for (const x of [-8, 8]) dome(x, -7.8, T + 0.75, 1.75);
  // The front faces the village, a little north of east.
  s.turn(180 - 82);
}

const [, , which = "tapu", file = `${which}.glb`] = process.argv;
await { tapu, mosque }[which]();
writeFileSync(file, glb({ sets: s.sets, normals: which === "tapu" ? smooth : undefined }));
let n = 0, h = -99; for (const p of s.sets.values()) { n += p.length / 9; for (let i = 1; i < p.length; i += 3) h = max(h, p[i]); }
console.log(`${file}: ${n} triangles, ${h.toFixed(2)} m tall`);
