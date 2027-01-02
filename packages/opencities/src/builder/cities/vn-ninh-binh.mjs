import { ringsOf } from "../areas.mjs";
import { islandsOf } from "../bare.mjs";
import { GLO30, glo30 } from "../glo30.mjs";
import { insideOf, METERS, middle } from "../geo.mjs";
import { worldHeights } from "../ground.mjs";
import { clear } from "../clear.mjs";
import { overturePieces } from "../overture.mjs";
import { RIVERS, STAIRS } from "../ninh-binh-rivers.mjs";
import { unmapped } from "../rio.mjs";
import { woodsFrom, WORLDCOVER } from "../landcover.mjs";

// Ninh Binh: river valleys between limestone peaks.

const soft = (t) => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k); };

/** The lowest or highest height within `r` spots of each spot of a square grid. */
const around = (up, across, r, pick) => { const line = (from, step) => Float32Array.from(from, (_, k) => { const at = step === 1 ? k % across : Math.floor(k / across); let v = from[k]; for (let d = -r; d <= r; d++) if (at + d >= 0 && at + d < across) v = pick(v, from[k + d * step]); return v; }); return line(line(up, 1), across); };

/** Satellites blur a limestone wall into a slope. Between the lowest and the highest ground within 45 m, this moves the middle heights toward the nearer end, so a wall stands steeper in the same place. Tops, feet and gentle hills stay as they are. */
export function steeper(up, across, r = 3) {
  const low = around(up, across, r, Math.min), high = around(up, across, r, Math.max);
  return up.map((v, k) => { const tall = high[k] - low[k], t = tall > 0 ? (v - low[k]) / tall : 0; return v + (low[k] + tall * soft(t) - v) * soft((tall - 12) / 25); });
}

/** Lays the water level. `wet` marks the water on a square grid of `high` rows of `cell` meters. Water that touches gets one level, the lower fifth of its heights, and the ground within `bank` meters of it stays low, so that no river climbs the foot of a wall. Gives the height at a spot of that grid, from its usual height. */
export function levelled(wet, across, cell, height, bank = 21) {
  const level = new Float32Array(across * across).fill(NaN), far = new Float32Array(across * across).fill(Infinity);
  for (let first = 0; first < wet.length; first++) {
    if (!wet[first] || !Number.isNaN(level[first])) continue;
    const pool = [first]; level[first] = 0;
    for (let q = 0; q < pool.length; q++) { const k = pool[q], i = k % across; for (const n of [i > 0 ? k - 1 : -1, i < across - 1 ? k + 1 : -1, k - across, k + across]) if (n >= 0 && n < wet.length && wet[n] && Number.isNaN(level[n])) { level[n] = 0; pool.push(n); } }
    const all = pool.filter((_, i) => i % Math.ceil(pool.length / 2000) === 0).map(height).sort((a, b) => a - b), own = all[Math.floor(all.length / 5)];
    for (const k of pool) { level[k] = own; far[k] = 0; }
  }
  // Each dry spot learns how far the nearest water is, and its level, in two sweeps over the grid.
  const reach = (k, n, d) => { if (n >= 0 && n < wet.length && far[n] + d < far[k]) { far[k] = far[n] + d; level[k] = level[n]; } }, slant = cell * Math.SQRT2;
  for (let k = 0; k < wet.length; k++) { const i = k % across; if (i) { reach(k, k - 1, cell); reach(k, k - across - 1, slant); } reach(k, k - across, cell); if (i < across - 1) reach(k, k - across + 1, slant); }
  for (let k = wet.length - 1; k >= 0; k--) { const i = k % across; if (i < across - 1) { reach(k, k + 1, cell); reach(k, k + across + 1, slant); } reach(k, k + across, cell); if (i) reach(k, k + across - 1, slant); }
  return (k, z) => (far[k] === 0 ? level[k] : far[k] < 200 ? Math.min(z, Math.max(level[k] + 0.4 + Math.max(0, far[k] - bank) * 3, level[k] + 0.4)) : z);
}

/** Level courts at the foot of a hill, which the coarse heights draw as part of its slope: the middle, and how far the level ground reaches, in meters. Seen in openly licensed photos. Each lies at its lowest spot near the middle and blends into the slope around it. The temple of King Đinh has two, along its path. */
const COURTS = [[20.217255, 105.915692, 15], [20.2175, 105.91570, 14], [20.28461, 105.90514, 18], [20.28448, 105.90549, 18], [20.28422, 105.90622, 16]];
const offCourt = (lat, lon, [a, b]) => Math.hypot((lat - a) * METERS, (lon - b) * METERS * Math.cos((a * Math.PI) / 180));

/** Where no wild trees stand: the temples' courts and the way to them, as [latitude, longitude, meters]. */
const GLADES = [[20.217255, 105.915692, 16], [20.2175, 105.91567, 20], ...[0, 18, 36, 54, 72, 90, 108, 124].map((d) => [20.28461 - (d * 0.358) / METERS, 105.90514 + (d * 0.934) / 104436, 15]), [20.2738, 105.8647, 45], [20.27596, 105.86581, 45], [20.276117, 105.863963, 22], [20.2778, 105.8668, 32], [20.279, 105.86742, 24]];

/** The stairs, with pieces that touch joined into one line. */
function flights() {
  const lines = STAIRS.map((f) => [...f.line]), same = (a, b) => a[0] === b[0] && a[1] === b[1];
  for (let again = true; again; ) { again = false; for (let i = 0; i < lines.length && !again; i++) for (let j = 0; j < lines.length && !again; j++) if (i !== j && same(lines[i].at(-1), lines[j][0])) { lines[i] = [...lines[i], ...lines[j].slice(1)]; lines.splice(j, 1); again = true; } }
  return lines;
}

/** Ground heights. The usual world heights keep the peaks steep but are rough on the flat fields (about 5 m). Copernicus GLO-30 has the fields flat but the peaks up to 60 m too low. So the fields come from GLO-30 and the peaks from the usual heights, with a soft change between 12 and 30 m. */
export async function ninhBinhGround([s, w, n, e], say = () => {}, ways = [], all = []) {
  const low = await glo30([s, w, n, e], say), lat0 = (s + n) / 2, lon0 = (w + e) / 2, kx = METERS * Math.cos((lat0 * Math.PI) / 180), half = Math.max(((n - s) / 2) * METERS, ((e - w) / 2) * kx) + 100, across = Math.round((2 * half) / 15) + 1, cell = (2 * half) / (across - 1);
  const between = (grid, wide, size) => (x, y) => { const a = Math.min(wide - 1.001, Math.max(0, (x + half) / size)), b = Math.min(wide - 1.001, Math.max(0, (half - y) / size)), i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, k = j * wide + i; return (grid[k] * (1 - u) + grid[k + 1] * u) * (1 - v) + (grid[k + wide] * (1 - u) + grid[k + wide + 1] * u) * v; };
  const peaks = await worldHeights([lat0, lon0], half, across), rough = Float32Array.from(peaks, (high, k) => { const flat = low(lat0 + (half - Math.floor(k / across) * cell) / METERS, lon0 + ((k % across) * cell - half) / kx); return Math.max(0, flat + Math.max(0, high - flat) * soft((flat - 12) / 18)); });
  const dry = between(steeper(rough, across), across, cell);
  // The water, on squares of 5 m.
  const SIZE = 5, wide = Math.round((2 * half) / SIZE) + 1, size = (2 * half) / (wide - 1), wet = new Uint8Array(wide * wide), flat = (l) => l.map(([lon, lat]) => [(lon - lon0) * kx, (lat - lat0) * METERS]);
  const paint = (x0, y0, x1, y1, on, as = 1) => { for (let j = Math.max(0, Math.ceil((half - y1) / size)); j <= Math.min(wide - 1, (half - y0) / size); j++) for (let i = Math.max(0, Math.ceil((x0 + half) / size)); i <= Math.min(wide - 1, (x1 + half) / size); i++) if (on(i * size - half, half - j * size)) wet[j * wide + i] = as; };
  const fill = (r, as) => { if (r.length < 4) return; const on = insideOf(r), xs = r.map((p) => p[0]), ys = r.map((p) => p[1]); paint(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => on([x, y]), as); };
  const water = all.filter((e) => e.tags?.natural === "water");
  for (const e of water) for (const ring of e.geometry ? [e.geometry.map((p) => [p.lon, p.lat])] : ringsOf(e.members ?? [])) fill(flat(ring), 1);
  for (const ring of islandsOf(water)) fill(flat(ring), 0);
  for (const { tags: t = {}, geometry } of all) {
    if (!geometry || t.tunnel || !(t.waterway === "river" || (t.waterway && Number(t.width) > 5))) continue;
    const l = flat(geometry.map((p) => [p.lon, p.lat])), r = (Number(t.width) || 12) / 2;
    for (let i = 1; i < l.length; i++) { const [ax, ay] = l[i - 1], [bx, by] = l[i], dx = bx - ax, dy = by - ay, long = dx * dx + dy * dy || 1; paint(Math.min(ax, bx) - r, Math.min(ay, by) - r, Math.max(ax, bx) + r, Math.max(ay, by) + r, (x, y) => { const q = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / long)); return Math.hypot(x - ax - q * dx, y - ay - q * dy) <= r; }); }
  }
  const at = (k) => dry((k % wide) * size - half, half - Math.floor(k / wide) * size), even = levelled(wet, wide, size, at), done = between(Float32Array.from(wet, (_, k) => even(k, at(k))), wide, size);
  const plain = (lat, lon) => done((lon - lon0) * kx, (lat - lat0) * METERS), courts = COURTS.map((c) => { let low = Infinity; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) low = Math.min(low, plain(c[0] + (i * c[2] * 0.6) / METERS, c[1] + (j * c[2] * 0.6) / kx)); return [...c, low]; });
  const level = (lat, lon) => courts.reduce((z, c) => { const far = offCourt(lat, lon, c) - c[2] - cell; return far < 20 ? c[3] + (z - c[3]) * soft(far / 20) : z; }, plain(lat, lon));
  // The heights blur and shift a rock wall, so stairs that wind up beside it would run through it. Along each flight the ground rises at most as steeply as stairs do.
  const STEP = 4, MOST = 0.48 * STEP, NEAR = 15, FAR = 30, spots = new Map(), key = (x, y) => Math.floor(x / FAR) * 1e5 + Math.floor(y / FAR);
  for (const line of flights()) {
    const at = []; let left = 0;
    line.forEach(([lat, lon], i) => { const q = [(lon - lon0) * kx, (lat - lat0) * METERS]; if (!i) return at.push(q); const p = [(line[i - 1][1] - lon0) * kx, (line[i - 1][0] - lat0) * METERS], long = Math.hypot(q[0] - p[0], q[1] - p[1]); for (let d = STEP - left; d <= long; d += STEP) at.push([p[0] + ((q[0] - p[0]) * d) / long, p[1] + ((q[1] - p[1]) * d) / long]); left = (left + long) % STEP; });
    const z = at.map(([x, y]) => level(lat0 + y / METERS, lon0 + x / kx)), under = [...z], over = [...z];
    for (let i = 1; i < z.length; i++) { under[i] = Math.min(under[i], under[i - 1] + MOST); over[i] = Math.max(over[i], over[i - 1] - MOST); }
    for (let i = z.length - 2; i >= 0; i--) { under[i] = Math.min(under[i], under[i + 1] + MOST); over[i] = Math.max(over[i], over[i + 1] - MOST); }
    at.forEach(([x, y], i) => { const k = key(x, y); (spots.get(k) ?? spots.set(k, []).get(k)).push([x, y, (under[i] + over[i]) / 2]); });
  }
  return (lat, lon) => {
    const z = level(lat, lon), x = (lon - lon0) * kx, y = (lat - lat0) * METERS; let near = FAR, sum = 0, all = 0;
    for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) for (const [a, b, up] of spots.get(key(x + i * FAR, y + j * FAR)) ?? []) { const d = Math.hypot(x - a, y - b); if (d < FAR) { const w = (1 - d / FAR) ** 4; near = Math.min(near, d); sum += w * up; all += w; } }
    return all ? z + (sum / all - z) * soft((FAR - near) / (FAR - NEAR)) : z;
  };
}

/** Houses that still stood on a street or in a pond once they were joined into blocks, as [latitude, longitude, meters]. */
const STRAY = [[20.272091, 105.949822, 9], [20.194964, 105.959073, 9], [20.190392, 105.963740, 9], [20.193748, 105.965363, 9], [20.209060, 105.961106, 9], [20.297764, 105.871213, 9], [20.191266, 105.964442, 9], [20.218901, 105.849408, 9], [20.248252, 105.938939, 9], [20.258891, 105.966994, 9], [20.283301, 105.861216, 9], [20.272191, 105.949814, 9], [20.218146, 105.935807, 9], [20.260377, 105.963838, 9], [20.197992, 105.929629, 9], [20.220714, 105.949921, 9]];

/** Outlines from satellite pictures, without the ones on a slope of more than about 24 degrees, where a bare rock looked like a roof, and the ones in the temples' courts. */
async function pieces(box, say) {
  const all = await overturePieces(box, say), at = await ninhBinhGround(box), D = 15 / METERS, E = D / Math.cos((box[0] * Math.PI) / 180);
  return all.filter(({ ring }) => { const [lon, lat] = middle(ring); return Math.hypot(at(lat + D, lon) - at(lat - D, lon), at(lat, lon + E) - at(lat, lon - E)) < 13 && ![...GLADES, ...STRAY].some((c) => offCourt(lat, lon, c) < c[2]); });
}

/** Whether a tree's shadow stays on the ground. The map lays it on a flat sheet through the tree's foot, tilted like the ground there, and near a cliff that sheet leaves the ground. Trees whose shadow would hang more than 3 m in the air, in the afternoon or the evening, are left out. */
function shaded([x2, y2, tall], up) {
  const x = x2 / 2, y = y2 / 2, land = (e, n) => up([e * 2, n * 2]), foot = land(x, y), u = (land(x + 8, y) - land(x - 8, y)) / 16, v = (land(x, y + 8) - land(x, y - 8)) / 16;
  for (const [e, high, south] of [[-0.12, 0.92, 0.42], [-0.62, 0.6, 0.5]]) for (const [a, b, q] of [[0, 0, 1], [0, 0, 0.65], [0.33, 0, 0.65], [-0.33, 0, 0.65], [0, 0.33, 0.65], [0, -0.33, 0.65], [0, 0, 0.35]]) {
    const far = ((q - u * a - v * b) * tall) / Math.max(0.3, 1 - (u * e - v * south) / high), dx = a * tall - (e / high) * far, dy = b * tall + (south / high) * far;
    if (foot + u * dx + v * dy + 0.5 - land(x + dx, y + dy) > 3) return false;
  }
  return true;
}

export default {
  box: [20.16, 105.82, 20.33, 105.99], ground: ninhBinhGround, groundSource: { ...GLO30, used: "Ground heights of the fields and valleys. The peaks come from the terrain tiles" }, mountains: true, peaks: "named", step: 15,
  outlines: pieces, houses: (found, taken, map) => clear(unmapped(found, taken), { ...map, ground: [...map.ground.map((e) => (e.tags?.intermittent ? { ...e, tags: { ...e.tags, intermittent: undefined } } : e)), ...RIVERS.map(({ width, line }) => ({ type: "way", tags: { waterway: "river", width: String(width) }, geometry: line.map(([lat, lon]) => ({ lat, lon })) }))] }), woods: woodsFrom, glades: GLADES, clearWalls: true, keeps: shaded, woodsSource: WORLDCOVER,
  rivers: { lines: RIVERS, source: { name: "Contains modified Copernicus Sentinel data 2025", license: "Copernicus Sentinel data terms", url: "https://sentinels.copernicus.eu/documents/247904/690755/Sentinel_Data_Legal_Notice", used: "How wide the rivers are that OpenStreetMap has only as lines, measured by OpenCities" } },
  source: { name: "Overture Maps Foundation, from Microsoft Global ML Building Footprints and Google Open Buildings", license: "ODbL-1.0 (Microsoft); CC BY 4.0, also offered under ODbL-1.0 (Google)", url: "https://docs.overturemaps.org/attribution/", used: "Houses that OpenStreetMap doesn't have" },
};
