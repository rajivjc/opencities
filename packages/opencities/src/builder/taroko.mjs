// The ground at two spots in Taroko Gorge: the terrace of Eternal Spring Shrine above its waterfall with the trail cut into the cliff, and the road at the arch gate. Heights 20 m apart turn both into one long slope.
// The path is OpenStreetMap's. Where the terrace stands on it, how high it lies over the river and how deep the trail lies under it were read from openly licensed photos, listed in the place's SOURCES.md. They are estimates.
import { METERS } from "./geo.mjs";
import { taiwanGround } from "./taiwan.mjs";

const { min, max, hypot, cos, sin, PI } = Math;
/** The middle of the terrace, which way its halls face, and its paving above the sea, in meters. */
export const SHRINE = { at: [24.160822, 121.603263], facing: 47, up: 86 };
/** The ledge below the terrace, where the trail arrives, and the paving of the little bridge over the water. */
export const LEDGE = SHRINE.up - 3;
const KX = METERS * cos((SHRINE.at[0] * PI) / 180), a = ((SHRINE.facing - 180) * PI) / 180, [C, S] = [cos(a), sin(a)];
/** Meters to the right (x) and to the front (z) of the terrace's middle, for someone who looks at it from the river, and back. */
export const into = ([lat, lon]) => { const e = (lon - SHRINE.at[1]) * KX, n = (lat - SHRINE.at[0]) * METERS; return [e * C - n * S, -e * S - n * C]; };
export const out = ([x, z]) => [SHRINE.at[0] + (-x * S - z * C) / METERS, SHRINE.at[1] + (x * C - z * S) / KX];

/** The trail from the old bridge to the terrace, and the stairs at its start, as [latitude, longitude, height]. */
export const TRAIL = [[24.160955, 121.604400, 67], [24.160663, 121.604229, 80], [24.160628, 121.604095, 81], [24.160604, 121.603998, 81.4], [24.160601, 121.603878, 81.8], [24.160596, 121.603741, 82.1], [24.160601, 121.603599, 82.5]].map(([lat, lon, up]) => [...into([lat, lon]), up]).concat([[-24, 5.5, LEDGE], [-15, 5, LEDGE]]);
/** The nearest spot of the trail: how far away, its height, and whether a point lies on the river's side. */
function nearest(x, z) {
  let best = [Infinity];
  for (let i = 1; i < TRAIL.length; i++) { const [p, q] = [TRAIL[i - 1], TRAIL[i]], [dx, dz] = [q[0] - p[0], q[1] - p[1]], t = max(0, min(1, ((x - p[0]) * dx + (z - p[1]) * dz) / (dx * dx + dz * dz))), d = hypot(p[0] + dx * t - x, p[1] + dz * t - z); if (d < best[0]) best = [d, p[2] + (q[2] - p[2]) * t, dx * (z - p[1]) - dz * (x - p[0]) > 0]; }
  return best;
}

/** The ministry's height `v` at a spot, with the terrace, the ledge, the stream's drop and the trail cut into it. Under paving the ground lies 0.3 m deeper. */
export function carved(lat, lon, v) {
  const [x, z] = into([lat, lon]);
  if (x < -115 || x > 45 || z < -45 || z > 120) return v;
  const { up } = SHRINE, beside = max(-16.5 - x, x - 18, 0);
  if (beside === 0) {
    // From the back: a wall of rock, the terrace, the ledge, and the drop to the river.
    if (z < -9) return min(v, up + 2.6 * (-9 - z));
    if (z < 0.2) return up - 0.3;
    if (x > -10 && x < 9.5 ? z < 5.2 : z < 2.5) return x > 9.5 ? up - 0.5 : LEDGE - 0.5;
    return min(x < 9.5 ? LEDGE - 0.5 : up - 0.5, max(v, 57 + max(0, 22 - z) * 1.6));
  }
  const [d, h, river] = nearest(x, z);
  if (x < -16.5 && d < 60) { if (d < 3.2) return h; return river ? min(v, max(61, h - 1.1 * (d - 3.2))) : min(v, h + 3.4 * (d - 3.2)); }
  // Past the last pavilion the slope closes again.
  return x > 18 ? v + (min(v, up - 0.5 + 2.6 * max(0, -9 - z)) - v) * max(0, 1 - beside / 14) : v;
}
/** Two small buildings on the slope above the shrine. On bare slope each stands on a tall foot, so they get level ground: a spot and the half of its width in meters. */
const YARDS = [[24.160484, 121.60367, 10], [24.160155, 121.6045, 10]];
/** Highway 8 at the gorge's mouth, as [latitude, longitude, height, half its width]. It runs on a level bench above the river that heights 20 m apart don't show. The heights follow Jinwen Bridge and the town's streets. */
export const ROAD = [[24.156257, 121.62016, 62, 7], [24.156119, 121.620528, 61.4, 7], [24.156009, 121.620836, 61, 7], [24.155919, 121.62107, 60.5, 7], [24.155794, 121.621255, 60.1, 7], [24.15568, 121.621345, 59.9, 7], [24.155637, 121.621544, 59.3, 8], [24.155491, 121.62163, 59.2, 10], [24.154871, 121.622221, 58.6, 11], [24.154117, 121.622924, 57.6, 10]];
const KY = METERS, flat = ([lat, lon]) => [(lon - ROAD[7][1]) * KX, (lat - ROAD[7][0]) * KY], LINE = ROAD.map(([lat, lon, up, half]) => [...flat([lat, lon]), up, half]);
/** The height `v` at a spot, with the road's bench cut into the slope above it and filled up below it. */
function benched(lat, lon, v) {
  const [x, y] = flat([lat, lon]); if (hypot(x, y) > 260) return v;
  let best = [Infinity];
  for (let i = 1; i < LINE.length; i++) { const [p, q] = [LINE[i - 1], LINE[i]], [dx, dy] = [q[0] - p[0], q[1] - p[1]], t = max(0, min(1, ((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy))), d = hypot(p[0] + dx * t - x, p[1] + dy * t - y) - (p[3] + (q[3] - p[3]) * t); if (d < best[0]) best = [d, p[2] + (q[2] - p[2]) * t]; }
  const [d, h] = best; return d <= 0 ? h : max(h - 1.5 * d, min(h + 2.2 * d, v));
}
/** Level ground under a small building, right up to the cliff above the trail. */
function yarded(lat, lon, v, ground) {
  for (const [a0, b0, r] of YARDS) if (max(Math.abs(lat - a0) * KY, Math.abs(lon - b0) * KX) < r) return ground(a0, b0);
  return v;
}
/** The trail's walls run slantwise over the squares of the ground, which would turn them into teeth, so they are evened out over 2 m. */
function even(lat, lon, g) {
  const one = (a, b) => carved(a, b, g(a, b)), [x] = into([lat, lon]); if (x > -19 || x < -115) return one(lat, lon);
  let sum = 0; for (const i of [-1.7, 0, 1.7]) for (const j of [-1.7, 0, 1.7]) sum += one(lat + i / KY, lon + j / KX); return sum / 9;
}
/** What `finer` reads around a spot. */
export async function shrineGround([lat, lon], half) {
  const r = (half + 30) / METERS, g = await taiwanGround([lat - r, lon - r * 1.1, lat + r, lon + r * 1.1]);
  return (x, y) => { const q = [lat + y / METERS, lon + x / KX]; return benched(...q, yarded(...q, even(...q, g), (a, b) => even(a, b, g))); };
}
export const SPOTS = [[...SHRINE.at, 42], [24.16069, 121.60385, 62], [24.1561, 121.6206, 60], [24.155491, 121.62163, 60], [24.15465, 121.6224, 60], ...YARDS.map(([a, b]) => [a, b, 30])];
