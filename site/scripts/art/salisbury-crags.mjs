// Salisbury Crags, the line of cliffs that Edinburgh sees below Arthur's Seat, with the Radical Road along their foot.
// Every meter of Scotland's laser scan of 2020 and 2021 becomes a corner. The colors and the upright joints in the rock are estimated.
// The map's own ground under the cliffs is lowered just enough to stay hidden, so run this after npm run new.
// Run with: node site/scripts/art/salisbury-crags.mjs places/gb/edinburgh
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { addLandmark } from "../../../packages/opencities/src/builder/landmark.mjs";
import { SRSP } from "../../../packages/opencities/src/builder/scotland.mjs";
import { drawRock, landOf, scanAround, sink } from "./crags.mjs";
import { glb } from "./tools.mjs";

const [folder] = process.argv.slice(2), read = (f) => JSON.parse(readFileSync(join(folder, f), "utf8")), { center } = read("place.json");
const scan = await scanAround([55.947, -3.1715], 640);
// The two halves meet where the cliff turns. They overlap by a few meters, so no gap shows.
const HALVES = [
  {
    id: "salisbury-crags", building: "w26563941", at: [-62, 180], road: [[-104, 138], [-99, 145]],
    top: [[-214, -88], [-164, -88], [-166, -70], [-158, -35], [-140, 5], [-115, 45], [-85, 90], [-55, 130], [-25, 165], [0, 205], [20, 232], [45, 243], [75, 262], [100, 310], [110, 350], [125, 405]],
    foot: [[70, 402], [55, 340], [40, 308], [20, 288], [-12, 268], [-45, 238], [-85, 190], [-120, 145], [-150, 98], [-180, 44], [-204, -10], [-218, -60], [-214, -84]],
  },
  {
    id: "salisbury-crags-south", building: "w106629722", at: [40, -300], road: [[24, -308], [31, -311]],
    top: [[-164, -84], [-162, -102], [-152, -122], [-138, -128], [-103, -139], [-73, -171], [-33, -196], [-5, -226], [7, -249], [37, -269], [77, -279], [112, -275], [132, -274], [157, -301], [179, -341], [207, -351], [247, -383], [292, -391], [309, -426], [342, -453]],
    foot: [[317, -493], [275, -492], [230, -455], [190, -430], [150, -408], [122, -371], [92, -345], [52, -335], [12, -317], [-28, -297], [-53, -269], [-73, -247], [-108, -221], [-148, -186], [-178, -152], [-204, -112], [-214, -84]],
  },
].map((h) => ({ ...h, edge: [...h.top, ...h.foot] }));

const scene = sink(read("scene.json"), center, scan, HALVES), land = landOf(scene, center, scan), low = scene.hills.low ?? 0;
writeFileSync(join(folder, "scene.json"), JSON.stringify(scene));
const dir = mkdtempSync(join(tmpdir(), "crags-"));
try {
  for (const { id, building, at, edge, top, foot, road } of HALVES) {
    const up = scan.ground(...road[0]) + 0.1, { g, normals } = drawRock(scan, land, {
      edge, at, base: up - 0.2, columns: 0.75, rough: 1.7, rim: id.endsWith("south") ? [...top, ...foot] : [...top.slice(1), ...foot],
      rock: ["#5e4e45", "#6f5c50", "#7e6a5b", "#8c7867", "#9a8876"], grass: ["#4f6c35", "#58733c", "#647a45"], scrub: ["#465f30", "#5c6b35"],
    }), file = join(dir, `${id}.glb`);
    writeFileSync(file, glb({ sets: g.sets, normals }));
    await addLandmark(folder, file, {
      id, name: "Salisbury Crags", building, at: scan.from(at), by: "jasoncartwright", source: SRSP.url, license: "ODbL-1.0", credit: SRSP.name,
      // People can walk here, on the path at the foot of the cliffs.
      road: { height: +(up - low).toFixed(1), width: 2, ends: road.map((q) => scan.from(q).map((v) => +v.toFixed(6))) },
      notes: "Drawn in code by site/scripts/art/salisbury-crags.mjs. Every meter of Scotland's laser scan is a corner, so the ledges and gullies are where they really are. The colors and the upright joints in the rock are estimated.",
    }, console.log);
  }
} finally { rmSync(dir, { recursive: true }); }
