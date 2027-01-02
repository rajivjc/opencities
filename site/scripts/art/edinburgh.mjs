// Buildings in Edinburgh that the map draws with the wrong walls or as one tall block: the Balmoral Hotel, St Stephen's Church and the Political Martyrs' Monument.
// The outlines are OpenStreetMap's, and the heights of each part come from Scotland's laser scan of 2020 and 2021. Windows and colors are estimated.
// Run with: node site/scripts/art/edinburgh.mjs places/gb/edinburgh
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { METERS, project } from "../../../packages/opencities/src/builder/geo.mjs";
import { SRSP } from "../../../packages/opencities/src/builder/scotland.mjs";

const { cos, sin, PI } = Math, [folder] = process.argv.slice(2), checked = "2026-12-26", BUFF = "#b3a07d", PALE = "#c2b18e", SLATE = "#555b60", DOME = "#6f8078";
/** Turns meters east and north of a spot into latitude and longitude. */
const around = ([lat, lon]) => (q) => q.map(([x, y]) => [+(lat + y / METERS).toFixed(7), +(lon + x / (METERS * cos((lat * PI) / 180))).toFixed(7)]);
const square = (x, y, w, d, turn) => { const c = cos((turn * PI) / 180), s = sin((turn * PI) / 180); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [x + (i * w * c) / 2 - (j * d * s) / 2, y + (i * w * s) / 2 + (j * d * c) / 2]); };
const ring = (x, y, r, n = 12) => Array.from({ length: n }, (_, i) => [x + r * cos((i / n) * 2 * PI), y + r * sin((i / n) * 2 * PI)]);

function balmoral() {
  const at = around([55.95284, -3.18951]), s = (outline, base, top, o = {}) => ({ outline: at(outline), ...(base && { base }), top, wall: BUFF, windows: "separate", ...o });
  // The hotel turns around a court, which the glass roof of the Palm Court fills up to 18 m.
  const N = [[-34.2, 16.5], [-13.2, 25.5], [-3.2, 28.5], [1.8, 29], [8.8, 31], [20.4, 34.6], [23.4, 23.4], [6.5, 14.2], [-11.2, 11]], W = [[-34.2, 16.5], [-11.2, 11], [-9.2, -14], [-20, -34.8]], S = [[-20, -34.8], [-9.2, -14], [6, -7], [13, -6], [33.6, -22]], E = [[33.6, -22], [13, -6], [6.5, 14.2], [23.4, 23.4]];
  const out = [N, W, S, E].flatMap((q) => [s(q, 0, 31), s(q, 31, 36.5, { wall: SLATE, windows: "separate", roofColor: SLATE })]);
  out.push(s([[-11.2, 11], [6.5, 14.2], [13, -6], [6, -7], [-9.2, -14]], 0, 17, { roof: "pointed", roofHeight: 2, roofColor: "#8c989c" }));
  // A dome on each corner, over a round bay.
  for (const [x, y] of [[-27.7, 15.2], [15, 27.4], [-15.2, -28.6], [27.4, -16.7]]) out.push(s(ring(x, y, 4.6), 0, 37), s(ring(x, y, 4.9), 37, 37.6, { wall: PALE, windows: "none" }), s(ring(x, y, 4.3), 37.6, 43.4, { roof: "dome", roofHeight: 4.6, roofColor: DOME, windows: "none" }), s(ring(x, y, 0.7, 8), 43.2, 46, { roof: "pointed", roofHeight: 1.4, roofColor: DOME, windows: "none" }));
  for (const [x, y, w, d] of [[-18.9, -5.7, 16, 7], [4.4, -20.4, 9, 15]]) out.push(s(square(x, y, w, d, 17), 36, 45, { roof: "gable", roofHeight: 5.5, roofColor: SLATE }));
  // The clock tower on Princes Street: a face on each side, a parapet with turrets, and an open crown.
  const [x, y] = [-6.6, 21.6], T = 17;
  out.push(s(square(x, y, 10.4, 10.4, T), 0, 41), s(square(x, y, 11, 11, T), 41, 41.7, { wall: PALE, windows: "none" }), s(square(x, y, 9.8, 9.8, T), 41.7, 53.6, { windows: "none" }), s(square(x, y, 11.2, 11.2, T), 53.6, 54.4, { wall: PALE, windows: "none" }));
  for (const [i, j] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) { const c = cos((T * PI) / 180), d = sin((T * PI) / 180), [u, v] = [i * 4.95, j * 4.95], p = [x + u * c - v * d, y + u * d + v * c]; for (let h = 0; h < 8; h++) { const half = 2.3 * Math.sqrt(1 - ((h + 0.5) / 4 - 1) ** 2); out.push(s(square(p[0], p[1], i ? 0.5 : half * 2, i ? half * 2 : 0.5, T), 45 + h * 0.575, 45 + (h + 1) * 0.575, { wall: "#e8e3d4", windows: "none" })); } }
  for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const c = cos((T * PI) / 180), d = sin((T * PI) / 180), [u, v] = [i * 4.9, j * 4.9], p = [x + u * c - v * d, y + u * d + v * c]; out.push(s(ring(...p, 1.25, 8), 40, 58.4, { windows: "none" }), s(ring(...p, 1.3, 8), 58.4, 62, { roof: "dome", roofHeight: 2.8, roofColor: DOME, windows: "none" })); }
  out.push(s(ring(x, y, 3.9, 8), 54.4, 61, { windows: "separate" }), s(ring(x, y, 4.2, 8), 61, 61.6, { wall: PALE, windows: "none" }), s(ring(x, y, 3.8, 8), 61.6, 67.4, { roof: "dome", roofHeight: 5, roofColor: DOME, windows: "none" }), s(ring(x, y, 1.5, 8), 67, 71, { windows: "none", wall: PALE }), s(ring(x, y, 1.6, 8), 71, 74.9, { roof: "pointed", roofHeight: 3.6, roofColor: DOME, windows: "none" }));
  return { id: "r14213049", name: "Balmoral Hotel", height: 74.9, sections: out };
}
function stephens() {
  const at = around([55.95857, -3.2035]), s = (outline, base, top, o = {}) => ({ outline: at(outline), ...(base && { base }), top, wall: "#a3947a", windows: "separate", ...o });
  const body = [[-21.7, -0.4], [-9, 19.5], [8.5, 13], [15.5, 14.4], [21.7, 9.7], [11.7, -5], [9, -9.5], [-0.8, -11.8]], [x, y, T] = [4.8, -13.6, 11], corner = (i, j, r) => { const c = cos((T * PI) / 180), d = sin((T * PI) / 180); return [x + i * r * c - j * r * d, y + i * r * d + j * r * c]; };
  const out = [s(body, 0, 26, { roof: "pointed", roofHeight: 8.5, roofColor: "#6b7073" }), s([[-9, 19.5], [-5.2, 23.6], [3.2, 18.8], [8.5, 13]], 0, 13), s(square(x, y, 9.4, 9.4, T), 0, 26, { windows: "none" }), s(square(x, y, 10, 10, T), 26, 26.8, { windows: "none", wall: "#b0a184" }), s(square(x, y, 8.8, 8.8, T), 26.8, 41, { windows: "none" })];
  // Tall openings to the bells, then the balustrade with a pier at each corner.
  for (const [i, j] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) out.push(s(square(...corner(i, j, 4.42), i ? 0.3 : 2.6, i ? 2.6 : 0.3, T), 29, 38, { wall: "#2c2925", windows: "none" }));
  out.push(s(square(x, y, 9.8, 9.8, T), 41, 42, { windows: "none", wall: "#b0a184" }));
  for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) out.push(s(square(...corner(i, j, 3.7), 2, 2, T), 42, 47.6, { windows: "none" }), s(square(...corner(i, j, 3.7), 2.3, 2.3, T), 47.6, 49.4, { windows: "none", roof: "pointed", roofHeight: 1.4, roofColor: "#a3947a" }));
  // The steps up to the great door.
  out.push(s([[0.8, -23.4], [10.6, -21.4], [9.4, -17], [0, -19]], 0, 3, { windows: "none" }));
  return { id: "w465223757", name: "St Stephen's Church", height: 49.4, sections: out };
}
function martyrs() {
  // The scan has the shaft 2 m west of the outline on the map.
  const at = around([55.95337, -3.18579]), s = (w, base, top, o = {}) => ({ outline: at(square(-2.9, 0, w, w, 8)), ...(base && { base }), top, wall: "#8f836d", windows: "none", ...o });
  return { id: "w239888879", name: "Political Martyrs' Monument", height: 27, sections: [s(4.4, 0, 1.4), s(3.6, 1.4, 5.6), s(4, 5.6, 6.1), s(2.6, 6.1, 27, { roof: "pointed", roofHeight: 1.8, roofColor: "#8f836d" })] };
}

mkdirSync(join(folder, "buildings"), { recursive: true });
const facts = JSON.parse(readFileSync(join(folder, "facts.json"), "utf8"));
for (const { id, name, height, sections } of [balmoral(), stephens(), martyrs()]) {
  if (!facts[id]) throw new Error(`${name} (${id}) isn't on this map.`);
  writeFileSync(join(folder, "buildings", `${id}.json`), `${JSON.stringify({ id, name, by: "jasoncartwright", facts: { height: { value: height, source: SRSP.url, checked } }, shapeSources: [SRSP.url, `https://www.openstreetmap.org/${id[0] === "r" ? "relation" : "way"}/${id.slice(1)}`], notes: "Heights are measured in Scotland's laser scan (LiDAR for Scotland Phase 5, 2020 and 2021), at the highest point above the ground beside it. Windows, ornament and colors are estimated.", sections }, null, 1)}\n`);
  console.log(`${name}: ${sections.length} sections.`);
}

// The laser scan takes the thin monuments for trees, so the map plants trees on them.
const CLEAR = [[55.95337, -3.185836, 6], [55.95434, -3.18254, 9], [55.95238, -3.19326, 14], [55.95418, -3.19334, 5]];
const trees = join(folder, "trees.bin"), bytes = readFileSync(trees), list = new Int16Array(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length)), { center } = JSON.parse(readFileSync(join(folder, "place.json"), "utf8")), to = project(center).to;
const spots = CLEAR.map(([lat, lon, r]) => [...to({ lat, lon }), r]), kept = [];
for (let i = 0; i < list.length; i += 3) if (!spots.some(([x, y, r]) => Math.hypot(list[i] - x, list[i + 1] - y) < 2 * r)) kept.push(list[i], list[i + 1], list[i + 2]);
if (kept.length < list.length) { writeFileSync(trees, Buffer.from(Int16Array.from(kept).buffer)); console.log(`Trees taken away: ${(list.length - kept.length) / 3}`); }

// The castle's grounds aren't a building on the map, so the site knew only a name to look up. These are OpenStreetMap's own.
const file = join(folder, "facts.json"), text = readFileSync(file, "utf8"), plain = '"w4301292":{"name":"Edinburgh Castle"}';
if (text.includes(plain)) writeFileSync(file, text.replace(plain, '"w4301292":{"name":"Edinburgh Castle","use":"castle","website":"https://www.edinburghcastle.scot/","wikidata":"Q212065"}'));
