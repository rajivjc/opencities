// Four landmarks of Samut Prakan, drawn in code. Phra Samut Chedi is old, so it has its details. The round building of the Erawan Museum, the observation tower and the Ancient City's palace are modern, so they are plain forms.
// The outlines come from OpenStreetMap, and the sources of the heights are in `notes`.
// Run with: node site/scripts/art/samut-prakan.mjs places/th/samut-prakan GITHUB_USERNAME [erawan|tower|chedi|palace]
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join as path } from "node:path";
import { addLandmark } from "../../../packages/opencities/src/builder/landmark.mjs";
import { cos, PI, sin } from "./sculpt.mjs";
import { glb, round, shape } from "./tools.mjs";

const square = (w, y, x = 0, z = 0) => [[x - w, y, z + w], [x + w, y, z + w], [x + w, y, z - w], [x - w, y, z - w]];
/** Stacks round or square rings from [height, half width] pairs. */
const lathe = (g, m, list, n = 40, x = 0, z = 0) => g.skin(m, list.map(([h, r]) => (n === 4 ? square(r, h, x, z) : round(r, h, n, x, z))), { base: true });

/** The round building of the museum, as plain drums. The elephant on it is a sculpture from 2003, so it isn't drawn. */
function erawan() {
  const g = shape();
  lathe(g, "stone #8f9395", [[-0.5, 18], [1.7, 18]], 48);
  lathe(g, "stone #b9857a", [[1.7, 11], [12.6, 11]], 48);
  lathe(g, "stone #cdb0a6", [[12.6, 13.8], [14.6, 13.8]], 48);
  return g;
}

/** The observation tower, as plain forms: a round base and drum, an eight-sided shaft, a lookout that widens upward, and a mast. */
function tower() {
  const g = shape(), WHITE = "paint #e9e8e3", GRAY = "paint #b9bcbc";
  lathe(g, WHITE, [[-0.5, 34], [9, 34]], 64);
  lathe(g, WHITE, [[9, 14.8], [31.7, 14.8]], 64);
  g.skin(WHITE, [round(6.9, 31.7, 8), round(6.9, 93.8, 8)]);
  lathe(g, GRAY, [[93.8, 11.5], [112.9, 16.3]], 48);
  lathe(g, WHITE, [[112.9, 13.2], [125, 13.2]], 48);
  lathe(g, WHITE, [[125, 7], [139.5, 7]], 32);
  lathe(g, WHITE, [[139.5, 2.4], [151.5, 2.4]], 20);
  lathe(g, GRAY, [[151.5, 0.5], [179.55, 0.1]], 8);
  return g;
}

/** The chedi: white terraces and rings, a bell wrapped in red cloth, and a ringed spire. */
function chedi() {
  const g = shape(), WHITE = "stone #ebe9e3", SHADE = "stone #c9c6bd", RED = "paint #c2414a", TOP = 38;
  lathe(g, WHITE, [[-0.5, 14.4], [1.9, 14.4], [1.9, 14.8], [2.2, 14.8]], 4);
  lathe(g, WHITE, [[2.2, 12.2], [4.3, 12.2], [4.3, 12.5], [4.6, 12.5]], 4);
  lathe(g, WHITE, [[4.6, 10.6], [5.8, 10.6], [5.8, 10.9], [6.1, 10.9]], 4);
  // Low walls with openings around each terrace, and stairs on four sides.
  for (const [w, y] of [[14.3, 2.2], [12, 4.6], [10.5, 6.1]]) for (const s of [-1, 1]) {
    for (const x of [-1, 1]) { const mid = (x * (w + 2)) / 2; g.box(WHITE, mid, s * w, w - 2, 0.35, y + 0.75, y + 1); g.box(WHITE, s * w, mid, 0.35, w - 2, y + 0.75, y + 1); g.box(SHADE, mid, s * w, w - 2, 0.2, y, y + 0.75); g.box(SHADE, s * w, mid, 0.2, w - 2, y, y + 0.75); }
  }
  for (let i = 0; i < 12; i++) { const y = 0.5 * (i + 1), at = 18.6 - i * 0.66, deep = at - 9.8; for (const s of [-1, 1]) { g.box(SHADE, 0, s * (9.8 + deep / 2), 3.4, deep, -0.4, y); g.box(SHADE, s * (9.8 + deep / 2), 0, deep, 3.4, -0.4, y); } }
  lathe(g, WHITE, [[6.1, 9.3], [8, 9.3], [8, 9.6], [8.5, 9.6], [8.5, 9], [9.4, 8.7]], 48);
  // Six rounded rings, each smaller than the last.
  for (let i = 0; i < 6; i++) { const y = 9.4 + i * 1.02, r = 8.3 - i * 0.62; lathe(g, WHITE, [[y, r - 0.35], [y + 0.25, r], [y + 0.75, r - 0.05], [y + 1.02, r - 0.5]], 48); }
  lathe(g, WHITE, [[15.5, 5], [16.4, 4.75], [17.6, 4.5]], 40);
  lathe(g, RED, [[17.6, 4.55], [19, 4.25], [20.6, 3.75], [21.6, 3.2], [22.2, 2.5]], 40);
  lathe(g, WHITE, [[22.2, 1.95], [22.9, 1.95], [22.9, 2.2], [23.2, 2.2]], 4);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI; g.bar(WHITE, [1.3 * cos(a), 23.2, -1.3 * sin(a)], [1.3 * cos(a), 24.2, -1.3 * sin(a)], 0.25); }
  lathe(g, "gold #c9a040", [[23.2, 0.95], [24.2, 0.95]], 12);
  for (let i = 0; i < 16; i++) { const y = 24.2 + i * 0.44, r = 1.6 - i * 0.062; lathe(g, SHADE, [[y, r - 0.15], [y + 0.12, r], [y + 0.32, r], [y + 0.44, r - 0.2]], 20); }
  lathe(g, WHITE, [[31.2, 0.62], [34.5, 0.34], [TOP, 0.05]], 12);
  // A small chedi on each corner of the terrace.
  for (const x of [-1, 1]) for (const z of [-1, 1]) lathe(g, WHITE, [[6.1, 1.4], [7, 1.4], [7, 1.15], [7.8, 1.05], [8.4, 0.8], [9.2, 0.65], [9.8, 0.3], [12.8, 0.03]], 16, x * 9, z * 9);
  return g;
}

/** The Ancient City's Sanphet Prasat, a modern copy, as plain forms: a long hall, a hall across it, plain roofs and a plain spire. */
function palace() {
  const g = shape(), WHITE = "paint #ecebe6", ROOF = "slate #62676b", STONE = "stone #cfcac0";
  const a = (22.07 * PI) / 180, p = (u, h, v) => [u * cos(a) - v * sin(a), h, -(u * sin(a) + v * cos(a))];
  /** A flat piece whose corners may come in either order: `out` is a point it faces away from. */
  const flat = (m, from, ...q) => {
    const [x, y, z] = q, e = y.map((c, i) => c - x[i]), f = z.map((c, i) => c - x[i]), n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], way = n.reduce((t, c, i) => t + c * (x[i] - from[i]), 0);
    if (way < 0) q.reverse();
    for (let i = 1; i + 1 < q.length; i++) g.tri(m, q[0], q[i], q[i + 1]);
  };
  const block = (m, u, v, w, d, y0, y1) => { const c = p(u, (y0 + y1) / 2, v), k = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [u + (i * w) / 2, v + (j * d) / 2]); k.forEach(([x, z], i) => { const [s, t] = k[(i + 1) % 4]; flat(m, c, p(x, y0, z), p(s, y0, t), p(s, y1, t), p(x, y1, z)); }); flat(m, c, ...k.map(([x, z]) => p(x, y1, z))); };
  // The last numbers follow the outline on the map.
  block(STONE, 0, 0, 64.6, 13.4, -0.4, 1.2); block(WHITE, 0, 0, 62.8, 10.1, 1.2, 6);
  block(STONE, 0.6, -0.75, 12, 22, -0.4, 1.2); block(WHITE, 0.6, -0.75, 10.6, 18.5, 1.2, 8.4);
  /** A plain gable roof, `half` wide at the eaves. `cross` turns it across the hall. */
  const roof = (mid, from, to, half, low, high, cross) => {
    const at = (s, h, w) => (cross ? p(mid + w, h, s) : p(s, h, mid + w)), inner = at((from + to) / 2, (low + high) / 2, 0);
    for (const s of [-1, 1]) flat(ROOF, inner, at(from, low, s * half), at(to, low, s * half), at(to, high, 0), at(from, high, 0));
    for (const s of [from, to]) flat(WHITE, inner, at(s, low, -half), at(s, low, half), at(s, high, 0));
    flat(ROOF, inner, at(from, low, -half), at(to, low, -half), at(to, low, half), at(from, low, half));
  };
  roof(0, -32, 32, 6.4, 5.8, 13.4); roof(0.6, -10.8, 9.2, 6.6, 8.2, 17.6, true);
  const ring = (w, h) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => p(0.6 + i * w, h, -0.6 + j * w));
  g.skin(ROOF, [ring(3.6, 14.5), ring(0.6, 24.5), ring(0.05, 32.6)]);
  return g;
}

const COMMONS = "https://commons.wikimedia.org/wiki/File:", MAP = { credit: "OpenStreetMap contributors", license: "ODbL-1.0" };
const ALL = {
  erawan: [erawan, { id: "erawan-museum", name: "Erawan Museum", building: "w303953587", source: "https://www.openstreetmap.org/way/303953587", notes: "Only the round building is drawn, as plain drums. The elephant on it is a sculpture from 2003, so it is left out. The museum says that both together are 43.6 m tall (https://www.muangboranmuseum.com/en/?p=1562). The place is the map's, and the building's own height of about 14.6 m is estimated." }],
  tower: [tower, { id: "samut-prakan-observation-tower", name: "Samut Prakan Observation Tower", building: "w544931901", source: "https://www.openstreetmap.org/way/544931901", notes: "It is 179.55 m tall, with a round base, an eight-sided core and a round glass lookout (https://www.thaipr.net/?p=3229617). It is a modern building, so only its main parts are drawn, as plain forms. The base follows the map's outline, and its height is estimated. The height and width of the other parts are measured from Supanut Arunoprayote's photo (CC BY 4.0) at https://commons.wikimedia.org/wiki/File:Gulf_of_Thailand_Learning_Tower.jpg, with that height as its scale." }],
  chedi: [chedi, { id: "phra-samut-chedi", name: "Phra Samut Chedi", building: "w29976964", source: "https://www.openstreetmap.org/way/29976964", notes: `It is 38 m tall (https://travel.trueid.net/detail/2YvxyjnWJdGz). The map has the temple's grounds but not the chedi, so its spot and its width of about 29 m come from its outline in the Overture Maps Foundation's buildings. The terraces, rings and colors are estimated from ${COMMONS}(2023)_วัดพระสมุทรเจดีย์_อ.พระสมุทรเจดีย์_จ.สมุทรปราการ_(16).jpg and photo (1) of the same set.` }],
  palace: [palace, { id: "sanphet-prasat", name: "Ancient City", building: "w857734146", source: "https://www.openstreetmap.org/way/857734146", notes: "The Sanphet Prasat palace in the Ancient City. It is a modern copy, so only its main parts are drawn, as plain forms. The outline is the map's. No height was found, so about 33 m to the tip of its spire is estimated from https://commons.wikimedia.org/wiki/File:Sanphet_Prasat_Palace_replica_at_Ancient_Siam,_Muang_Boran_2.jpg." }],
};
// The middle of the palace's outline on the map, and of the chedi's outline in Overture's.
ALL.palace[1].at = [13.5460256, 100.6285146]; ALL.chedi[1].at = [13.600298, 100.586808];
const [folder, by, only] = process.argv.slice(2);
if (!folder || !by) throw new Error("Give the place's folder and your GitHub username.");
const out = mkdtempSync(path(tmpdir(), "samut-prakan-"));
try {
  for (const [key, [draw, about]] of Object.entries(ALL)) {
    if (only && only !== key) continue;
    const file = path(out, `${key}.glb`);
    writeFileSync(file, glb(await draw()));
    await addLandmark(folder, file, { ...MAP, ...about, by }, console.log);
  }
} finally { rmSync(out, { recursive: true }); }
