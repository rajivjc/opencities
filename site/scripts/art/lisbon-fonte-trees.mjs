// The trees of Alameda Dom Afonso Henriques in Lisbon and of the hill behind its fountain, each where it really stands.
//   node site/scripts/art/lisbon-fonte-trees.mjs
// Run it again after `npm run new`, `npm run houses` or lisbon-trees.mjs, which has the trees of the quarter to the south. It changes only trees.bin and the numbers of trees in place.json, and a second run changes nothing.
// Where the trees come from, and what is estimated, is in places/pt/lisbon/SOURCES.md.
import { readFileSync, writeFileSync } from "node:fs";
import { inside, project } from "../../../packages/opencities/src/builder/geo.mjs";
import { shapeOf } from "../../../packages/opencities/src/builder/plants.mjs";
import { withShape } from "../../../packages/opencities/src/engine/tree-shapes.mjs";

const at = (path) => new URL(path, import.meta.url), read = (path) => JSON.parse(readFileSync(at(path), "utf8")), folder = "../../../places/pt/lisbon/";
const { area, species, listed, seen } = read("./lisbon-fonte-trees.json"), text = readFileSync(at(`${folder}place.json`), "utf8"), place = JSON.parse(text), { to } = project(place.center);
const ringOf = (list) => list.map(([lat, lon]) => to({ lat, lon })), ours = ringOf(area), theirs = ringOf(read("./lisbon-trees.json").area);
/** Whether a spot, in half meters, belongs to lisbon-trees.mjs: inside its area, or at most 12 m from its edge. */
const near = (q) => inside(q, theirs) || theirs.some(([ax, ay], i) => { const [bx, by] = theirs[(i + 1) % theirs.length], u = bx - ax, v = by - ay, t = Math.max(0, Math.min(1, ((q[0] - ax) * u + (q[1] - ay) * v) / (u * u + v * v || 1))); return Math.hypot(q[0] - ax - t * u, q[1] - ay - t * v) < 24; });
const mine = (q) => inside(q, ours) && !near(q), shapes = species.map((name) => (name ? shapeOf(name) : 0)), fresh = new Map();
for (const [lat, lon, tall, kind] of [...listed, ...seen]) { const q = to({ lat, lon }); if (mine(q)) fresh.set(q.join(), [...q, withShape(Math.round(tall * 10), shapes[kind])]); }

// Trees that the map knows come first in the file, and `mappedTrees` says how many they are.
const file = readFileSync(at(`${folder}trees.bin`)), old = Array.from({ length: file.length / 6 }, (_, i) => [0, 2, 4].map((k) => file.readInt16LE(i * 6 + k))), { mappedTrees } = place.counts;
const stay = (list) => list.filter((t) => !mine(t)), known = [...stay(old.slice(0, mappedTrees)), ...fresh.values()], all = [...known, ...stay(old.slice(mappedTrees))], out = Buffer.alloc(all.length * 6);
all.forEach((t, i) => t.forEach((v, k) => out.writeInt16LE(v, i * 6 + k * 2)));
writeFileSync(at(`${folder}trees.bin`), out);
writeFileSync(at(`${folder}place.json`), text.replace(/"trees": \d+/, `"trees": ${all.length}`).replace(/"mappedTrees": \d+/, `"mappedTrees": ${known.length}`));
console.log(`${old.length} trees became ${all.length}. ${fresh.size} stand on the Alameda and its hill now.`);
