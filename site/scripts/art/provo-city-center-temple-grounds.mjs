// The grounds of the Provo City Center Temple: the fountain court, round gardens, the oval walk, the garden to the west, lawns, steps, stone planters, lamps, benches, iron fences and the flag.
// Every bed, lawn and walk follows OpenStreetMap, in provo-city-center-temple-grounds.json, and matches the public aerial photo. The steps, planters, urn and lamps look as they do in openly licensed photos on Wikimedia Commons. The fountain and the pavilion have scripts of their own.
// Typical, not recorded: which plants grow in which bed, the exact line of the fences, and how many lamps there are.
//   node site/scripts/art/provo-city-center-temple-grounds.mjs OUT.glb   after provo-temple-ground.mjs, because it follows the land.
import { readFileSync } from "node:fs";
import { gon, inside, rect, roll, smooth } from "./temple-kit.mjs";
import { grounds } from "./wasatch-grounds.mjs";

/** A round shrub. The shared one with few rings looks like a tent from close by. */
const dome = (k) => (x, y, r = 0.7, high = 1, m = "paint #456838", { z = k.ground(x, y), sides = 7 } = {}) => k.skin(m, [[0.72, 0], [1, 0.34], [0.86, 0.72], [0.34, 1]].map(([q, t], i) => [Array.from({ length: sides }, (_, j) => { const a = ((j + (i % 2) * 0.5) / sides) * 2 * Math.PI, e = r * q * (0.86 + 0.28 * roll(x * 13.7 + y * 7.1 + i * 31 + j * 5.3)); return [x + e * Math.cos(a), y + e * Math.sin(a)]; }), z + high * t]));

const [out] = process.argv.slice(2), { PI, abs, atan2, cos, floor, hypot, max, min, sin } = Math, TAU = 2 * PI;
if (!out) throw new Error("Say where to save it: node site/scripts/art/provo-city-center-temple-grounds.mjs OUT.glb");
const { beds, lawns } = JSON.parse(readFileSync(new URL("provo-city-center-temple-grounds.json", import.meta.url), "utf8")), k = grounds("us/provo", [40.23266, -111.65931]), g = k.ground; k.bush = dome(k);
/** How high the temple's floor lies over the land at its middle. The temple's own script has the same number. */
const UP = 1.15;
const PAVE = "stone #cbc4b5", JOINT = "stone #aaa292", SAND = "ashlar #dccbab", CAP = "stone #e6d9bf", LAWN = "dull #55793b", LAWN2 = "dull #608544", IRON = "metal #24282a", BRICK = "brick #c48d70", GLOW = "lamp #ffe2b0", BRONZE = "metal #3a3a2c";
const SHRUB = ["paint #4a6b38", "paint #5b7d43", "paint #3f5f38", "paint #6d8a4d"], MIX = [...SHRUB, ...SHRUB, "paint #6b3542", "paint #8a9a62"], SALVIA = ["paint #5a45a8", "paint #6f58bd", "paint #4c3a94"], SUMMER = ["paint #f4efe6", "paint #d23a4e", "paint #5f48ae", "paint #f0b93a"], ROSE = ["paint #e0668c", "paint #f6eef0", "paint #c93a5c"];

// ---- Paving, lawns and beds ----

const SITE = [[-33.4, 100], [32.9, 100], [32.9, -118.5], [-29.4, -118.5], [-28.8, -39], [-76.2, -39], [-76, 20.2], [-33.6, 20.2]];
k.area(PAVE, SITE, 0.1, { cell: 8 });
for (const r of lawns) if (Math.max(...r.map((p) => p[1])) > -118) k.area((x, y) => (floor((x + y * 0.5 + 400) / 2.4) % 2 ? LAWN : LAWN2), r, 0.14, { cell: 4 });
// Joints in the paving of the two courts: rings and spokes.
const joint = (a, b, w = 0.035) => { const l = hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [(-(b[1] - a[1]) / l) * w, ((b[0] - a[0]) / l) * w], p = (q, s) => [q[0] + n[0] * s, q[1] + n[1] * s, g(...q) + 0.118]; k.quad(JOINT, p(a, -1), p(b, -1), p(b, 1), p(a, 1)); };
const on = (r, c, a) => [c[0] + r * cos(a), c[1] + r * sin(a)], clear = (p) => !beds.some((b) => inside(p, b)) && !lawns.some((b) => inside(p, b));
for (const [c, r0, r1] of [[[0.4, -35.1], 5.2, 9.5], [[0.8, 36.1], 4.3, 9.2], [[0.9, 68.4], 4, 6], [[0, -98], 2.6, 5]]) { for (let r = r0 + 0.8; r < r1; r += 1.5) for (let i = 0; i < 48; i++) { const [a, b] = [on(r, c, (i / 48) * TAU), on(r, c, ((i + 1) / 48) * TAU)]; if (clear(a) && clear(b)) joint(a, b); } for (let i = 0; i < 24; i++) for (let r = r0; r < r1; r += 0.7) { const [a, b] = [on(r, c, (i / 24) * TAU), on(r + 0.7, c, (i / 24) * TAU)]; if (clear(a) && clear(b)) joint(a, b); } }
for (const x of [-16.6, 17.4]) for (let y = -116; y < -38; y += 2.2) joint([x - 1.3, y], [x + 1.3, y]); for (let y = -36; y < 98; y += 2.4) joint([-33, y], [-31.8, y]);

const RAISED = new Set([0, 1, 2, 3, 28, 29, 27, 5]), FLOWERS = { 0: SUMMER, 1: SUMMER, 2: SUMMER, 3: SUMMER, 28: ROSE, 29: ROSE, 5: ROSE, 4: SUMMER, 11: SUMMER, 7: SALVIA, 8: ROSE, 9: SALVIA, 10: ROSE, 41: SALVIA }, TEMPLE = new Set([16, 17, 21, 22, 23, 24, 25]);
/** An outline moved in by a distance. */
const inner = (r, by) => { const a = r.reduce((t, p, i) => { const q = r[(i + 1) % r.length]; return t + p[0] * q[1] - q[0] * p[1]; }, 0); return k.inset(a > 0 ? r : [...r].reverse(), by); };
beds.forEach((r, i) => {
  if (max(...r.map((p) => p[1])) < -99.5 && i === 47) return;
  if (RAISED.has(i)) { const level = (x, y) => g(x, y) + 0.4; k.hold(r, (x, y) => g(x, y) + 0.58, { m: SAND, cap: CAP, thick: 0.36, closed: true, deep: 0.3, every: 1.6, joint: "stone #c9b896" }); k.flowers(inner(r, 0.3), { colors: FLOWERS[i] ?? SUMMER, step: 0.5, band: 0.8, high: 0.42, level, edge: null }); return; }
  if (FLOWERS[i]) { k.flowers(r, { colors: FLOWERS[i], step: 0.58, band: 0.75, high: 0.42 }); return; }
  k.cover(r, { m: TEMPLE.has(i) ? SHRUB : MIX, step: [14, 15, 26, 34, 36, 37, 44, 45, 46].includes(i) ? 2.25 : 1.55, high: TEMPLE.has(i) ? 0.42 : 0.62, soil: "dull #5a4636", h: 0.13, edge: "stone #cfc7b7" });
});
// Clipped boxwood along the oval walk around the temple, and salvia inside it.
for (const i of [16, 17, 22, 23, 21, 24, 25]) { const r = beds[i], far = r.map((p) => hypot(p[0] / 29, p[1] / 25)), run = []; r.forEach((p, j) => { const q = r[(j + 1) % r.length]; if (far[j] > 0.9 && far[(j + 1) % r.length] > 0.9) run.push([p, q]); }); for (const [a, b] of run) { const s = (p, f) => [p[0] * f, p[1] * f]; k.leafy([s(a, 0.972), s(b, 0.972)], { wide: 0.8, high: 0.75, m: "paint #3a5a30" }); for (const [x, y] of k.spots([s(a, 0.935), s(b, 0.935)], 0.5)) k.bush(x, y, 0.27, 0.66 + 0.15 * roll(x * 5 + y), SALVIA[floor(roll(x + y * 7) * 3)], { sides: 5, rings: 2 }); } }
// White hydrangeas and roses along the lawns south of the fountain, with salvia in front.
for (const i of [12, 13]) { const r = beds[i], c = r.reduce((t, p) => [t[0] + p[0] / r.length, t[1] + p[1] / r.length], [0, 0]), e = inner(r, 0.55); for (const [x, y, t] of k.spots([...e, e[0]], 0.62)) k.bush(x, y, 0.3, 0.5 + 0.2 * roll(x * 3 + y), SALVIA[floor(roll(x * 2 + y) * 3)], { sides: 6, rings: 2 }); const f = inner(r, 1.5); for (const [x, y] of k.spots([...f, f[0]], 1.7)) if (inside([x, y], r)) k.bush(x, y, 0.62, 1.05, roll(x + y) < 0.6 ? "paint #eef0e2" : "paint #e58aa6", { sides: 8, rings: 3 }); void c; }

// ---- Steps to the doors ----

/** A stone block with a round cap, as at the foot of every stair. */
const block = (x, y, z0, z1, w = 0.8) => { k.prism(SAND, rect(x, y, w, w), z0, z1); k.prism(CAP, rect(x, y, w + 0.14, w + 0.14), z1, z1 + 0.12); k.lathe(CAP, x, y, [[w * 0.42, z1 + 0.12], [w * 0.45, z1 + 0.24], [w * 0.4, z1 + 0.38], [w * 0.24, z1 + 0.52], [0.01, z1 + 0.57]], 16); };
/** An iron lamp with a lantern, on the land or at a height. */
function lamp(x, y, high = 3.9, z = g(x, y) + 0.1) { k.lathe(IRON, x, y, [[0.2, z - 0.15], [0.2, z + 0.16], [0.13, z + 0.26], [0.12, z + 0.7], [0.07, z + 0.82], [0.05, z + high - 0.75], [0.09, z + high - 0.68], [0.05, z + high - 0.6], [0.13, z + high - 0.52]], 9); k.lathe(GLOW, x, y, [[0.12, z + high - 0.52], [0.21, z + high - 0.06]], 6); for (const [a, b] of gon(x, y, 0.17, 6)) k.bar(IRON, [x + (a - x) * 0.74, y + (b - y) * 0.74, z + high - 0.52], [x + (a - x) * 1.26, y + (b - y) * 1.26, z + high - 0.06], 0.02); k.lathe(IRON, x, y, [[0.26, z + high - 0.07], [0.22, z + high], [0.1, z + high + 0.16], [0.05, z + high + 0.22], [0.06, z + high + 0.28], [0.01, z + high + 0.4]], 6); }
/** A terrace before a door and wide steps down from it. `n` is the way they face, `from` the wall, `deep` the terrace, and `run` where the steps end. */
function entry(n, from, deep, wide, run) {
  const p = (o, u) => [n[0] * o - n[1] * u, n[1] * o + n[0] * u], box = (m, o0, o1, u0, u1, z0, z1) => { const a = p(o0, u0), b = p(o1, u1); k.prism(m, rect((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, abs(a[0] - b[0]), abs(a[1] - b[1])), z0, z1); }, end = from + deep, low = g(...p(run, 0)) + 0.1, count = Math.round((UP - low) / 0.16);
  box(SAND, from - 0.3, end, -wide / 2, wide / 2, -1.5, UP - 0.12); box(PAVE, from - 0.3, end + 0.04, -wide / 2 - 0.04, wide / 2 + 0.04, UP - 0.12, UP);
  for (let i = 0; i < count; i++) box("stone #d8cdb6", end + ((run - end) * i) / count, end + ((run - end) * (i + 1)) / count + 0.02, -wide / 2 + 0.5, wide / 2 - 0.5, -1.5, UP - ((i + 1) * (UP - low)) / (count + 0.0001) + 0.001);
  for (const s of [-1, 1]) { const u = s * (wide / 2 - 0.1); box(SAND, end - 0.2, run - 0.4, u - 0.25, u + 0.25, -1.5, low + 0.55); block(...p(run - 0.1, u), -1.5, low + 0.7); block(...p(end - 0.3, u), -1.5, UP + 0.55, 0.72); lamp(...p(end - 0.3, u), 2.5, UP + 1.1);
    const v = s * (wide / 2 - 0.75), a = [...p(end - 0.1, v), UP + 0.95], b = [...p(run - 0.1, v), low + 0.95]; k.bar(IRON, a, b, 0.06); for (const t of [0, 0.5, 1]) { const q = a.map((c, i) => c + (b[i] - c) * t); k.bar(IRON, [q[0], q[1], q[2] - 1], q, 0.045); }
    // A planter of flowers on each side of the door.
    const [x, y] = p(from + 0.75, s * 2.1); k.prism(CAP, rect(x, y, 0.75, 0.75), UP, UP + 0.14); k.lathe(CAP, x, y, [[0.2, UP + 0.14], [0.16, UP + 0.3], [0.38, UP + 0.52], [0.44, UP + 0.72], [0.4, UP + 0.74]], 14); for (let i = 0; i < 6; i++) { const [a2, b2] = gon(x, y, 0.22, 6)[i]; k.bush(a2, b2, 0.2, 0.36, i % 2 ? "paint #d2456b" : "paint #5f8547", { z: UP + 0.68, sides: 6, rings: 2 }); } }
}
entry([0, -1], 13.75, 3.6, 9, 20.2); entry([0, 1], 13.75, 2.6, 9, 19.6); entry([1, 0], 23.6, 2.4, 7.6, 29);

// ---- The urns, benches, lamps and flag ----

/** A bronze urn on a foot, full of flowers. */
function urn(x, y, z, s = 1) { const L = (m, line, n = 24) => k.lathe(m, x, y, line.map(([r, h]) => [r * s, z + h * s]), n); L(BRONZE, [[0.55, 0], [0.55, 0.1], [0.4, 0.18], [0.24, 0.34], [0.2, 0.62], [0.32, 0.82], [0.24, 1], [0.5, 1.16], [0.95, 1.34], [1.18, 1.56], [1.24, 1.66], [1.12, 1.7]]); for (let i = 0; i < 20; i++) { const a = i * 2.4, r = 0.95 * s * Math.sqrt((i + 0.5) / 20); k.bush(x + r * cos(a), y + r * sin(a), 0.26 * s, (0.4 + 0.35 * (1 - i / 20)) * s, i % 3 === 0 ? "paint #e07aa0" : i % 3 === 1 ? "paint #6a9150" : "paint #f3eff0", { z: z + 1.6 * s, sides: 6, rings: 2 }); } }
urn(0.8, 36.1, g(0.8, 36.1) + 0.45, 1.1); urn(0, -98, g(0, -98) + 0.2, 0.9); urn(0.9, 68.4, g(0.9, 68.4) + 0.2, 1);
for (const [x, y, tx, ty] of [[-7.5, -105.8, 0, -98], [7.9, -105.8, 0, -98], [-7.3, -42.5, 0.4, -35], [8.4, -42.8, 0.4, -35], [-4.1, -51.2, 0, -51], [5.1, -50.9, 0, -51], [-5.8, 66.4, 1, 68], [-3.8, 63.2, 1, 68], [5.6, 63, 1, 68], [7.7, 66.4, 1, 68], [-59.1, -15.1, -55, -5], [-70.8, -0.6, -60, 0], [-70.9, 2, -60, 1], [-5.6, 42.1, 1, 36], [-8.2, 35.8, 1, 36], [7, 42.3, 1, 36], [9.7, 35.9, 1, 36]]) k.bench(x, y, (atan2(ty - y, tx - x) * 180) / PI + 90, { wood: "paint #2c3032", iron: IRON });
for (const [x, y] of [[-29.2, 14.5], [-29.6, -12], [29.8, 14], [30, -12.5], [-20.2, 23.8], [21.4, 23.6], [-14.6, 30], [16.2, 30], [-15, 46], [16.6, 46], [-15, 58.5], [16.8, 58.5], [-15, 72], [16.8, 72], [-9.5, 81.6], [11, 81.6], [-22, 88.5], [23, 88.5], [-11.6, -20.6], [12.6, -20.6], [-16.4, -36.8], [17.4, -36.8], [-9.5, -39.8], [10.4, -39.8], [-17.9, -50], [18.4, -50], [-17.9, -66], [18.4, -66], [-17.9, -82], [18.4, -82], [-10.5, -98.8], [10.8, -98.8], [-17.9, -108], [18.4, -108], [-33, -14.5], [-33, 17], [-45, -14.6], [-45, 16.4], [-60, -13], [-61, 14], [-41.5, 5.2], [-41.5, -4.2], [-56, 6.3], [-56, -4.8], [-33, -34], [-52, -35], [-70, -35], [-33, 40], [-33, 60], [-33, 80]]) lamp(x, y);
{ const [x, y] = [22.6, -36.6], z = g(x, y); k.lathe("metal #d5d9db", x, y, [[0.22, z], [0.22, z + 0.25], [0.09, z + 0.3], [0.045, z + 12]], 10); k.lathe("gold #d4a53c", x, y, [[0.02, z + 12], [0.11, z + 12.1], [0.01, z + 12.22]], 10); const W = 2.7, H = 1.6, wave = (u) => 0.16 * sin(u * 2.6) * min(1, u), p = (u, v) => [x + 0.06 + u, y + wave(u), z + 11.8 - v - u * 0.06]; for (let i = 0; i < 13; i++) for (let j = 0; j < 12; j++) { const [u0, u1] = [j, j + 1].map((t) => (t / 12) * W), [v0, v1] = [i, i + 1].map((t) => (t / 13) * H), m = i < 7 && j < 5 ? "paint #2b3a6b" : i % 2 ? "paint #f3f1ec" : "paint #b3303b", q = [p(u0, v1), p(u1, v1), p(u1, v0), p(u0, v0)]; k.quad(m, ...q); k.quad(m, ...[...q].reverse()); } for (let i = 0; i < 5; i++) for (let j = 0; j < 6; j++) for (const s of [-1, 1]) { const u = 0.1 + j * 0.18, v = 0.1 + i * 0.17, c = p(u, v), q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [c[0] + a * 0.03, c[1] + s * 0.008, c[2] + b * 0.03]); k.quad("paint #ffffff", ...(s < 0 ? q : q.reverse())); } }

// ---- Fences, with brick posts ----

const pier = (x, y, big = 1) => { const z = g(x, y), w = 0.62 * big; k.prism(SAND, rect(x, y, w + 0.1, w + 0.1), z - 0.3, z + 0.35); k.prism(BRICK, rect(x, y, w, w), z + 0.35, z + 1.75 * big); k.prism(CAP, rect(x, y, w + 0.2, w + 0.2), z + 1.75 * big, z + 1.75 * big + 0.14); k.lathe(CAP, x, y, [[w * 0.46, z + 1.75 * big + 0.14], [w * 0.46, z + 1.75 * big + 0.22], [w * 0.36, z + 1.75 * big + 0.36], [w * 0.2, z + 1.75 * big + 0.46], [0.01, z + 1.75 * big + 0.5]], 12); };
function fence(points, every = 12) { k.fence(points, { high: 1.5, iron: IRON, bars: 0.4, postWide: 0 }); for (const [x, y, t] of k.spots(points, 3, 0.01)) { k.slab(IRON, x, y, 0.09, 0.09, 0, 1.68, t); k.post(IRON, x, y, [[0.03, 1.66], [0.08, 1.74], [0.08, 1.8], [0.05, 1.88], [0.01, 1.92]], 7); } for (const [x, y] of k.spots(points, every, 0.01)) pier(x, y); pier(...points.at(-1)); }
for (const l of [[[32.9, -97], [32.9, -39.5]], [[32.9, -33.2], [32.9, -4.5]], [[32.9, 4.5], [32.9, 51.5]], [[32.9, 55.5], [32.9, 94]], [[-29, -97], [-28.8, -39.2]], [[-31, -38.6], [-76, -38.6], [-76, -20]]]) fence(l);
// Stairs down to the rooms under the gardens: only their walls and rails, because the map's land stays closed.
for (const s of [-1, 1]) { const a = s < 0 ? [[-16.3, -30.2], [-21.8, -30.2], [-22.3, -28], [-20, -23.2]] : [[17.2, -30.4], [22, -30.2], [22.8, -28.4], [19.4, -22]]; const w = [...a.slice(0, 2), ...a.slice(2)]; k.hold(w, (x, y) => g(x, y) + 0.55, { m: SAND, cap: CAP, thick: 0.34, deep: 0.3, every: 1.6, joint: "stone #c9b896" }); k.fence(w, { high: 1.45, wall: 0.55, iron: IRON, bars: 0.28, postWide: 0 }); }

// ---- Small evergreens and garden trees that the map doesn't draw ----

for (const s of [-1, 1]) for (const y of [-13.1, 13]) { for (const x of [8.8, 10.1, 12.9]) k.cone(s * x, y * 1.03, 0.6, 3.1 + roll(x + y) * 0.9, "paint #33543a", { column: true }); for (const x of [7.2, 15.2]) k.bush(s * x, y * 1.05, 0.85, 1.25, "paint #55793f"); }
for (const [x, y] of [[-9.2, -17.5], [9.6, -17.5], [-9, 18.8], [9.6, 18.8]]) k.small(x, y, 3, 1.3, "paint #6f9450", { clumps: 7 });
for (const [x, y] of [[-27, -47], [27, -47], [26.5, 35], [-24.5, 36], [28.5, 20], [27, -20]]) k.small(x, y, 3.4, 1.5, "paint #6d2f3c", { clumps: 7 });
void smooth;
k.save(out);
