// Edinburgh's Castle Rock, with the ramparts and batteries around the castle. The buildings on it are the map's own.
// The rock, the courts and the line and height of every wall come from Scotland's laser scan of 2020 and 2021. The colors, the battlements and the cannons are estimated.
// The map's own ground under the rock is lowered just enough to stay hidden, so run this after npm run new.
// Run with: node site/scripts/art/edinburgh-castle.mjs places/gb/edinburgh
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { inside, METERS } from "../../../packages/opencities/src/builder/geo.mjs";
import { addLandmark } from "../../../packages/opencities/src/builder/landmark.mjs";
import { SRSP } from "../../../packages/opencities/src/builder/scotland.mjs";
import { drawRock, landOf, scanAround, sink } from "./crags.mjs";
import { glb, mix } from "./tools.mjs";

const { hypot, max, min, round, ceil, floor, PI, cos, sin } = Math;
const [folder] = process.argv.slice(2), read = (f) => JSON.parse(readFileSync(join(folder, f), "utf8")), { center } = read("place.json");
const HOME = [55.9486, -3.2], scan = await scanAround(HOME, 300), { ground, top } = scan;

const EDGE = [[203, 0], [205, 22], [204, 43], [180, 42.5], [160, 41], [140, 40], [122, 38], [108, 33], [88, 28], [72, 31], [60, 38], [45, 47], [36, 57], [28, 68], [10, 80], [-5, 90], [-20, 95], [-40, 97], [-58, 110], [-72, 119], [-88, 121], [-104, 118], [-122, 117], [-141, 111], [-165, 97], [-177, 76], [-181, 56], [-178, 42], [-178, 20], [-186, 5], [-190, -10], [-185, -28], [-170, -40], [-150, -52], [-130, -68], [-118, -82], [-100, -91], [-80, -100], [-55, -105], [-20, -106], [10, -105], [30, -100.5], [50, -96], [64, -96], [76, -88], [82, -73], [92, -63], [104, -55], [130, -45], [160, -36.5], [186, -27], [198, -17], [203.5, -9]];
/** Where people walk: the courts and the road that winds up through the gates. */
const COURTS = [[-127, 3], [-127, 38], [-133, 40], [-133, 54], [-126, 63.6], [-81, 69], [-77, 75.6], [-67, 75], [-61, 69], [-55, 69], [-45, 60.5], [-37, 52.4], [-3, 53.6], [2, 52], [20, 41], [38, 26], [66, 19], [88, 22], [109, 19], [102, 10], [103, -13], [116, -27], [89, -38], [64, -41], [54, -44], [54, -70], [-11, -75], [-28, -62], [-37, -65], [-49, -71.2], [-63, -74.6], [-75, -69.4], [-91, -58], [-118, -24], [-124, -23], [-136, -9], [-139, -3]];
/** The Esplanade, where the Tattoo is held. */
const ESPLANADE = [[113, 30], [122, 34], [160, 37], [202, 41], [203, -7.5], [190, -9], [160, -16], [117, -26.5], [103, -13], [102, 10], [109, 19]];
/** The lawn on the slope toward St Margaret's Chapel. */
const LAWN = [[-60, 24], [-44, 30], [-26, 38], [-2, 38], [-6, 24], [-24, 24], [-37, 10], [-42, -4], [-52, 4]];

// Each wall as it runs in the scan. `teeth` gives it battlements, and `guns` a cannon at every so many meters.
const WALLS = [
  { line: [[-119, 92.4], [-135, 79], [-139.6, 78], [-139.6, 73], [-158, 34], [-139, 2.5]] },
  { line: [[-142.6, -3.6], [-136, -9], [-124, -23], [-118, -24]], teeth: true },
  { line: [[-91, -58], [-85, -62], [-75, -69.4], [-63, -74.6], [-49, -71.2], [-37, -65], [-28, -62], [-11, -75]], teeth: true, guns: 9 },
  { line: [[-119, 92.4], [-95.4, 83.6], [-92.6, 86.4], [-77, 78]] },
  { line: [[-77, 75.6], [-67, 75], [-61, 69], [-55, 69], [-45, 60.5], [-37, 52.4], [-3, 53.6], [2, 52], [20, 41]], teeth: true, guns: 7 },
  { line: [[-41, 62], [-27, 71], [-18, 63], [-5, 69], [-3, 56]] },
  { line: [[-139, -3], [-127, 3], [-127, 38], [-133, 40], [-133, 54], [-126, 63.6], [-81, 69], [-77, 75.6]], teeth: true },
  { line: [[1, 36], [20, 18], [44, -3], [56, -10], [60.5, -14], [64, -19], [66.8, -24], [68, -28], [68, -32], [67, -36], [64, -41], [54, -44]], teeth: true, guns: 6 },
  { line: [[109, 19], [96, 19], [87, 5]] },
  { line: [[113, 30], [109, 19], [102, 10], [103, -13], [117, -26.5]] },
  { line: [[89, -38], [108, -34], [117, -26.5]], teeth: true },
  { line: [[117, -26.5], [160, -16], [190, -9], [203, -6.5]] },
  { line: [[113, 30], [122, 34], [160, 37], [203, 41]] },
];
/** The round lookout boxes on the corners of the western walls. */
const BOXES = [[-119, 92.4], [-158, 34], [-136, -8]];
const STONE = "#887e6a", DARK = "#776e5d", PAVING = "concrete #77726a", TARMAC = "concrete #6a6866", BLACK = "metal #2b2c2d";

/** Says whether the first corner of an outline from the map, in half meters from its center, lies on the rock. */
const drawnIn = (home, middle, edge) => { const kx = METERS * cos((middle[0] * PI) / 180), [ox, oy] = [(home[1] - middle[1]) * kx, (home[0] - middle[0]) * METERS]; return ([x, y]) => inside([x / 2 - ox, y / 2 - oy], edge); };

const scene = sink(read("scene.json"), center, scan, [{ edge: EDGE, under: (q) => (inside(q, COURTS) || inside(q, ESPLANADE) ? 0.1 : 0.5) }]), land = landOf(scene, center, scan), low = scene.hills.low ?? 0;
// The map gives some of the castle's buildings no color, and the site then draws a modern front. All of them are stone, under slate or lead.
{
  const rock = drawnIn(HOME, center, EDGE);
  for (const p of scene.parts) if (rock(p.slice(10))) { p[5] ||= 4; p[6] ||= "#9c8d71"; if (["#8c8f92", "#9aa3aa", ""].includes(p[7])) p[7] = "#6b6d6b"; }
}
// The map's ground lies up to 4 m under the Esplanade, because its spots are 13 m apart and the next ones are down the slope. So people stand on strips of road just under the paving, which follow its slope from the gate to the street.
{
  const kx = METERS * cos((center[0] * PI) / 180), [ox, oy] = [(HOME[1] - center[1]) * kx, (HOME[0] - center[0]) * METERS], lines = [];
  for (let y = -22.5; y < 38; y += 4) {
    // The stretch of this line that lies on the Esplanade, a little inside its walls.
    const on = Array.from({ length: 101 }, (_, i) => 102 + i).filter((x) => [-2.6, 2.6].every((d) => inside([x, y + d], ESPLANADE)));
    if (on.length < 9) continue;
    const n = ceil((on.at(-1) - on[0]) / 4), line = [];
    for (let i = 0; i <= n; i++) { const x = mix(on[0], on.at(-1), i / n), up = min(...[-2, 0, 2].map((d) => ground(x, y + d))) - low + 0.06; line.push(round(2 * (x + ox)), round(2 * (y + oy)), +(2 * up).toFixed(1)); }
    lines.push(line);
  }
  // Each strip is there twice, because a raised road gets a low wall wherever no other road joins it, and those walls stuck out of the paving.
  scene.decks.push(...[...lines, ...lines].map((line) => [3.4, ...line]));
  scene.deckColors.push(...[...lines, ...lines].map(() => STONE));
}
writeFileSync(join(folder, "scene.json"), JSON.stringify(scene));

/** The drawbridge over the dry ditch, in meters above the sea. The rock's own zero is here too. */
const BRIDGE = { from: [103, -2], to: [86, -1.5], up: 108.9 }, AT = BRIDGE.from, base = BRIDGE.up - 0.2;
const { g, normals, at3 } = drawRock(scan, land, {
  edge: EDGE, at: AT, base, built: WALLS.map((w) => w.line), masonry: DARK, rough: 2,
  rock: ["#4f4c47", "#5d5952", "#6b665d", "#7a7468", "#87806f"], grass: ["#5c7a42", "#687f48", "#54713d"], scrub: ["#46603a", "#526b40"],
  paved: (q) => (inside(q, ESPLANADE) ? TARMAC : inside(q, COURTS) && !inside(q, LAWN) ? PAVING : null),
});

const middle = (list) => [...list].sort((a, b) => a - b)[list.length >> 1];
const block = (mat, a, b, thick, h0, h1) => { const l = hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [((b[1] - a[1]) / l) * thick / 2, (-(b[0] - a[0]) / l) * thick / 2], ring = (h) => [[a, 1], [b, 1], [b, -1], [a, -1]].map(([q, s]) => at3([q[0] + n[0] * s, q[1] + n[1] * s, h])); g.skin(mat, [ring(h0), ring(h1)]); };
for (const { line, teeth, guns } of WALLS) for (let i = 0; i + 1 < line.length; i++) {
  const [a, b] = [line[i], line[i + 1]], long = hypot(b[0] - a[0], b[1] - a[1]), n = max(1, round(long / 2.4)), on = (t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)], out = [(b[1] - a[1]) / long, -(b[0] - a[0]) / long];
  // The top is the highest echo beside the line, evened out over its neighbors, so a tree over the wall doesn't make a tower of it.
  const tops = Array.from({ length: n }, (_, k) => { const [x, y] = on((k + 0.5) / n), near = [-1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2].map((d) => top(x + out[0] * d, y + out[1] * d) ?? 0); return max(...near); });
  const feet = Array.from({ length: n }, (_, k) => { const [x, y] = on((k + 0.5) / n); return min(...[-3, -2, -1, 0, 1, 2, 3].map((d) => ground(x + out[0] * d, y + out[1] * d))); });
  const calm = tops.map((_, k) => middle(tops.slice(max(0, k - 2), k + 3)));
  for (let k = 0; k < n; k++) {
    const [p, q] = [on(k / n), on((k + 1) / n)], h = calm[k] - (teeth ? 0.7 : 0);
    block(`ashlar ${STONE}`, p, q, 1.3, feet[k] - 1.5, h);
    if (teeth) block(`ashlar ${STONE}`, p, on((k + 0.62) / n), 0.7, h - 0.05, h + 0.7); else block(`stone ${DARK}`, p, q, 1.6, h - 0.02, h + 0.22);
  }
  if (guns) for (let s = guns / 2; s < long; s += guns) {
    // The cannon stands inside the wall, on whichever side the ground is higher.
    const [x, y] = on(s / long), side = ground(x + out[0] * 3, y + out[1] * 3) > ground(x - out[0] * 3, y - out[1] * 3) ? 1 : -1, stand = [x + out[0] * side * 2.6, y + out[1] * side * 2.6], h = ground(...stand) + 0.12, tip = [x + out[0] * side * 0.5, y + out[1] * side * 0.5];
    if ((top(...stand) ?? 0) > h + 2.5) continue;
    g.bar(BLACK, at3([...stand, h + 0.95]), at3([...tip, h + 1.15]), 0.34);
    g.bar(BLACK, at3([stand[0], stand[1], h + 0.3]), at3([mix(stand[0], tip[0], 0.5), mix(stand[1], tip[1], 0.5), h + 0.75]), 0.55);
  }
}
for (const [x, y] of BOXES) {
  const h = max(...[-1, 0, 1].flatMap((i) => [-1, 0, 1].map((j) => top(x + i, y + j) ?? 0))), foot = min(...[-2, 0, 2].flatMap((i) => [-2, 0, 2].map((j) => ground(x + i, y + j)))), ring = (r, up) => Array.from({ length: 12 }, (_, k) => at3([x + r * cos((k / 12) * 2 * PI), y + r * sin((k / 12) * 2 * PI), up]));
  g.skin(`ashlar ${STONE}`, [ring(1, h - 4.4), ring(1.45, h - 3.4), ring(1.45, h - 1.1)]);
  g.skin(`stone ${DARK}`, [ring(1.6, h - 1.1), ring(1.1, h - 0.4), ring(0.15, h + 0.2)]);
  if (foot > h) throw new Error("A lookout box stands under the ground.");
}
// The bridge over the ditch, with a low wall on each side.
block("stone #7b7468", BRIDGE.from, BRIDGE.to, 5.4, BRIDGE.up - 1.4, BRIDGE.up);
for (const s of [-1, 1]) block(`ashlar ${STONE}`, [BRIDGE.from[0], BRIDGE.from[1] + s * 2.9], [BRIDGE.to[0], BRIDGE.to[1] + s * 2.9], 0.5, BRIDGE.up - 1.4, BRIDGE.up + 1.1);

const dir = mkdtempSync(join(tmpdir(), "castle-")), file = join(dir, "castle.glb");
try {
  writeFileSync(file, glb({ sets: g.sets, normals }));
  await addLandmark(folder, file, {
    id: "castle-rock", name: "Edinburgh Castle", building: "w4301292", at: scan.from(AT), by: "jasoncartwright", source: SRSP.url, license: "ODbL-1.0", credit: SRSP.name, partly: true,
    road: { height: +(BRIDGE.up - low).toFixed(1), width: 5, ends: [BRIDGE.from, BRIDGE.to].map((q) => scan.from(q).map((v) => +v.toFixed(6))) },
    notes: "Drawn in code by site/scripts/art/edinburgh-castle.mjs. Every meter of Scotland's laser scan is a corner of the rock, and every wall has the line and height that the scan shows. The colors, battlements and cannons are estimated. The buildings on the rock are the map's own.",
  }, console.log);
} finally { rmSync(dir, { recursive: true }); }
