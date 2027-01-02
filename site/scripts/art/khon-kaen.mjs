// Three modern landmarks of Khon Kaen as simple shapes: the nine-story stupa of Wat Nong Waeng, the City Gate and the City Pillar Shrine.
// Their designs may still be protected, so these are only the main parts as plain forms in plain colors. Leave out the carvings, figures and patterns. See LESSONS.md in the place's folder.
// The stupa's height is published (see `notes`), and where they stand comes from OpenStreetMap. The other sizes are estimated from openly licensed photos on Wikimedia Commons.
// Run with: node site/scripts/art/khon-kaen.mjs places/th/khon-kaen GITHUB_USERNAME [stupa|gate|shrine]
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join as path } from "node:path";
import { addLandmark } from "../../../packages/opencities/src/builder/landmark.mjs";
import { glb, rect, round, shape } from "./tools.mjs";

const GOLD = "paint #cf9b32", WHITE = "paint #f1ede4", STONE = "stone #a39c92", DARK = "stone #3a3a3c", ROOF = "slate #8b8a88";
/** A block from corner to corner. */
const block = (g, m, x0, x1, y0, y1, z0, z1) => g.box(m, (x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, y0, y1);
/** Square rings from [height, half of the width] pairs. `long` stretches them from east to west. */
const tiers = (g, m, list, long = 1) => g.skin(m, list.map(([y, r]) => rect(0, 0, r * 2 * long, r * 2, y)), { base: true });
/** Round rings from [height, radius] pairs. */
const cone = (g, m, list) => g.skin(m, list.map(([y, r]) => round(r, y, 16)), { base: true });

/** Nine plain floors, each smaller than the one below, under a plain spire. */
function drawStupa() {
  const g = shape(), FLOOR = 2.2;
  tiers(g, WHITE, [[-1.5, 25], [FLOOR, 25]]);
  // The main stairs face west, and the front is drawn toward the south.
  for (let i = 0; i < 6; i++) block(g, STONE, -11, 11, -1.5, FLOOR - (i * FLOOR) / 6, 25, 25 + 0.8 * (i + 1));
  // [half of the wall, half of the roof, top of the roof]
  let low = FLOOR;
  for (const [wall, roof, top] of [[22.3, 24.6, 7.5], [17.7, 19.3, 13.4], [14.4, 16, 18.2], [11.6, 13, 22.5], [8.8, 10, 26.9], [7.1, 8.2, 31], [5.4, 6.4, 35.4], [4, 4.9, 39.4]]) {
    tiers(g, WHITE, [[low, wall], [top - 1.5, wall]]);
    tiers(g, GOLD, [[top - 1.5, roof], [top, roof]]);
    low = top;
  }
  tiers(g, GOLD, [[39.4, 3.9], [47.5, 3.2], [62, 1.2]]);
  cone(g, GOLD, [[62, 1.1], [80, 0.01]]);
  return g;
}

/** Two leaning legs, a beam and a pointed roof. The gate spans the road from north to south, and its front is drawn toward the south here. */
function drawGate() {
  const g = shape(), D = 0.72;
  const ring = (x0, x1, z, y) => [[x0, y, z], [x1, y, z], [x1, y, -z], [x0, y, -z]];
  for (const s of [-1, 1]) {
    const leg = (m, list) => g.skin(m, list.map(([y, inner, outer]) => (s > 0 ? ring(inner, outer, outer * D, y) : ring(-outer, -inner, outer * D, y))), { base: true });
    leg(DARK, [[-1.5, 10.4, 13.9], [6.7, 8.55, 11.1]]);
    leg(GOLD, [[6.7, 8.55, 11.1], [8.6, 8, 10]]);
  }
  g.skin(GOLD, [[8.6, 10], [11.6, 11.5]].map(([y, r]) => ring(-r, r, r * D, y)), { base: true });
  tiers(g, GOLD, [[11.6, 5], [15, 4.2]], 1 / D);
  tiers(g, GOLD, [[15, 4.6], [20, 1]], 1 / D);
  cone(g, GOLD, [[20, 1], [27, 0.01]]);
  return g;
}

/** A white cross under four plain gabled roofs, with a plain spire in the middle. */
function drawShrine() {
  const g = shape(), EAVE = 8, TOP = 13.2;
  tiers(g, STONE, [[-1.5, 12], [0.35, 12]]);
  block(g, DARK, -4.4, 4.4, 0.35, 1.3, -9.2, 9.2); block(g, DARK, -9.2, 9.2, 0.35, 1.3, -4.4, 4.4);
  block(g, WHITE, -4.6, 4.6, 1.3, EAVE + 0.8, -4.6, 4.6);
  for (let k = 0; k < 4; k++) {
    const s = shape(), a = [-4.1, EAVE, 8], b = [4.1, EAVE, 8], t = [0, TOP, 8], back = ([x, y]) => [x, y, 0];
    block(s, WHITE, -3.4, 3.4, 1.3, EAVE, 0, 7.4);
    s.tri(WHITE, a, b, t); s.quad(ROOF, b, back(b), back(t), t); s.quad(ROOF, t, back(t), back(a), a); s.quad(WHITE, a, back(a), back(b), b);
    s.turn(k * 90);
    for (const [m, p] of s.sets) { if (!g.sets.has(m)) g.sets.set(m, []); const to = g.sets.get(m); for (const v of p) to.push(v); }
  }
  tiers(g, WHITE, [[9, 3], [12, 2.8], [16.4, 1.1]]);
  cone(g, WHITE, [[16.4, 1], [21, 0.01]]);
  return g;
}

const DRAWN = "A simple shape, drawn in code by site/scripts/art/khon-kaen.mjs, because the design is modern and may still be protected.", OSM = "https://www.openstreetmap.org/way/";
/** `facing` is the compass direction of the front, from the outline on the map. A model is solid unless a road runs through it, so the gate brings the street along, at the height of the ground. */
const ALL = {
  stupa: { draw: drawStupa, facing: 266, o: { id: "phra-mahathat-kaen-nakhon", name: "Phra Mahathat Kaen Nakhon", building: "w1559845274", at: [16.408094, 102.8343], source: `${OSM}1559845274`, notes: `${DRAWN} The height of 80 m is from https://snc.lib.su.ac.th/snclibblog/?p=64454, and the 50 m base matches the outline on the map. It was built in 1990 (https://www.watnongwaeng.com/index.php?post=12). The height of each floor and the spire are estimated from openly licensed photos on Wikimedia Commons. Only the main stairs are drawn.` } },
  gate: { draw: drawGate, facing: 278.4, o: { id: "khon-kaen-city-gate", name: "Khon Kaen City Gate", building: "w1365254582", at: [16.43186, 102.8252], road: { height: 16.27, width: 20, ends: [[16.43188, 102.825061], [16.43184, 102.825339]], along: [[16.43188, 102.825061, 15.8], [16.43186, 102.8252, 16.27], [16.43184, 102.825339, 16.34]] }, source: `${OSM}1365254582`, notes: `${DRAWN} No published height was found. The width of 23 m is the outline on the map, and the height of about 27 m is estimated from it and from openly licensed photos on Wikimedia Commons. No page dates today's gate, so it counts as modern.` } },
  shrine: { draw: drawShrine, facing: 184, o: { id: "khon-kaen-city-pillar-shrine", name: "Khon Kaen City Pillar Shrine", building: "w106646063", at: [16.431092, 102.828439], source: `${OSM}106646063`, notes: `${DRAWN} No published height was found. The height of about 21 m is estimated from openly licensed photos on Wikimedia Commons. It was built in 2007 (https://hellokhonkaen.com/discover/khon-kaen-city-pillar-shrine/).` } },
};

const [folder, by, only] = process.argv.slice(2);
if (!folder || !by) throw new Error("Give the place's folder and your GitHub username.");
const out = mkdtempSync(path(tmpdir(), "khon-kaen-"));
try {
  for (const [name, { draw, facing, o }] of Object.entries(ALL)) {
    if (only && only !== name) continue;
    const g = draw(), file = path(out, `${name}.glb`);
    writeFileSync(folder === "--test" ? path(by, `${name}.glb`) : file, glb(g));
    if (folder === "--test") { console.log(name, [...g.sets.values()].reduce((n, p) => n + p.length / 9, 0), "triangles"); continue; }
    // The front is drawn toward the south.
    await addLandmark(folder, file, { ...o, by, turn: facing - 180, credit: "OpenStreetMap contributors", license: "ODbL-1.0" }, console.log);
  }
} finally { rmSync(out, { recursive: true }); }
