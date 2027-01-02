// The Fighting Cock Islets of Ha Long Bay, two rocks about 12 m tall that seem to kiss.
// Where they stand comes from OpenStreetMap, and their shape is drawn by eye from openly licensed photos on Wikimedia Commons, so the details, colors and widths are estimates. In meters, x east, y up, z south, from 20.8905, 107.0262.
//   node site/scripts/art/ha-long-bay.mjs cocks.glb
import { writeFileSync } from "node:fs";
import { abs, cos, egg, hypot, lighten, max, mesh, min, noise, sin } from "./sculpt.mjs";
import { along, glb, shape } from "./tools.mjs";

const s = shape(), smooth = new Map();
async function part(paint, f, bounds, cell, error) {
  const raw = mesh(f, bounds, cell), light = await lighten({ ...raw, name: "part", color: Array.from({ length: raw.position.length / 3 }, () => [1, 1, 1]) }, error);
  for (let i = 0; i < light.index.length; i += 3) {
    const t = [0, 1, 2].map((k) => light.index[i + k] * 3), p = t.map((a) => light.position.slice(a, a + 3)), n = t.map((a) => light.normal.slice(a, a + 3)), mid = (list) => [0, 1, 2].map((k) => (list[0][k] + list[1][k] + list[2][k]) / 3);
    const m = paint(mid(p), mid(n));
    s.tri(m, ...p); if (!smooth.has(m)) smooth.set(m, []); smooth.get(m).push(...n.flat());
  }
}

// Each rock by height: its two ends along the line through both rocks, and half its depth. The western one leans out over a worn foot, toward the other. The eastern one has a narrow head and a long low tail.
const ROCKS = [
  { at: [-10.5, 1], rows: [[-3, -4.9, 4.9, 4.4], [0, -5.2, 5.1, 4.5], [0.9, -5.6, 5.0, 4.6], [2, -6.3, 5.6, 5.3], [4, -6.2, 6.1, 5.5], [7, -5.2, 6.5, 5.3], [9.5, -3.9, 6.6, 4.7], [11, -3.0, 5.7, 3.9], [12, -1.9, 4.2, 2.7], [13, -1, 3, 1.5]], top: 12.0, seed: 3 },
  { at: [13, -2], rows: [[-3, -4.9, 7.2, 4.4], [0, -4.9, 7.4, 4.4], [0.9, -5.0, 7.2, 4.4], [2, -5.3, 7.2, 4.9], [4, -5.4, 5.6, 4.7], [6, -5.3, 3.3, 4.2], [8, -5.5, 1.4, 3.6], [10, -5.7, -0.4, 2.9], [11.3, -5.2, -1.6, 2.1], [12.4, -4.6, -2.4, 1.2]], top: 11.4, seed: 17 },
];
const LEAN = -0.14; // The line through both, a little north of west to south of east on the map.
const local = ({ at }, x, z) => { const a = x - at[0], b = z - at[1]; return [a * cos(LEAN) - b * sin(LEAN), a * sin(LEAN) + b * cos(LEAN)]; };
for (const r of ROCKS) {
  const low = r.rows.map(([y, a]) => [y, a]), high = r.rows.map(([y, , b]) => [y, b]), deep = r.rows.map(([y, , , d]) => [y, d]);
  const rock = (x, y, z) => {
    const [u, v] = local(r, x, z), a = along(low, y), b = along(high, y), d = along(deep, y), m = (a + b) / 2, w = (b - a) / 2, q = hypot((u - m) / w, v / d), q4 = (abs((u - m) / w) ** 3 + abs(v / d) ** 3) ** (1 / 3), i = r.seed;
    // Blocks split by slanting cracks, pitted by rain.
    const crack = abs(noise(x * 0.42 + i, y * 0.2 + x * 0.12, z * 0.42)) * 1.1 + abs(noise(x * 1.1 + i, y * 0.6, z * 1.1)) * 0.5, lump = noise(x * 0.3 + i, y * 0.3, z * 0.3) * 0.5 + noise(x * 1.5, y * 1.2 + i, z * 1.5) * 0.22;
    return max(((q + q4) / 2 - 1) * min(w, d) + crack - lump - 0.35, y - r.top - 0.5 * noise(x * 0.9 + i, 0.5, z * 0.9)) * 0.6;
  };
  const [cx, cz] = r.at, paint = ([x, y, z], [, up]) => { const n = noise(x * 0.5, y * 0.16, z * 0.5), k = noise(x * 1.1 + 7, y * 0.5, z * 1.1); return y < 0.9 ? "stone #8f887a" : n > 0.42 && y < 8 ? "stone #968571" : up > 0.55 || k > 0.32 ? "stone #77746c" : n < -0.3 ? "stone #a09c92" : "stone #88847b"; };
  await part(paint, rock, [cx - 9, -2.5, cz - 8, cx + 9.5, 13.4, cz + 8], 0.17, 0.035);
}
const bush = [[0, -0.2, 11.6, 0, 1.3], [0, 2.4, 12, 0.6, 1.2], [0, 4.2, 11.3, -0.8, 1.0], [0, -2.6, 10.6, 1.2, 0.9], [1, -3.6, 11.6, 0.4, 1.0], [1, 0.4, 8.4, 0.5, 0.9], [1, -1.8, 9.9, -0.8, 0.7], [1, 6.2, 2.9, 0.6, 1.2], [1, 5.2, 4.1, -1, 0.8]].map(([k, u, y, v, r]) => { const { at } = ROCKS[k]; return [at[0] + u * cos(LEAN) + v * sin(LEAN), y, at[1] - u * sin(LEAN) + v * cos(LEAN), r]; });
const leaves = (x, y, z) => { let d = 99; for (const [a, b, c, r] of bush) d = min(d, egg(x - a, y - b, z - c, r, r * 0.75, r)); return (d + 0.5 * noise(x * 1.9, y * 1.9, z * 1.9) + 0.2 * noise(x * 4.5, y * 4.5, z * 4.5)) * 0.7; };
await part((_, [, up]) => (up > 0.25 ? "plain #6f8f3c" : "plain #4b6b2f"), leaves, [-20, 1.5, -6, 23, 14, 7], 0.18, 0.05);

const file = process.argv[2] ?? "cocks.glb";
writeFileSync(file, glb({ sets: s.sets, normals: smooth }));
let n = 0, h = -99; for (const p of s.sets.values()) { n += p.length / 9; for (let i = 1; i < p.length; i += 3) h = max(h, p[i]); }
console.log(`${file}: ${n} triangles, ${h.toFixed(2)} m tall`);
