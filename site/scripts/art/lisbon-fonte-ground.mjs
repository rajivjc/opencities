// The ground around Lisbon's Fonte Luminosa as the national laser scan measured it. The map's coarse heights drew the cliff behind the fountain as a long slope, so the level square in front of it lay on a hillside.
//   node site/scripts/art/lisbon-fonte-ground.mjs, and then lisbon-fonte.mjs
// Run both again after `npm run new`, `npm run roads` or lisbon-ground.mjs. It changes heights in scene.json: of the ground, and of the raised roads and posts that stand on it. It also takes out the two flat ponds that the map draws there, because pools.json has the real ones. A second run changes nothing.
// Where the heights come from is in places/pt/lisbon/SOURCES.md.
import { readFileSync, writeFileSync } from "node:fs";
import { groundFrom } from "../../../packages/opencities/src/builder/bridges.mjs";
import { stepsOf } from "../../../packages/opencities/src/builder/ground.mjs";
import { STAIRS, spot } from "./lisbon-fonte.mjs";

const { hypot, max, min, round, cos, PI } = Math, read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8")), file = "../../../places/pt/lisbon/scene.json";
const { ground, fine } = read("./lisbon-fonte-ground.json"), scene = read(file), { center } = read("../../../places/pt/lisbon/place.json"), { across, half, steps, low } = scene.hills, N = 16, cell = (2 * half) / (across - 1);
// The heights are for this grid. On another one they would land in the wrong spots.
if (across !== 362 || half !== 5775) throw new Error("Lisbon's ground has another grid now, so lisbon-fonte-ground.json must be made again.");
/** How much higher the map stands than the sea around here, in meters. The survey's heights go up by as much, so the two meet. */
const HIGHER = 9;
/** Up to so many meters from the fountain the ground is the survey's. It fades into the map's over the next ones. */
const REACH = 115, BLEND = 120;
const AT = [38.7372982, -9.1303159], east = (AT[1] - center[1]) * 111320 * cos((center[0] * PI) / 180), north = (AT[0] - center[0]) * 111320;

const sums = (list) => { let n = 0; return list.map((v) => (n += v)); }, changes = (list) => list.map((v, i) => v - (i ? list[i - 1] : 0));
const up = sums(steps).map((v) => v / 10), other = scene.hills.fine ?? { across: N, squares: [], steps: [] }, before = groundFrom(scene.hills);
if (other.across !== N) throw new Error("Lisbon's finer ground is cut another way now, so lisbon-fonte-ground.json must be made again.");
const heights = sums(other.steps), finer = new Map(sums(other.squares).map((square, i) => [square, heights.slice(i * N * N, (i + 1) * N * N)])), on = (z) => round((z + HIGHER - low) * 10), done = fine.every(([square]) => finer.has(square));
if (!done) for (const [row, first, ...list] of ground) list.forEach((z, i) => {
  const k = row * across + first + i, far = hypot((first + i) * cell - half - east, half - row * cell - north), t = max(0, min(1, 1 - (far - REACH) / BLEND)), w = t * t * (3 - 2 * t);
  up[k] += (on(z) / 10 - up[k]) * w;
});
for (const [square, ...own] of fine) { finer.set(square, own.map(on)); up[square] = on(own[0]) / 10; }
const squares = [...finer.keys()].sort((a, b) => a - b);
Object.assign(scene.hills, { steps: stepsOf(up, 0), fine: { across: N, squares: changes(squares), steps: changes(squares.flatMap((square) => finer.get(square))) } });

// Raised roads and their posts keep their height above the ground.
const after = groundFrom(scene.hills);
let moved = 0;
const lift = (list, k) => { const d = round((after([list[k], list[k + 1]]) - before([list[k], list[k + 1]])) * 20) / 10; if (d) { list[k + 2] = round((list[k + 2] + d) * 10) / 10; moved++; } };
if (!done) { for (const deck of scene.decks) for (let k = 1; k < deck.length; k += 3) lift(deck, k); for (const post of scene.posts) lift(post, 0); }

// People walk on the model's stairs, terrace and lookout. Each floor is a width in meters, and then spots on the monument's plan with their height above the sea.
const MID = 21.7, floors = [[17, [8.5, -30.2, 83.75], [8.5, 30.2, 83.75]], [3.9, [26.5, -18.2, 83.75], [26.5, 18.2, 83.75]], [2, [17.3, -18.2, 83.75], [17.3, 18.2, 83.75]], [3.8, [28.4, 0, 83.85], [35.4, 0, 83.85]], [4.6, [35.4, 0, 86.3], [40, 0, 86.3]],
  ...[1, -1].flatMap((g) => [[11.4, [22.8, 10.7 * g, 83.75], [22.8, 18.3 * g, 83.75]], [9.4, [MID, 18.3 * g, 83.75], [MID, 30.6 * g, 78.9]], [9.4, [MID, 30.4 * g, 78.9], [MID, 35.4 * g, 78.9]], [4.7, ...STAIRS.map(([u, z]) => [u, 33 * g, z])]])];
const lon = 111320 * cos((center[0] * PI) / 180), place = ([u, v]) => { const [a, b] = spot([u, v]); return [(b - center[1]) * lon * 2, (a - center[0]) * 111320 * 2]; }, level = HIGHER - low;
const near = (f) => hypot(f[1] / 2 - east, f[2] / 2 - north) < 45;
scene.floors = [...(scene.floors ?? []).filter((f) => !near(f)), ...floors.map(([wide, ...line]) => [wide, ...line.flatMap(([u, v, z]) => [...place([u, v]).map((n) => round(n * 10) / 10), round((z + level) * 200) / 100])])];

// The ponds: the one in front of the wall and the one on its terrace.
const ponds = scene.water.length;
scene.water = scene.water.filter((ring) => hypot(ring[0] / 2 - east, ring[1] / 2 - north) > 34 || ring.length > 200);
writeFileSync(new URL(file, import.meta.url), JSON.stringify(scene));
console.log(done ? "The ground is already the survey's." : `The ground is the survey's now. ${moved} spots of raised roads and posts moved with it, and ${ponds - scene.water.length} flat ponds are gone.`);
