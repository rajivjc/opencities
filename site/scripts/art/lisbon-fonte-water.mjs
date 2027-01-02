// The water of Lisbon's Fonte Luminosa: the pool, the basin under the bowls, the cascades, the jets and the pool on the terrace.
//   node site/scripts/art/lisbon-fonte-water.mjs   (any time; `npm run pools` keeps what this wrote)
// The outlines and the heights come from the same laser scan and aerial photo as lisbon-fonte.mjs. How the water falls and where the jets start follow openly licensed photos, listed in places/pt/lisbon/SOURCES.md.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { grow, side } from "./london-kit.mjs";
import { BOWLS, LIP, MERMAIDS, POOL, RIDER, TOP, spot } from "./lisbon-fonte.mjs";

const { PI, acos, cos, max, min, round, sin, atan2, hypot } = Math, file = new URL("../../../places/pt/lisbon/pools.json", import.meta.url), checked = "2027-01-02", TURN = 4.32;
const at = (p) => spot(p).map((n) => round(n * 1e6) / 1e6), cm = (n) => round(n * 100) / 100;
/** How high the square stands, where the pool's own zero is. Every height below is in meters above the sea, and is written from here. */
const SQUARE = 69.13, up = (z) => cm(z - SQUARE);
/** A direction on the plan as degrees clockwise from north. */
const heading = (u, v) => round((((atan2(u, v) * 180) / PI - TURN + 360) % 360) * 10) / 10;

const water = 69.7, middle = 71.0;
const basins = [
  { ring: POOL(18.8, 1).map(at), depth: cm(water - 69.15), up: 0.02, rim: 0.36, floor: "stone", paint: "#8f9a86" },
  { ring: grow([...LIP, [1.5, -18.9], [1.5, 18.9]], -1.3).map(at), depth: 0.5, up: up(middle - 0.5), rim: 0.15, floor: "stone", paint: "#9db3ab" },
];

// ---------- The cascades ----------
const falls = [];
/** Water over the edge of a bowl, as straight pieces along its curve. */
const over = (u, v, r, n, top, low) => { const most = acos(max(-1, u / r)) * 0.985; for (let i = 0; i < n; i++) { const [a, b] = [i, i + 1].map((k) => -most + (2 * most * k) / n); falls.push({ from: at([u - r * cos(a), v - r * sin(a)]), to: at([u - r * cos(b), v - r * sin(b)]), top: up(top), low: up(low) }); } };
for (const { v, low, high } of BOWLS) { const big = v === 0; over(low.u, v, low.r + 0.14, big ? 14 : 6, 77.18, middle); over(high.u, v, high.r + 0.1, big ? 10 : 4, 78.88, 77.08); }
// Thirteen spouts in the wall.
for (const [v, wide, n] of [[13.65, 4.15, 3], [5, 2.85, 2], [0, 4.3, 3], [-5, 2.85, 2], [-13.65, 4.15, 3]]) for (let i = 0; i < n; i++) { const c = v - wide / 2 + (wide * (i + 0.5)) / n, h = wide / n / 2 - 0.2; falls.push({ from: at([-0.42, c + h]), to: at([-0.42, c - h]), top: up(79.9), low: up(78.85) }); }

// ---------- The jets ----------
const jets = [], jet = ([u, v], high, reach, [x, y], z) => jets.push([...at([u, v]), high, cm(reach), heading(x, y), up(z)]);
// A ring of low ones along the edge, all toward the middle.
for (let i = 0; i < 56; i++) { const a = PI / 2 + (PI * (i + 0.5)) / 56, c = [cos(a), sin(a)]; jet([-10.4 + 18.55 * c[0], 18.55 * c[1]], 0.75, 2.1, [-c[0], -c[1]], 69.95); }
// Each mermaid throws one from her shell toward the middle.
MERMAIDS.forEach(([u, v]) => { const to = [-15.5, Math.sign(v) * (Math.abs(v) > 10 ? 4.6 : 1.2)], d = [to[0] - u, to[1] - v], l = hypot(...d); jet([u + (d[0] / l) * 0.45, v + (d[1] / l) * 0.45], 1.0, l, d, 72.7); });
// Low spray around every statue.
for (const [[u, v], a, b, n, high] of [[RIDER, 2.5, 1.65, 14, 1.3], ...MERMAIDS.map((p) => [p, 1.12, 1.12, 7, 0.9])]) for (let i = 0; i < n; i++) { const g = ((i + 0.5) / n) * 2 * PI; jet([u + a * cos(g), v + b * sin(g)], high, 0.9, [cos(g), sin(g)], 69.85); }

const sources = [
  { url: "https://dados.gov.pt/pt/datasets/dados-lidar-de-portugal-continental/", checked, used: "The laser scan of 2024: outlines, edges and levels" },
  { url: "https://commons.wikimedia.org/wiki/Category:Fonte_Luminosa_(Lisboa)", checked, used: "Open photos, each named in SOURCES.md: how the water falls and where the jets start" },
];
const notes = "The number of jets, how high they rise and how deep the water is are estimated from photos. The real water runs at certain hours only, and here it always runs.";
const [a0, a1, c0, c1] = TOP;
const own = [
  { id: "fonte-luminosa", name: "Fonte Luminosa", by: "ee02217", sources, notes, basins, jets, falls },
  { id: "fonte-luminosa-terrace", name: "Fonte Luminosa terrace pool", by: "ee02217", sources: sources.slice(0, 1), notes: "Its depth is estimated.", basins: [{ ring: [[a0 + 0.35, c0 + 0.35], [a1 - 0.35, c0 + 0.35], [a1 - 0.35, c1 - 0.35], [a0 + 0.35, c1 - 0.35]].map(at), depth: 0.4, rim: 0.15, floor: "tiles", paint: "#a9c6c8" }] },
];
const old = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : { source: "OpenStreetMap contributors", license: "ODbL", read: checked, pools: [] };
const ids = new Set(own.map((p) => p.id));
writeFileSync(file, `${JSON.stringify({ ...old, pools: [...old.pools.filter((p) => !ids.has(p.id)), ...own] }, null, 1)}\n`);
console.log(`Wrote ${own.length} pools, ${jets.length} jets and ${falls.length} falls.`);
