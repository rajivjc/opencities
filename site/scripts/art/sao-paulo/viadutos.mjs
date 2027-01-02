// Run after grading Linha 9. Both crossings use existing street geometry.
// The full iron bridge dates from 1913. Giulio Micheli died in 1919.
// https://arquitalianasaopaulo.iau.usp.br/profissionais/giulio-micheli/
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { addLandmark } from "../../../../packages/opencities/src/builder/landmark.mjs";
import { studio } from "./architecture.mjs";
import { santa } from "./santa-ifigenia.mjs";
import { solidBars } from "./solid-bars.mjs";

const folder = "places/br/sao-paulo", path = join(folder, "scene.json");
const scene = JSON.parse(readFileSync(path));
const { draw, at, angle, width, profile, level, ...credit } = santa;
const a = angle * Math.PI / 180;
const height = level - scene.hills.low;
const along = profile.map(([x, n, y]) => [
  at[0] + (x * Math.sin(a) + n * Math.cos(a)) / 111320,
  at[1] + (x * Math.cos(a) - n * Math.sin(a)) / (111320 * Math.cos(at[0] * Math.PI / 180)),
  height + y,
].map((v) => Math.round(v * 1e7) / 1e7));
const ends = [along[0], along.at(-1)].map((p) => p.slice(0, 2));

function span(x, y) {
  const deck = scene.decks.find((r) => r[1] === x && r[2] === y);
  if (!deck) throw new Error("Check the viaduct endpoints against the new extract.");
  return deck;
}

// Each road height is in half meters from the scene's zero. Use the
// mapped vertices to keep every joining road in its original position.
const walk = span(4865, 4325);
walk[0] = width;
if (walk.at(-3) !== 5188 || walk.at(-2) !== 3980) throw new Error("Start with the original São Bento approach.");
for (let i = 3; i < walk.length; i += 3) {
  const x = (walk[i - 2] - 5026.26) / 2, y = (walk[i - 1] - 4152.68) / 2;
  const t = x * Math.cos(a) + y * Math.sin(a);
  walk[i] = Math.round(20 * (height - Math.max(0, (t - 73) / 45))) / 10;
}
// Extend the walk to where the ground rises into Largo São Bento.
// The last ground path alone leaves a drop of almost four meters.
walk.push(5211, 3966, 68.4, 5229, 3956, 68.8);
scene.roads = scene.roads.filter(([w, x, y, u, v]) => !(w === 5 && x === 5188 && y === 3980 && u === 5211 && v === 3966));
const west = span(4818, 4373);
west[0] = width;
west[6] = 67;
west[9] = walk[3];

// Viaduto do Chá uses only standard deck and support shapes. The mapped
// pier centers are about 69.7 m apart. The deck is 25 m wide.
// https://sites.usp.br/patrimoniohistorico/viaduto-do-cha/
// https://teses.usp.br/teses/disponiveis/16/16136/tde-17052010-145047/publico/03_capitulo3.pdf#page=73
// https://www.openstreetmap.org/way/48651855
// https://www.openstreetmap.org/way/512190562
// https://www.openstreetmap.org/way/512190563
const cha = span(4429, 3387);
cha[0] = 25;
for (let i = 6; i < cha.length - 3; i += 3) {
  const east = cha[i - 2];
  cha[i] = east > 4587 ? Math.round(10 * (81 - 4.4 * (east - 4587) / 82)) / 10 : 81;
}
const supports = new Set(["4897,4290", "4946,4236", "4992,4187", "5043,4133", "5111,4061",
  "4464,3359", "4517,3316", "4571,3272"]);
scene.posts = scene.posts.filter(([x, y]) => !supports.has([x, y].join()));
scene.posts.push([4503, 3326, 81, -0.684, 25], [4611, 3238, 79.7, -0.684, 25]);
// The Chá is a recent design under the project's Brazil rule. Use
// simple beams to suggest the two piers and the arch under the deck.
const beams = scene.beams ??= [];
const point = (x, side, y) => [Math.round(4557 + 1.55 * x + 1.26 * side),
  Math.round(3282 - 1.26 * x + 1.55 * side), 2 * y];
for (const side of [-11, 11]) {
  for (const x of [-35, 35]) beams.push(["#bfafa0", 1.45, ...point(x, side, 31), ...point(x, side, 40)]);
  const arch = [[-35, 35.5], [-24, 37.5], [-12, 38.5], [12, 38.5], [24, 37.5], [35, 35.5]];
  for (let i = 1; i < arch.length; i++) {
    const [x, y] = arch[i - 1], [u, v] = arch[i];
    beams.push(["#c3b6a9", 0.65, ...point(x, side, y), ...point(u, side, v)]);
  }
}
writeFileSync(path, JSON.stringify(scene));

const k = studio();
solidBars(k.s);
draw(k);
k.move(0, 0.2, 0);
k.turn(angle);
const temp = mkdtempSync(join(tmpdir(), "santa-ifigenia-"));
try {
  const file = join(temp, "bridge.glb");
  writeFileSync(file, k.save());
  await addLandmark(folder, file, {
    id: "viaduto-santa-ifigenia", ...credit, at, by: "Iucarassi",
    road: { height, width, ends, along },
    source: "https://github.com/william-wei-zhu/opencities/blob/main/site/scripts/art/sao-paulo.mjs",
    license: "MIT",
  }, console.log);
} finally {
  rmSync(temp, { recursive: true, force: true });
}
