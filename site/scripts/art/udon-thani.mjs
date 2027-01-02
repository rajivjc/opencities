// Three landmarks of Udon Thani, drawn in code: the stupa of Wat Phothisomphon, the City Pillar Shrine and the City Museum.
// The stupa and the shrine are modern, so they are simple shapes on purpose: only the main parts, as plain forms in plain colors. Please don't add their ornaments. The museum is an old building, so it may have its details.
// Where they stand and how wide they are comes from OpenStreetMap, or from Overture for the museum. No published heights were found, so the rest is estimated from openly licensed photos on Wikimedia Commons (see `notes`).
// Run with: node site/scripts/art/udon-thani.mjs places/th/udon-thani GITHUB_USERNAME [stupa|shrine|museum]
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join as path } from "node:path";
import { addLandmark } from "../../../packages/opencities/src/builder/landmark.mjs";
import { glb, rect, shape } from "./tools.mjs";

const { cos, max, PI, round: whole, sin } = Math;

/** Adds a piece drawn on its own, turned counterclockwise in degrees and then moved. */
function put(g, draw, degrees = 0, [x, z] = [0, 0]) {
  const s = shape(); draw(s); s.turn(degrees);
  for (const [m, p] of s.sets) { if (!g.sets.has(m)) g.sets.set(m, []); const to = g.sets.get(m); for (let i = 0; i < p.length; i += 3) to.push(p[i] + x, p[i + 1], p[i + 2] + z); }
}
/** Draws one side toward the south and repeats it on the others. `k` counts them: south, east, north, west. */
const sides = (g, draw, which = [0, 1, 2, 3]) => { for (const k of which) put(g, (s) => draw(s, k), k * 90); };
/** A block from corner to corner. */
const block = (g, m, x0, x1, y0, y1, z0, z1) => g.box(m, (x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, y0, y1);
/** Square rings from [height, half of the width] pairs. */
const tiers = (g, m, list, { x = 0, z = 0 } = {}) => g.skin(m, list.map(([y, r]) => rect(x, z, r * 2, r * 2, y)), { base: true });
/** A plate standing toward the south, from points running counterclockwise. */
const plate = (g, m, points, z, thick) => {
  const n = points.length, c = points.reduce((t, p) => [t[0] + p[0] / n, t[1] + p[1] / n], [0, 0]);
  points.forEach((p, i) => { const q = points[(i + 1) % n]; g.tri(m, [...c, z], [...p, z], [...q, z]); g.quad(m, [...q, z], [...p, z], [...p, z - thick], [...q, z - thick]); });
};
const GOLD = "gold #d3a23a", GRAY = "stone #8b8984";

/** A ring with eight sides, one of them toward the south. `r` is the distance to the middle of a side. */
const eight = (r, y) => Array.from({ length: 8 }, (_, i) => { const a = ((i + 0.5) * PI) / 4, l = r / cos(PI / 8); return [l * cos(a), y, -l * sin(a)]; });
const octagon = (g, m, list, o = { base: true }) => g.skin(m, list.map(([y, r]) => eight(r, y)), o);
/** Three plain gray floors with eight sides, under a plain gilded bell and spire. The stair is a plain slope toward the south. */
function drawStupa() {
  const g = shape(), OUT = 8.3, Z = OUT - 0.4, RUN = 11.5, TOP = 6.2, HALF = 2.6;
  octagon(g, GRAY, [[-1.5, 6], [14.3, 6]]);
  for (const [y0, y1] of [[4.9, 7.3], [9.6, 11.3]]) octagon(g, GRAY, [[y0, OUT], [y1, OUT]]);
  octagon(g, GOLD, [[14.3, 4.8], [17, 4.8], [20, 2.4], [26.5, 1.2], [35.6, 0.05]]);
  const [a, b] = [-HALF, HALF].map((x) => [[x, -1.5, Z], [x, -1.5, Z + RUN], [x, 0, Z + RUN], [x, TOP, Z]]);
  g.quad(GRAY, b[1], b[0], b[3], b[2]); g.quad(GRAY, ...a); g.quad(GRAY, a[1], b[1], b[2], a[2]); g.quad(GRAY, a[2], b[2], b[3], a[3]);
  return g;
}

/** A plain square hall on a stepped terrace, under two crossing roofs and a plain spire. */
function drawShrine() {
  const g = shape(), WALL = "stone #cfc4b4", ROOF = "slate #7c2f28";
  tiers(g, WALL, [[-1.5, 13], [1.5, 13]]); tiers(g, WALL, [[1.5, 9.9], [3.3, 9.9]]); tiers(g, WALL, [[3.3, 6], [4.2, 6]]);
  tiers(g, WALL, [[4.2, 4.6], [7, 4.6]]);
  sides(g, (s) => {
    for (const [out, half, eave, top] of [[5.2, 5.5, 6.5, 11], [3.3, 3.2, 9.6, 13.2]]) {
      const [l, r, t] = [[-half, eave], [half, eave], [0, top]], at = (p, z) => [...p, z];
      s.quad(ROOF, at(r, out), at(r, 0), at(t, 0), at(t, out)); s.quad(ROOF, at(t, out), at(t, 0), at(l, 0), at(l, out));
      s.tri(WALL, at(l, out), at(r, out), at(t, out)); s.quad(ROOF, at(r, out), at(l, out), at(l, 0), at(r, 0));
    }
  });
  tiers(g, WALL, [[11.5, 1.1], [14.5, 1.1], [21.6, 0.05]]);
  return g;
}

/** Two floors of arches in pale yellow plaster under a wide red roof. The gabled front is drawn toward the south, and two wings reach back to the north. */
function drawMuseum() {
  const g = shape(), Y = "paint #ecd08c", T = "paint #f3dfa9", WOOD = "paint #59352c", TILE = "slate #b5716c", BASE = 0.9, MID = 4.8, EAVE = 9.1;
  const box = (x0, x1, z0, z1) => { block(g, Y, x0, x1, -1.5, EAVE, z0, z1); for (const [y0, y1, o] of [[BASE - 0.15, BASE, 0.12], [MID - 0.25, MID, 0.16], [MID + 0.05, MID + 0.15, 0.1], [EAVE - 0.4, EAVE - 0.1, 0.15]]) block(g, T, x0 - o, x1 + o, y0, y1, z0 - o, z1 + o); };
  box(-14.5, 14.5, -5.5, 16.5); box(-4.5, 4.5, 16, 24); box(-14.5, -1.8, -16.5, -5); box(1.8, 14.5, -16.5, -5);
  /** One round-headed opening: an open arch with a railing, or a window with brown shutters. */
  const arch = (s, x, floor, w, open) => {
    const foot = floor + (open ? 0 : 0.95), spring = floor + 2.35, r = w / 2, n = 10, head = Array.from({ length: n + 1 }, (_, i) => [x + r * cos((PI * i) / n), spring + r * sin((PI * i) / n)]);
    plate(s, open ? "paint #6b5636" : WOOD, [[x - r, foot], [x + r, foot], ...head], 0.05, 0.05);
    for (let i = 0; i < n; i++) s.bar(T, [...head[i], 0.08], [...head[i + 1], 0.08], 0.2, 0.2);
    for (const k of [-1, 1]) { block(s, T, x + k * (r + 0.14) - 0.14, x + k * (r + 0.14) + 0.14, foot, spring, 0, 0.12); block(s, T, x + k * (r + 0.16) - 0.24, x + k * (r + 0.16) + 0.24, spring - 0.2, spring + 0.05, 0, 0.22); }
    block(s, WOOD, x - 0.11, x + 0.11, spring + r - 0.05, spring + r + 0.3, 0, 0.2); block(s, T, x - 0.24, x + 0.24, spring + r + 0.3, spring + r + 0.42, 0, 0.26);
    if (!open) { block(s, T, x - r - 0.25, x + r + 0.25, foot - 0.14, foot, 0, 0.18); block(s, "paint #3d2520", x - 0.04, x + 0.04, foot, spring + r, 0, 0.08); return; }
    block(s, T, x - r, x + r, floor + 0.75, floor + 0.9, 0, 0.16); block(s, T, x - r, x + r, floor, floor + 0.12, 0, 0.16);
    const posts = max(3, whole(w / 0.34)); for (let i = 0; i < posts; i++) { const a = x - r + ((i + 0.5) * w) / posts; block(s, T, a - 0.07, a + 0.07, floor + 0.12, floor + 0.75, 0.02, 0.14); }
  };
  /** A wall of bays: `list` holds [middle, width, open below, open above], and a pilaster stands between them. */
  const wall = (degrees, at, list, posts) => put(g, (s) => { for (const [x, w, low, high] of list) { arch(s, x, BASE, w, low); arch(s, x, MID + 0.15, w, high); } for (const x of posts) for (const [y0, y1] of [[BASE, MID - 0.25], [MID + 0.15, EAVE - 0.4]]) block(s, T, x - 0.3, x + 0.3, y0, y1, 0, 0.16); }, degrees, at);
  const bays = (from, to, n, ...kind) => Array.from({ length: n }, (_, i) => [from + ((i + 0.5) * (to - from)) / n, ((to - from) / n) * 0.6, ...kind]), marks = (from, to, n) => Array.from({ length: n + 1 }, (_, i) => from + (i * (to - from)) / n);
  for (const s of [-1, 1]) { const [a, b] = s > 0 ? [4.8, 14.2] : [-14.2, -4.8]; wall(0, [0, 16.5], bays(a, b, 3, true, true), marks(a, b, 3)); }
  wall(0, [0, 24], bays(-4.2, 4.2, 3, true, false), marks(-4.2, 4.2, 3));
  // Turned a quarter, the wall runs from south to north.
  for (const s of [1, -1]) { wall(s * 90, [s * 14.5, 0], bays(-16.2, 16.2, 11, true, true), marks(-16.2, 16.2, 11)); wall(s * 90, [s * 4.5, 20.25], [[-1.6 * s, 2.4, true, false], [1.9 * s, 1.1, false, false]], [-3.4 * s, 0.4 * s]); }
  for (const s of [-1, 1]) { wall(180, [s * 8.15, -16.5], [[-4.6 * s, 1.9, true, true], [0.2 * s, 1.2, false, false], [2.4 * s, 1.2, false, false]], [-6 * s, -3 * s, 6 * s]); }
  // Steps up to the door on both long sides.
  for (const s of [90, -90]) put(g, (q) => { for (let i = 0; i < 5; i++) block(q, "stone #9a9088", -1.5, 1.5, -0.5, BASE - i * 0.17, 0, 0.4 + i * 0.32); for (const x of [-1.75, 1.75]) { q.bar(T, [x, BASE + 0.6, 0.1], [x, 0.7, 1.9], 0.3, 0.3); block(q, T, x - 0.25, x + 0.25, -0.5, 0.95, 1.8, 2.3); } }, s, [s > 0 ? 14.5 : -14.5, 0]);
  const flat = (y) => (x, z) => [x, y, z], e = flat(EAVE), H = 17.1, r = 5.6;
  // The main roof slopes to all four sides, over brown boards.
  const [x1, z0, z1, zr] = [15.6, -6, 17.6, 5.8];
  g.quad(TILE, e(-x1, z1), e(x1, z1), [r, H, zr], [-r, H, zr]); g.quad(TILE, e(x1, z0), e(-x1, z0), [-r, H, zr], [r, H, zr]);
  g.tri(TILE, e(x1, z1), e(x1, z0), [r, H, zr]); g.tri(TILE, e(-x1, z0), e(-x1, z1), [-r, H, zr]);
  block(g, WOOD, -x1, x1, EAVE - 0.22, EAVE, z0, z1);
  g.bar("paint #c98a83", [-r, H, zr], [r, H, zr], 0.35, 0.25); for (const x of [-1, 1]) for (const z of [z0, z1]) g.bar("paint #c98a83", [x * r, H, zr], [x * x1, EAVE, z], 0.3, 0.2);
  // The gable over the front, deep under its boards.
  const front = 25.2, half = 5.7, peak = 13.7;
  for (const x of [-1, 1]) { const a = [x * half, EAVE - 0.1], q = (p, z) => [...p, z], t = [0, peak]; if (x > 0) g.quad(TILE, q(a, front), q(a, 12), q(t, 9), q(t, front)); else g.quad(TILE, q(t, front), q(t, 9), q(a, 12), q(a, front)); g.bar(WOOD, q([a[0], a[1] - 0.15], front - 0.1), q([0, peak - 0.15], front - 0.1), 0.25, 0.45); g.quad(WOOD, ...(x > 0 ? [q([0, peak - 0.3], front), q([0, peak - 0.3], 23.9), q([a[0], EAVE - 0.4], 23.9), q([a[0], EAVE - 0.4], front)] : [q([a[0], EAVE - 0.4], front), q([a[0], EAVE - 0.4], 23.9), q([0, peak - 0.3], 23.9), q([0, peak - 0.3], front)])); }
  g.bar("paint #c98a83", [0, peak, front], [0, peak, 9.5], 0.3, 0.2);
  plate(g, Y, [[-4.6, EAVE - 0.2], [4.6, EAVE - 0.2], [4.6, EAVE + 0.45], [0, peak - 0.4], [-4.6, EAVE + 0.45]], 24, 0.3);
  // The gilded emblem.
  plate(g, GOLD, [[-0.35, 10.6], [0.35, 10.6], [0.5, 11.3], [0.25, 11.9], [0, 12.6], [-0.25, 11.9], [-0.5, 11.3]], 24.1, 0.12);
  // The two wings at the back, whose gables are cut off at the top by a small slope.
  for (const s of [-1, 1]) {
    const c = s * 8.2, w = 7.4, top = 14.9, cut = 0.72, back = -17.6, p = (k, z) => [c + k * w, EAVE + (1 - Math.abs(k)) * (top - EAVE), z], k = 1 - cut;
    g.quad(TILE, p(1, 4), p(1, back), p(k, back), p(k, 4)); g.quad(TILE, p(k, 4), p(k, back), p(0, back + 2.2), p(0, 4)); g.quad(TILE, p(-k, 4), p(-k, back), p(-1, back), p(-1, 4)); g.quad(TILE, p(0, 4), p(0, back + 2.2), p(-k, back), p(-k, 4));
    g.tri(TILE, p(k, back), p(-k, back), p(0, back + 2.2));
    put(g, (q) => { plate(q, Y, [[-6.35, EAVE - 0.2], [6.35, EAVE - 0.2], [6.35, EAVE + 0.4], [k * w, p(k, 0)[1] - 0.25], [-k * w, p(k, 0)[1] - 0.25], [-6.35, EAVE + 0.4]], 0, 0.3); arch(q, 0, EAVE - 0.2, 1, false); }, 180, [c, -16.5]);
    for (const [a, b] of [[p(1, back), p(k, back)], [p(k, back), p(-k, back)], [p(-k, back), p(-1, back)]]) g.bar(WOOD, [a[0], a[1] - 0.12, a[2]], [b[0], b[1] - 0.12, b[2]], 0.2, 0.4);
    block(g, WOOD, c - w, c + w, EAVE - 0.22, EAVE - 0.02, -16.7, -5);
    g.bar("paint #c98a83", p(0, back + 2.2), p(0, 3), 0.3, 0.2);
    // A lightning rod.
    g.bar("metal #3a3a3a", p(0, back + 2.4), [c, top + 2.2, back + 2.4], 0.08);
  }
  return g;
}

const DRAWN = "Drawn in code by site/scripts/art/udon-thani.mjs.", SIMPLE = "Simple on purpose, because the building is modern.", OSM = "https://www.openstreetmap.org/", COMMONS = "https://commons.wikimedia.org/wiki/File:";
const MAP = { credit: "OpenStreetMap contributors", license: "ODbL-1.0" };
/** `facing` is the compass direction of the front. The museum has no outline on the map, so it uses the id of its point. */
const ALL = {
  stupa: { draw: drawStupa, facing: 118, o: { ...MAP, id: "wat-phothisomphon-stupa", name: "Phra Borommathat Thammachedi", building: "w1344569865", at: [17.413716, 102.778565], source: `${OSM}way/1344569865`, notes: `${DRAWN} ${SIMPLE} No published height was found. The upper gallery is as wide as the outline on the map, about 17 m, and the height of about 36 m is measured from it in photos: ${COMMONS}Udon_Thani_-_Wat_Pothisompon_-_0010.jpg and ${COMMONS}Udon_Thani_-_Wat_Pothisompon_-_0005.jpg. The direction of the stair comes from the buildings behind it in them.` } },
  shrine: { draw: drawShrine, facing: 116, o: { ...MAP, id: "udon-thani-city-pillar-shrine", name: "Udon Thani City Pillar Shrine", building: "w1344565721", at: [17.413429, 102.787629], source: `${OSM}way/1344565721`, notes: `${DRAWN} ${SIMPLE} No published height was found. The roof is as wide as the outline on the map, about 11 m, and the height of about 21.5 m is estimated from it and from photos: ${COMMONS}Udon2.jpg and ${COMMONS}Udon_Thani_-_The_City_Pillar_Shrine_-_0002.jpg. All four sides are drawn alike, and the size of the terrace is estimated.` } },
  museum: { draw: drawMuseum, facing: 208, o: { id: "udon-thani-city-museum", name: "Udon Thani City Museum", building: "n757650160", at: [17.412403, 102.781971], source: "https://docs.overturemaps.org/attribution/", credit: "Overture Maps Foundation, from Google Open Buildings", license: "CC-BY-4.0", notes: `${DRAWN} OpenStreetMap has the museum as a point, ${OSM}node/757650160. The outline, about 31 by 43 m, is the one Google Open Buildings found there, read from Overture. No published height was found: about 17 m, the shape and the colors are estimated from photos: ${COMMONS}Udon_Thani_city_museum.jpg and ${COMMONS}พิพิธภัณฑ์เมืองอุดรธานี_03.JPG.` } },
};

const [folder, by, only] = process.argv.slice(2);
if (!folder || !by) throw new Error("Give the place's folder and your GitHub username.");
const out = mkdtempSync(path(tmpdir(), "udon-thani-"));
try {
  for (const [name, { draw, facing, o }] of Object.entries(ALL)) {
    if (only && only !== name) continue;
    const file = path(out, `${name}.glb`);
    writeFileSync(file, glb(draw()));
    // The front is drawn toward the south.
    await addLandmark(folder, file, { ...o, by, turn: facing - 180 }, console.log);
  }
} finally { rmSync(out, { recursive: true }); }
