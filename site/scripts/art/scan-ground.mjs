// Tools for models that show the ground itself, from England's laser scan: cliffs, a river under a bridge, a railway up a hill. Used by the scripts for Exmoor.
import { groundFrom } from "../../../packages/opencities/src/builder/bridges.mjs";
import { EMPTY, heights } from "../../../packages/opencities/src/builder/england.mjs";
import { METERS } from "../../../packages/opencities/src/builder/geo.mjs";
import { mix } from "./tools.mjs";

const { PI, cos, sin, floor, hypot, max, min, round } = Math;

/** Meters east and north of `home`, to latitude and longitude, and to the half meters that the map counts in. */
export function around(home, center) {
  const kx = METERS * cos((center[0] * PI) / 180), offset = [(home[1] - center[1]) * kx, (home[0] - center[0]) * METERS];
  return { kx, offset, spot: ([x, y]) => [home[0] + y / METERS, home[1] + x / kx], from: ([lat, lon]) => [(lon - home[1]) * kx, (lat - home[0]) * METERS], land: (hills) => { const up = groundFrom(hills), low = hills.low ?? 0; return ([x, y]) => up([2 * (x + offset[0]), 2 * (y + offset[1])]) + low; } };
}

/** The bare ground around `home` in meters above the sea, as a function of meters east and north. */
export async function scanned(home, half) {
  const FINE = 0.5, bare = await heights("ground", home, half, FINE), n = bare.n, raw = Float32Array.from(bare.up, (h) => (h === EMPTY ? -1 : h / 10));
  // The scan's squares are turned a little against the map's, so each spot is the middle of its neighbors. Where the survey stops, there is sea.
  const smooth = (from, a) => from.map((h, k) => { const i = a === 1 ? k % n : floor(k / n); return i && i < n - 1 ? (from[k - a] + 2 * h + from[k + a]) / 4 : h; }), even = smooth(smooth(raw, 1), n);
  return (x, y) => {
    const c = min(n - 1.01, max(0, (x + half) / FINE - 0.5)), r = min(n - 1.01, max(0, (half - y) / FINE - 0.5)), i = floor(c), j = floor(r), k = j * n + i;
    return mix(mix(even[k], even[k + 1], c - i), mix(even[k + n], even[k + n + 1], c - i), r - j);
  };
}

/** Smooth random numbers from 0 to 1, the same on every run. */
const roll = (i, j, k) => { const v = sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return v - floor(v); };
export const noise = (x, y, z) => { const [i, j, k] = [x, y, z].map(floor), [u, v, w] = [x - i, y - j, z - k].map((t) => t * t * (3 - 2 * t)), at = (a, b, c) => roll(i + a, j + b, k + c), flat = (c) => mix(mix(at(0, 0, c), at(1, 0, c), u), mix(at(0, 1, c), at(1, 1, c), u), v); return mix(flat(0), flat(1), w); };

/** How far a spot is from an outline, in meters. */
export const apart = ([x, y], ring) => ring.reduce((least, [ax, ay], i) => { const [bx, by] = ring[(i + 1) % ring.length], dx = bx - ax, dy = by - ay, t = max(0, min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); return min(least, hypot(x - ax - t * dx, y - ay - t * dy)); }, Infinity);

/** Lowers the map's ground only as far as needed: under each of `spots`, as [east, north, highest], and only at the map's own heights that `mayMove`, never below `least`. Run it once per build, or the ground sinks again. */
export function lowered(scene, [ox, oy], spots, mayMove, least) {
  const { hills } = scene, { half, across, steps } = hills, up = new Float64Array(steps.length), cell = (2 * half) / (across - 1), low = hills.low ?? 0, free = new Map(), floors = new Map();
  steps.reduce((s, v, i) => { up[i] = (s + v) / 10; return s + v; }, 0);
  const before = up.slice(), seat = (k) => [(k % across) * cell - half - ox, half - floor(k / across) * cell - oy], once = (map, k, f) => { if (!map.has(k)) map.set(k, f(seat(k), k)); return map.get(k); };
  for (let turn = 0; turn < 80; turn++) for (const [x, y, most] of spots) {
    const c = (x + ox + half) / cell, r = (half - y - oy) / cell, i = floor(c), j = floor(r), u = c - i, v = r - j, k = j * across + i, four = [[k, (1 - u) * (1 - v)], [k + 1, u * (1 - v)], [k + across, (1 - u) * v], [k + across + 1, u * v]], over = four.reduce((s, [q, w]) => s + up[q] * w, 0) - (most - low);
    if (over <= 0) continue;
    const able = four.filter(([q]) => once(free, q, mayMove)), sum = able.reduce((s, [, w]) => s + w * w, 0);
    if (sum > 1e-4) for (const [q, w] of able) up[q] = max(min(up[q], once(floors, q, (at, n) => least(at, before[n] + low)) - low), up[q] - (over * w) / sum);
  }
  const moved = [...up.keys()].filter((k) => up[k] < before[k] - 0.05); console.log(`Lowered ${moved.length} of the map's heights, by up to ${max(0, ...moved.map((k) => before[k] - up[k])).toFixed(0)} m`);
  let was = 0;
  return { ...scene, hills: { ...hills, steps: Array.from(up, (v) => { const now = round(v * 10), d = now - was; was = now; return d; }) } };
}
