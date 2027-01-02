// Finds which main roads of a scene are one-way, for places built before the map kept that. Each road is found again on the map by where it lies,
// so nothing moves: a one-way road's line is only turned to run the way the traffic goes. `npm run roads` finds the same, but draws every road again.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { project } from "./geo.mjs";
import { finderOf, writeRoadFacts } from "./road-facts.mjs";
import { BUSY, flowOf } from "./roads.mjs";
import { drawnOf, readStreets, roadsIn } from "./streets.mjs";

/** The same line from its other end. `size` is how many numbers each point has. */
const turned = ([width, ...line], size) => [width, ...Array.from({ length: line.length / size }, (_, i) => line.slice(line.length - (i + 1) * size, line.length - i * size)).flat()];

/** A scene's roads with the one-way ones turned, the list of those, and how many main roads weren't found. One counts only if everything the map has along all of it goes the same way. */
export function oneWayIn(ways, scene, { center, known = [] }) {
  const p = project(center), streets = drawnOf(ways, known, p), flows = streets.map((w) => flowOf(w.tags)), find = finderOf(streets, p), oneWay = { roads: [], decks: [] };
  let main = 0, missing = 0, against = 0;
  const go = (lines, size, list) => lines.map((line, i) => {
    if (line[0] < BUSY) return line;
    const [flow, ...others] = find(size === 2 ? line.slice(1) : line.slice(1).filter((_, j) => j % size < 2)).map((n) => (n % 2 ? -flows[n >> 1] : flows[n >> 1]));
    main++;
    if (flow === undefined) missing++;
    if (!flow || others.some((f) => f !== flow)) return line;
    list.push(i);
    if (flow > 0) return line;
    against++;
    return turned(line, size);
  });
  return { roads: go(scene.roads, 2, oneWay.roads), decks: go(scene.decks ?? [], 3, oneWay.decks), oneWay, main, missing, against };
}

/** Adds the one-way roads to a place, and changes nothing else. `extract` is a downloaded map, which saves asking at all. */
export async function addOneWay(folder, say, { extract, read } = {}) {
  const [place, scene] = ["place.json", "scene.json"].map((f) => JSON.parse(readFileSync(join(folder, f), "utf8")));
  if (place.kind !== "city") throw new Error("Only a city's roads have a direction.");
  const { found, known } = await readStreets(folder, place, extract ? roadsIn(extract) : read), { roads, decks, oneWay, main, missing, against } = oneWayIn(found, scene, { ...place, known });
  Object.assign(scene, { roads, ...(scene.decks && { decks }), oneWay });
  writeFileSync(join(folder, "scene.json"), JSON.stringify(scene));
  say(`One-way roads of ${folder}: ${oneWay.roads.length + oneWay.decks.length} of ${main} pieces of main road, of which ${against} were turned around. ${missing} weren't found on the map and stay two-way.`);
  // What the map says about a street follows its line, so it has to be read again for a line that was turned.
  if (against && existsSync(join(folder, "road-facts.json"))) writeRoadFacts(folder, place, scene, { ways: found, known }, say);
}
