// Gives the houses around the Alameda Dom Afonso Henriques in Lisbon the roofs that the national laser scan measured, where lisbon-roofs.mjs has none.
//   node site/scripts/art/lisbon-alameda-roofs.mjs
// Run it after lisbon-roofs.mjs and lisbon-alameda.mjs, on a map whose houses don't have these roofs yet: after `npm run new` or `npm run houses`. It changes only buildings in scene.json, and leaves a roof alone that is already drawn.
// Where the shapes and colors come from is in places/pt/lisbon/SOURCES.md.
import { readFileSync, writeFileSync } from "node:fs";

const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8")), file = "../../../places/pt/lisbon/scene.json";
const { colors, roofs } = read("./lisbon-alameda-roofs.json"), scene = read(file);

/** Above the numbers that the map gives to buildings with sections, as `withoutWindows` in builder/windowless.mjs does it. */
const OWN = 100_000;
/** The middle of an outline, in meters. */
const middle = (ring) => [0, 1].map((k) => ring.filter((_, i) => i % 2 === k).reduce((a, b) => a + b, 0) / ring.length);
const gone = [...(scene.gone ?? [])], old = new Set(gone), buildings = [], parts = [];
const draw = (b, ring, number, look, wall) => {
  const [x, y] = middle(ring), roof = roofs.find(([id, east, north]) => id === b && Math.hypot(east - x, north - y) < 0.5);
  if (roof) for (const [top, kind, rise, turn, color, ...corners] of roof[3]) parts.push([top, 0, kind, rise, turn, look, wall, colors[color], number, b, ...corners]);
  return Boolean(roof);
};
let at = -1, filled = 0, drawn = 0;
// A few houses are one plain section on the map already. They keep their number, their windows and the color of their walls.
const count = new Map();
for (const p of scene.parts) count.set(p[9], (count.get(p[9]) ?? 0) + 1);
for (const p of scene.parts) if (p[9] && count.get(p[9]) === 1 && draw(p[9], p.slice(10), p[8], p[5], p[6])) drawn++; else parts.push(p);
scene.buildings.forEach((b, i) => {
  do at++; while (old.has(at));
  if (!draw(b[0], b.slice(2), OWN + at, 0, "")) return void buildings.push(b);
  // Its number stays taken, so no other building changes its look.
  gone.push(at); drawn++;
  if (i < scene.filled) filled++;
});
if (scene.filled !== undefined) scene.filled -= filled;
if (drawn) writeFileSync(new URL(file, import.meta.url), JSON.stringify({ ...scene, buildings, parts, gone: gone.sort((a, b) => a - b) }));
console.log(`${drawn} houses around the Alameda have their measured roof.`);
