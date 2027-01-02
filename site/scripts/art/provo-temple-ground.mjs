// Fills a pit under the Provo City Center Temple. The public laser scan is from 2013, when the block was dug out for the rooms and the garage under today's gardens, so the map's land fell 8 m around the temple.
// Inside the building site, the land becomes a smooth surface between the streets around it, which the digging never touched. It changes only `hills` in scene.json, and does nothing when the pit is already gone.
//   node site/scripts/art/provo-temple-ground.mjs   after `npm run new` and `npm run measure`. Then put the temple and its grounds on the map again, because they follow the land.
import { readFileSync, writeFileSync } from "node:fs";
import { inside } from "../../../packages/opencities/src/builder/geo.mjs";

const { PI, abs, cos, floor, max, round } = Math, folder = new URL("../../../places/us/provo/", import.meta.url), file = new URL("scene.json", folder), scene = JSON.parse(readFileSync(file, "utf8")), { center } = JSON.parse(readFileSync(new URL("place.json", folder), "utf8"));
const { half, across } = scene.hills, cell = (2 * half) / (across - 1), TEMPLE = [40.23266, -111.65931], EAST = (TEMPLE[1] - center[1]) * 111320 * cos((center[0] * PI) / 180), NORTH = (TEMPLE[0] - center[0]) * 111320;
/** The edge of the building site in the scan, in meters east and north of the temple. */
const SITE = [[-112, 45], [-75, 75], [-25, 88], [-12, 66], [47, 62], [47, -205], [-20, -205], [-42, -170], [-50, -60], [-112, -35]];

let sum = 0; const up = scene.hills.steps.map((s) => (sum += s)), old = [...up], dug = [];
for (let k = 0; k < up.length; k++) if (inside([(k % across) * cell - half - EAST, half - floor(k / across) * cell - NORTH], SITE)) dug.push(k);
// Each spot becomes the average of the four around it, over and over, until nothing moves.
for (let i = 0; i < 4000; i++) for (const k of dug) up[k] = (up[k - 1] + up[k + 1] + up[k - across] + up[k + across]) / 4;
const most = max(...dug.map((k) => abs(up[k] - old[k]))) / 10;
if (most < 0.3) console.log("The pit is already gone. Nothing changed.");
else { let before = 0; scene.hills.steps = up.map((v) => { const s = round(v) - before; before = round(v); return s; }); writeFileSync(file, JSON.stringify(scene)); console.log(`Raised ${dug.length} corners of the land, by up to ${most.toFixed(1)} m.`); }
