// Landmarks of Hat Yai, drawn in code as simple shapes: the steel chedi on Kho Hong hill, the Central Mosque of Songkhla with its four minarets, and the plain bases of the standing Buddha and of Guan Yin.
// All of them are modern, so only their main parts are drawn, in plain colors, and the statues are left out. See https://github.com/william-wei-zhu/opencities/pull/104#issuecomment-8106976998.
// The height of the chedi is published (see `notes`). Where everything stands comes from OpenStreetMap, and the rest is estimated from openly licensed photos on Wikimedia Commons.
// Run with: node site/scripts/art/hat-yai.mjs places/th/hat-yai GITHUB_USERNAME [NAME], where NAME is one from `ALL`, such as chedi.
// The mosque's minarets and the pavilions beside the Buddha are models of their own, so people can walk between them.
// To look at the shapes only: node site/scripts/art/hat-yai.mjs --test FOLDER
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join as path } from "node:path";
import { addLandmark } from "../../../packages/opencities/src/builder/landmark.mjs";
import { glb, rect, round, shape } from "./tools.mjs";

const { PI, cos, max, sin } = Math;

/** A block from corner to corner. */
const block = (g, m, x0, x1, y0, y1, z0, z1) => g.box(m, (x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, y0, y1);
/** Something turned on a wheel, from [height, radius] pairs. */
const lathe = (g, m, list, { n = 32, x = 0, z = 0 } = {}) => g.skin(m, list.map(([y, r]) => round(r, y, n, x, z)), { base: true });
/** Steps going down toward the south. */
const steps = (g, m, x0, x1, z, top, foot, n, run) => { for (let i = 0; i < n; i++) block(g, m, x0, x1, foot - 0.5, top - ((i + 1) * (top - foot)) / (n + 1), z + i * run, z + (i + 1) * run); };

/** The base of the Buddha: two square terraces, a plain pedestal and the wide steps in front, which face south here. */
function drawBuddhaBase() {
  const g = shape(), GRAY = "stone #77777a", TILE = "stone #a19c92";
  // The ground falls away behind, so the terraces reach deep.
  block(g, GRAY, -9.6, 9.6, -3, 2.6, -9.6, 9.6); block(g, GRAY, -7, 7, 2.6, 5, -7, 7); block(g, GRAY, -3.3, 3.3, 5, 7.8, -3.3, 3.3);
  block(g, TILE, -9.4, 9.4, 2.6, 2.63, -9.4, 9.4); block(g, TILE, -6.8, 6.8, 5, 5.03, -6.8, 6.8);
  steps(g, GRAY, -3.2, 3.2, 9.6, 2.6, 0, 13, 0.32);
  return g;
}

/** The chedi: a plain cone on a round hall, with a ball and a spire. */
function drawChedi() {
  const g = shape(), STEEL = "metal #b9bdc1", DARK = "metal #74797e", YELLOW = "paint #c0a02c", OCHRE = "stone #8f7a35", R = 10.4, FLOOR = 5.2, TOP = 32;
  lathe(g, OCHRE, [[-3, 11.3], [1.15, 11.3]], { n: 48 }); lathe(g, YELLOW, [[1.15, R], [4.3, R]], { n: 48 }); lathe(g, DARK, [[4.3, R + 0.6], [FLOOR, R + 0.6]], { n: 48 });
  lathe(g, STEEL, [[FLOOR, 7.3], [25.4, 0.62]], { n: 48 }); lathe(g, STEEL, [[25.3, 0.6], [25.9, 1.02], [26.4, 1.15], [26.9, 0.98], [27.2, 0.5]], { n: 24 });
  lathe(g, DARK, [[27.1, 0.5], [TOP, 0.02]], { n: 16 });
  return g;
}

/** The base of Guan Yin: a round terrace on the slope with a plain round plinth and a few steps in front, which face south here. */
function drawGuanyinBase() {
  const g = shape(), WHITE = "stone #ecebe6", PAVE = "stone #b4afa5";
  lathe(g, PAVE, [[-2.5, 13], [0.6, 13]], { n: 48 }); lathe(g, WHITE, [[0.6, 3.2], [1.9, 3.2]], { n: 32 }); steps(g, PAVE, -3, 3, 12.8, 0.6, -0.3, 4, 0.35);
  return g;
}

/** The mosque: a long white hall on a raised floor, with a taller front bay, two stepped blocks, a drum and a golden dome. Its front, with the wide steps, faces south here. The four minarets are models of their own. */
function drawMosque() {
  const g = shape(), WHITE = "paint #ebebe8", GOLD = "gold #c59a48", STEP = "stone #6f665f", FLOOR = "stone #a9a49a", B = 3.6, E = 16, HIGH = 17.6, W = 21, BACK = -45, FRONT = 31.5, NOSE = 37.4, NW = 9.6;
  block(g, FLOOR, -W - 2.4, W + 2.4, -2, B, BACK - 2.4, FRONT + 2); block(g, FLOOR, -NW - 1.5, NW + 1.5, -2, B, FRONT + 2, NOSE + 1.2);
  block(g, WHITE, -W, W, B, E, BACK, FRONT); block(g, WHITE, -NW, NW, B, HIGH, FRONT - 6, NOSE);
  block(g, WHITE, -9, 9, E, E + 2.4, -9, 9); block(g, WHITE, -7.5, 7.5, E + 2.4, E + 4.8, -7.5, 7.5); lathe(g, WHITE, [[E + 4.8, 6.3], [E + 7.7, 6.3]], { n: 48 });
  lathe(g, GOLD, Array.from({ length: 13 }, (_, i) => { const t = -0.22 + (i / 12) * (PI / 2 + 0.22); return [E + 9.2 + (t > 0 ? 6.9 : 6.6) * sin(t), 6.55 * cos(t) + 0.02]; }), { n: 48 });
  steps(g, STEP, -11, 11, NOSE + 1.2, B, 0, 14, 0.7);
  return g;
}

/** One of the mosque's four minarets: a plain shaft with eight sides, a wider top and a small dome. */
function drawMinaret() {
  const g = shape(), WHITE = "paint #ebebe8", GRAY = "stone #4b4e55", DOME = "gold #b48a4a", eight = (list, m = WHITE) => g.skin(m, list.map(([y, r]) => Array.from({ length: 8 }, (_, i) => { const a = ((i + 0.5) / 8) * 2 * PI; return [r * cos(a), y, -r * sin(a)]; })), { base: true });
  eight([[-1.5, 3.1], [7.6, 2.62]], GRAY); eight([[7.6, 2.5], [31.6, 1.8], [32.4, 2.45], [40.5, 2.45]]);
  lathe(g, DOME, Array.from({ length: 9 }, (_, i) => { const t = (i / 8) * (PI / 2); return [40.5 + 2.1 * sin(t), 1.95 * cos(t) + 0.01]; }), { n: 24 });
  return g;
}

/** An open pavilion beside the Buddha: six posts under a plain red roof in two tiers. The long side faces south here. */
function drawPavilion() {
  const g = shape(), WHITE = "paint #ebe9e2", RED = "paint #8f3a32", POST = "stone #b5b1a8", FLOOR = "stone #a9a59c";
  block(g, FLOOR, -4.3, 4.3, -0.8, 0.6, -3.2, 3.2); for (const x of [-3.7, 0, 3.7]) for (const z of [-2.6, 2.6]) block(g, POST, x - 0.22, x + 0.22, 0.6, 3.5, z - 0.22, z + 0.22);
  block(g, WHITE, -5, 5, 3.3, 3.55, -3.8, 3.8); g.skin(RED, [rect(0, 0, 9.8, 7.4, 3.56), rect(0, 0, 7.4, 4.9, 4.45)]); block(g, WHITE, -3.6, 3.6, 4.4, 4.75, -2.35, 2.35);
  for (const e of [-1, 1]) { g.quad(RED, ...[[-3.75, 4.7, 2.6], [3.75, 4.7, 2.6], [3.75, 7.15, 0], [-3.75, 7.15, 0]].map(([x, y, z]) => [x * e, y, z * e])); g.tri(WHITE, [e * 3.75, 4.7, e * 2.6], [e * 3.75, 4.7, -e * 2.6], [e * 3.75, 7.15, 0]); }
  g.quad(WHITE, [-3.75, 4.7, -2.6], [3.75, 4.7, -2.6], [3.75, 4.7, 2.6], [-3.75, 4.7, 2.6]);
  return g;
}

const DRAWN = "Drawn in code by site/scripts/art/hat-yai.mjs.", FILE = "https://commons.wikimedia.org/wiki/File:";
const photo = (name) => FILE + encodeURI(name.replaceAll(" ", "_"));
/** `turn` is how far the drawing's south side is turned clockwise. */
const ALL = {
  buddha: { draw: drawBuddhaBase, turn: 83.5, o: { id: "phra-phutthamongkol-maharat", name: "Phra Phutthamongkol Maharat", building: "n12976128304", at: [7.040833, 100.510866], source: photo("Phra Phutthamongkol Maharat (I).jpg"), notes: `${DRAWN} The statue is modern (1999), so it is left out, with the smaller one in front of it. Only the plain base is drawn: two terraces, a pedestal and the steps. Its size and colors are estimated from this photo and others in the same category. It faces west by the pavilions on the map.` } },
  chedi: { draw: drawChedi, turn: 0, o: { id: "phra-maha-chedi-tripob-trimongkol", name: "Phra Maha Chedi Tripob Trimongkol", building: "w1454473202", at: [7.004911, 100.516325], source: photo("002 Genral View of the Chedi (9261800838).jpg"), notes: `${DRAWN} The chedi is modern (2006), so only its main parts are drawn, as plain shapes. The height of 32 m is from https://travel.trueid.net/detail/zkVgMrDAvXyL, and is taken from the ground to the tip. The width is from OpenStreetMap. The other sizes and the colors are estimated from this photo and others in the same category.` } },
  guanyin: { draw: drawGuanyinBase, turn: 75, o: { id: "guan-yin-hat-yai", name: "Guan Yin of Hat Yai", building: "w1156247873", at: [7.04046, 100.50857], source: photo("Hatyai-Hill-Kuan-Yin-Temple-God-of-Mercy-Statute-Image.jpg"), notes: `${DRAWN} The statue is modern (1997), so it is left out, with its lotus and the attendants. Only a plain terrace and plinth are drawn. The size of the terrace is from OpenStreetMap, and the plinth and the colors are estimated from this photo.` } },
  mosque: { draw: drawMosque, turn: -100.2, o: { id: "songkhla-central-mosque", name: "Songkhla Central Mosque", building: "w980656121", at: [7.07602, 100.491475], source: photo("Masjid Pusat Songkhla (1).jpg"), notes: `${DRAWN} The mosque is modern (begun 2002), so only its main parts are drawn, as plain shapes. Its length and width are from OpenStreetMap. No published height was found. The height to the top of the dome, about 32 m without the crescent, is measured on ${photo("Kho Hong, Hat Yai District, Songkhla, Thailand - panoramio (9).jpg")}, taken from 4 km away, by the distance between the minarets on the map. The other sizes and the colors are estimated from both photos.` } },
};

const MINARET = { draw: drawMinaret, turn: -100.2 }, SALA = { draw: drawPavilion, turn: 83.5 };
["w1457902790", "w1457902792", "w1457902793", "w1457902794"].forEach((building, i) => {
  const at = [[7.076212, 100.490976], [7.075651, 100.491034], [7.076377, 100.491904], [7.075836, 100.491986]][i];
  ALL[`minaret-${i + 1}`] = { ...MINARET, o: { id: `songkhla-central-mosque-minaret-${i + 1}`, name: "Minaret of Songkhla Central Mosque", building, at, source: photo("Masjid Pusat Songkhla (2 - menara).jpg"), notes: `${DRAWN} The minaret is modern, so it is a plain shape. No published height was found. The height of about 43 m is measured on ${photo("Kho Hong, Hat Yai District, Songkhla, Thailand - panoramio (9).jpg")}, taken from 4 km away, by the distance between the minarets on the map. The shape and the colors are estimated from both photos.` } };
});
[["north", "w1454405299", [7.040872, 100.510634]], ["south", "w1454405300", [7.040698, 100.510663]]].forEach(([side, building, at]) => {
  ALL[`pavilion-${side}`] = { ...SALA, o: { id: `phra-phutthamongkol-pavilion-${side}`, name: "Pavilion beside Phra Phutthamongkol Maharat", building, at, source: photo("Phra Phutthamongkol Maharat (I).jpg"), notes: `${DRAWN} The pavilion has no known date, so it is a plain shape. Where it stands is from OpenStreetMap. The size, about 7 m high, and the colors are estimated from the photo.` } };
});

const [folder, by, only] = process.argv.slice(2);
if (!folder || !by) throw new Error("Give the place's folder and your GitHub username.");
const out = mkdtempSync(path(tmpdir(), "hat-yai-"));
try {
  for (const [name, { draw, turn, o }] of Object.entries(ALL)) {
    if (only && !name.startsWith(only)) continue;
    const g = draw(), file = path(out, `${name}.glb`);
    writeFileSync(folder === "--test" ? path(by, `${name}.glb`) : file, glb(g));
    if (folder === "--test") { let high = 0; for (const p of g.sets.values()) for (let i = 1; i < p.length; i += 3) high = max(high, p[i]); console.log(name, g.sets.size, "colors", [...g.sets.values()].reduce((n, p) => n + p.length / 9, 0), "triangles", high.toFixed(2), "m high", [...g.sets.values()].some((p) => p.some((v) => !Number.isFinite(v))) ? "BAD NUMBER" : ""); continue; }
    await addLandmark(folder, file, { ...o, by, turn, credit: "OpenStreetMap contributors", license: "ODbL-1.0" }, console.log);
  }
} finally { rmSync(out, { recursive: true }); }
